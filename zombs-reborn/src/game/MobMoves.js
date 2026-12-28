// Mosse in più dei nemici comuni contro chi scappa in tondo, e il repertorio di Élite e Veterani.
// Qui si decide e si mira; il preavviso lo risolve `MobAttacks.js`. Nessun tiro casuale: si va a rotazione
import { KITING, MOB_MOVES, MOVE_BUDGET, DUNGEON_SHOTS, ELITE_KIT } from '../data/mobMoves.js';
import { predictHero, interceptHero, paceOf } from './HeroTrack.js';
import { getDifficulty } from './DifficultySystem.js';

// Archetipi delle spedizioni (`archetype`) e unità tattiche (`shape`) nascono dai mob base, ma hanno già il
// loro ruolo; Boss e strutture restano come sono
const kitOf = (def) => (def.archetype || def.shape || def.isBoss || def.obelisk || def.dummy ? null : MOB_MOVES[def.id] || null);

// Secondi di fuga visti da questo nemico. In AFK e in sella non si conta mai
export function updateKite(game, m, dist, dt) {
  if (!kitOf(m.def)) return;
  const { hero } = game;
  const t = hero.track;
  const afk = game.auto.enabled && !Object.values(game.keys).some(Boolean);
  if (!t || afk || hero.mount) {
    m.kite = 0;
    return;
  }
  const { decay } = KITING;
  let rate = -decay.still;
  if (dist < m.radius + hero.radius + KITING.meleeGap) rate = -decay.melee;
  else if (paceOf(game) >= KITING.speed) {
    const toward = -((hero.x - m.x) * t.vx + (hero.y - m.y) * t.vy) / Math.max(1, dist);
    rate = toward > KITING.closing * Math.hypot(t.vx, t.vy) ? -decay.closing : 1;
  } else if (t.still < KITING.pause) rate = -decay.pause;
  m.kite = Math.max(0, Math.min(KITING.max, (m.kite || 0) + rate * dt));
}

// Posto per una mossa nuova: pochi preavvisi attorno all'eroe e mai due di fila
function hasRoom(game) {
  const { hero } = game;
  const { active, crowd, radius, gap } = MOVE_BUDGET;
  if (game.time - (hero.track?.lastMove ?? -Infinity) < gap) return false;
  const near = (t) => Math.hypot(t.x - hero.x, t.y - hero.y) < radius;
  const busy = game.mobs.filter((m) => m.telegraph && !m.dead && near(m.telegraph)).length
    + (game.dungeon ? game.dungeon.telegraphs.filter((t) => t.shape !== 'none' && near(t)).length : 0);
  const limit = game.mobs.filter((m) => m.state === 'chase' && !m.dead).length >= crowd ? active + 1 : active;
  return busy < limit;
}

const AIMS = {
  leap: (game, m, s) => ({ shape: 'circle', ...predictHero(game, s.windup), leap: true }),
  zone: (game, m, s) => ({ shape: 'circle', ...predictHero(game, s.windup) }),
  burst: (game, m) => ({ shape: 'circle', x: m.x, y: m.y }),
  dash: (game, m, s) => ({ ...lineTo(m, predictHero(game, s.windup), s), lunge: true }),
  crack: (game, m, s) => lineTo(m, predictHero(game, s.windup), s),
  shot: (game, m, s) => {
    const p = interceptHero(game, m, s.windup, s.speed);
    return { shape: 'fan', x: m.x, y: m.y, angle: Math.atan2(p.y - m.y, p.x - m.x), count: s.count, spread: s.spread, length: s.range, shot: s };
  },
};

function lineTo(m, p, s) {
  return { shape: 'line', x: m.x, y: m.y, angle: Math.atan2(p.y - m.y, p.x - m.x), length: Math.hypot(p.x - m.x, p.y - m.y) + s.over, width: s.width };
}

// Il preavviso di una mossa, con la mira già bloccata
function aimMove(game, m, s, extra = {}) {
  const aim = AIMS[s.kind](game, m, s);
  game.hero.track.lastMove = game.time;
  m.angle = aim.angle ?? Math.atan2(aim.y - m.y, aim.x - m.x);
  return {
    ...aim, ux: Math.cos(aim.angle || 0), uy: Math.sin(aim.angle || 0), radius: s.radius, mult: s.mult, time: s.windup, windup: s.windup,
    ...(s.pool ? { pool: s.pool, poolLabel: s.poolLabel } : {}), ...(s.chill ? { chill: s.chill } : {}), ...(s.venom ? { venom: s.venom } : {}),
    ...extra,
  };
}

// La prima mossa a portata, partendo da quella di turno
function nextMove(m, list, dist) {
  const start = m.moveIndex || 0;
  for (let i = 0; i < list.length; i++) {
    const s = list[(start + i) % list.length];
    if (dist > s.range || dist < s.min) continue;
    m.moveIndex = start + i + 1;
    return s;
  }
  return null;
}

// Al posto del lancio `kind`, con la sua stessa ricarica. Null: si lancia come sempre
export function swapMove(game, m, kind, dist) {
  const kit = kitOf(m.def);
  if (kit?.on !== kind || !(m.kite >= KITING.casters) || !hasRoom(game)) return null;
  const s = nextMove(m, kit.swap, dist);
  return s && aimMove(game, m, s);
}

// Il dardo del Cultista in spedizione. `damage`: quello del suo dardo normale
export function dungeonShot(game, m, damage) {
  if (!kitOf(m.def) || !(m.kite >= KITING.casters) || !hasRoom(game)) return null;
  m.moveIndex = (m.moveIndex || 0) + 1;
  return aimMove(game, m, DUNGEON_SHOTS[(m.moveIndex - 1) % DUNGEON_SHOTS.length], { damage });
}

// Élite e Veterani all'aperto, fuori da Normale; quelli degli Eventi hanno la loro taratura
const isMaster = (game, def) => Boolean(!game.dungeon && !def.event && (def.elite || def.variant) && getDifficulty(game).floor);

const masterKits = new Map();
function masterKit(def, kit) {
  if (!masterKits.has(def.id)) masterKits.set(def.id, [...(kit.chase || kit.swap), ...(kit.chase ? ELITE_KIT.melee : ELITE_KIT.caster)]);
  return masterKits.get(def.id);
}

// Mosse proprie, fuori dalle ricariche di base: chiudono la distanza, o fanno il repertorio degli Élite
export function chaseMove(game, m, dist, dt, blind) {
  const kit = kitOf(m.def);
  if (!kit) return null;
  const master = isMaster(game, m.def);
  if (!kit.chase && !master) return null;
  m.moveWait = Math.max(0, (m.moveWait ?? (master ? ELITE_KIT.gap : 0)) - dt);
  if (m.moveWait > 0 || blind || !game.hero.track) return null;
  if (!master && !(m.kite >= KITING.chasers)) return null;
  const pause = game.hero.track.flee >= MOVE_BUDGET.fleeAfter ? MOVE_BUDGET.fleeGap : MOVE_BUDGET.chaseGap;
  if (!hasRoom(game) || (!master && game.time - game.hero.track.lastChase < pause)) return null;
  const s = nextMove(m, master ? masterKit(m.def, kit) : kit.chase, dist);
  if (!s) return null;
  m.moveWait = master ? ELITE_KIT.cooldown : kit.cooldown;
  game.hero.track.lastChase = game.time;
  if (master) for (const kind of Object.keys(m.timers)) m.timers[kind] = Math.max(m.timers[kind], s.windup + ELITE_KIT.gap);
  return aimMove(game, m, s);
}

// Dopo un attacco di base un Élite respira prima della mossa seguente
export function restMoves(game, m, windup) {
  if (isMaster(game, m.def)) m.moveWait = Math.max(m.moveWait || 0, windup + ELITE_KIT.gap);
}
