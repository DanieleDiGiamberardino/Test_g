import { resolveParry } from './ParrySystem.js';
import { angleDiff } from './gameUtils.js';
import { damageHero } from './HeroSystem.js';
import { applyBuff, flushBuffs } from './BuffSystem.js';
import { resolveCollisions } from './WorldSystem.js';
import { lineOfSight } from './DungeonLayout.js';
import { updateShots } from './TelegraphSystem.js';
import { addRing, addShake } from './Effects.js';
import { checkPerfectDodge } from './DodgeSystem.js';
import { shapeContains } from './telegraphShapes.js';
import { eachTarget } from './partyHooks.js';
import { updateKite, swapMove, chaseMove, restMoves } from './MobMoves.js';

// Attacchi speciali con preavviso a terra, definiti sul nemico:
// `slam` = cerchio attorno al nemico, `cone` = soffio frontale, `cast` = cerchio sull'eroe,
// `line` = raggio mirato, `ring` = anello con centro sicuro, `mortar` = cerchio (anche con pozza),
// `lunge` = linea corta seguita da uno scatto, `fan` = ventaglio di dardi schivabili
const LUNGE_TIME = 0.16;
const LUNGE_REACH = 0.75;
const toward = (m, hero) => Math.atan2(hero.y - m.y, hero.x - m.x);
const KINDS = {
  slam: (a, m, dist) => (dist < a.radius * 0.8 ? { shape: 'circle', x: m.x, y: m.y } : null),
  cone: (a, m, dist, hero) => (dist < a.radius * 0.85
    ? { shape: 'cone', x: m.x, y: m.y, angle: toward(m, hero), arc: a.arc }
    : null),
  cast: (a, m, dist, hero) => (dist < a.range ? { shape: 'circle', x: hero.x, y: hero.y } : null),
  line: (a, m, dist, hero) => (dist < a.length * 0.9
    ? { shape: 'line', x: m.x, y: m.y, angle: toward(m, hero), length: a.length, width: a.width }
    : null),
  ring: (a, m, dist) => (dist < a.radius * 0.9 && dist > a.inner * 0.8 ? { shape: 'donut', x: m.x, y: m.y, inner: a.inner } : null),
  mortar: (a, m, dist, hero) => (dist < a.range ? { shape: 'circle', x: hero.x, y: hero.y } : null),
  lunge: (a, m, dist, hero) => (dist < a.length * 0.95 && dist > m.radius + hero.radius + 12
    ? { shape: 'line', x: m.x, y: m.y, angle: toward(m, hero), length: a.length, width: a.width }
    : null),
  fan: (a, m, dist, hero) => (dist < a.range
    ? { shape: 'fan', x: m.x, y: m.y, angle: toward(m, hero), count: a.count, spread: a.spread, length: a.range }
    : null),
};

export const createAttackTimers = (def) => Object.fromEntries(
  Object.keys(KINDS).filter((k) => def[k]).map((k) => [k, def[k].cooldown]),
);

export function isInTelegraph(t, ent) {
  // Raggio e anello usano la stessa geometria delle spedizioni
  if (t.shape === 'line' || t.shape === 'donut') return shapeContains(t, ent.x, ent.y);
  const d = Math.hypot(ent.x - t.x, ent.y - t.y);
  if (d > t.radius + ent.radius) return false;
  if (t.shape !== 'cone') return true;
  return Math.abs(angleDiff(Math.atan2(ent.y - t.y, ent.x - t.x), t.angle)) <= t.arc / 2;
}

// Esplosione alla morte (Élite): stesso preavviso a cerchio, ma sopravvive al nemico
export function addBlast(game, m) {
  const { radius, windup, mult } = m.def.blast;
  game.blasts.push({ shape: 'circle', x: m.x, y: m.y, radius, time: windup, windup, damage: m.def.damage * mult, source: m });
}

// Mortaio a più colpi: le schegge oltre la prima cadono a corona attorno al bersaglio, senza tiri casuali
function scatter(game, m, { radius, windup, mult, count }) {
  const { x, y } = m.telegraph;
  for (let i = 1; i < count; i++) {
    const a = (i / (count - 1)) * Math.PI * 2 + 0.6;
    game.blasts.push({
      shape: 'circle', x: x + Math.cos(a) * radius * 2.2, y: y + Math.sin(a) * radius * 2.2,
      radius, time: windup, windup, damage: m.def.damage * mult, source: m,
    });
  }
}

// Effetti di un attacco sull'eroe colpito: gelo e veleno breve
function debuffs(game, t, source) {
  const { hero } = game;
  if (hero.dead) return;
  if (t.chill) {
    applyBuff(game, 'chill', { duration: t.chill.duration, mods: { speedPct: t.chill.speed } });
    flushBuffs(game);
  }
  if (t.venom) {
    const { duration, tick, mult } = t.venom;
    hero.venom = { time: duration, duration, tick: hero.venom?.tick ?? tick, every: tick, damage: source.def.damage * mult };
  }
}

function updateVenom(game, dt) {
  const venom = game.hero.venom;
  if (!venom || game.hero.dead) return;
  venom.time -= dt;
  venom.tick -= dt;
  if (venom.tick <= 1e-9) {
    venom.tick += venom.every;
    damageHero(game, venom.damage, null, { dodgeable: false, label: 'Veleno' });
  }
  if (venom.time <= 1e-9) game.hero.venom = null;
}

function fireFan(game, m, t) {
  const { count, spread, speed, radius, range, mult, color = m.def.accent, label = 'Scheggia di brina' } = t.shot || m.def.fan;
  const shots = game.dungeon ? game.dungeon.shots : game.shots;
  for (let i = 0; i < count; i++) {
    const a = t.angle + (i - (count - 1) / 2) * spread;
    shots.push({
      x: m.x, y: m.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, radius, color,
      life: range / speed, source: m, damage: t.damage ?? m.def.damage * mult, label, pdConsumed: false,
    });
  }
}

// Scatto in avanti dopo un affondo, una carica o un balzo
function updateLunge(game, m, dt) {
  const step = Math.min(dt, m.lunge.time);
  m.x += m.lunge.vx * step;
  m.y += m.lunge.vy * step;
  m.lunge.time -= step;
  if (m.lunge.time <= 1e-9) m.lunge = null;
  resolveCollisions(game, m);
}

// Pozza lasciata alla morte: si vede subito, scotta dopo un attimo
export function addDeathPool(game, m) {
  const { radius, duration, grace, tick, mult } = m.def.deathPool;
  game.pools.push({ x: m.x, y: m.y, radius, time: duration, duration, next: grace, tick, damage: m.def.damage * mult, label: 'Magma' });
}

// Pozze dei mortai: danni nel tempo, né schivata perfetta né parata
function updatePools(game, dt) {
  for (let i = game.pools.length - 1; i >= 0; i--) {
    const p = game.pools[i];
    p.time -= dt;
    p.next -= dt;
    if (p.next <= 0) {
      p.next += p.tick;
      eachTarget(game, () => {
        if (Math.hypot(game.hero.x - p.x, game.hero.y - p.y) <= p.radius - 5) damageHero(game, p.damage, null, { label: p.label || 'Pozza corrotta' });
      });
    }
    if (p.time <= 0) game.pools.splice(i, 1);
  }
}

export function updateBlasts(game, dt) {
  updatePools(game, dt);
  // Nelle spedizioni i dardi li muove `updateTelegraphs`
  if (!game.dungeon) updateShots(game, dt);
  eachTarget(game, () => updateVenom(game, dt));
  for (let i = game.blasts.length - 1; i >= 0; i--) {
    const blast = game.blasts[i];
    blast.time -= dt;
    if (blast.time > 0) continue;
    game.blasts.splice(i, 1);
    addRing(game, blast.x, blast.y, blast.radius, '#f97316', 0.35);
    addShake(game, 8);
    game.sound.playExplosion();
    eachTarget(game, () => hitByBlast(game, blast));
  }
}

function hitByBlast(game, blast) {
  checkPerfectDodge(game, blast, (p) => isInTelegraph(blast, { x: p.x, y: p.y, radius: game.hero.radius }));
  // Attacco di prova del Manichino: nessun danno, ma la Parata risponde
  if (blast.harmless) {
    if (game.hero.parry && isInTelegraph(blast, game.hero)) resolveParry(game, 0, blast.source);
    return;
  }
  if (isInTelegraph(blast, game.hero)) damageHero(game, blast.damage, blast.source, { telegraph: true });
}

function resolve(game, m) {
  const t = m.telegraph;
  m.telegraph = null;
  if (t.shape === 'fan') {
    fireFan(game, m, t);
    return;
  }
  if (t.lunge) {
    const reach = t.length * LUNGE_REACH;
    m.lunge = { vx: (t.ux * reach) / LUNGE_TIME, vy: (t.uy * reach) / LUNGE_TIME, time: LUNGE_TIME };
  } else if (t.leap) m.lunge = { vx: (t.x - m.x) / LUNGE_TIME, vy: (t.y - m.y) / LUNGE_TIME, time: LUNGE_TIME };
  addRing(game, t.x, t.y, t.radius || t.width, '#ef4444', 0.35);
  addShake(game, m.def.isBoss ? 12 : 6);
  game.sound.playExplosion();
  eachTarget(game, () => {
    checkPerfectDodge(game, t, (p) => isInTelegraph(t, { x: p.x, y: p.y, radius: game.hero.radius }));
    if (isInTelegraph(t, game.hero)) damageHero(game, m.def.damage * t.mult, m, { telegraph: true, onHit: () => debuffs(game, t, m) });
  });
  if (t.pool) {
    const { duration, tick, mult } = t.pool;
    game.pools.push({ x: t.x, y: t.y, radius: t.radius, time: duration, duration, next: tick, tick, damage: m.def.damage * mult, label: t.poolLabel });
  }
}

// Ritorna true se il nemico è impegnato nel preavviso e non si muove
export function updateAttacks(game, m, dist, dt) {
  updateKite(game, m, dist, dt);
  if (m.lunge) {
    updateLunge(game, m, dt);
    return true;
  }
  const t = m.telegraph;
  if (t) {
    t.time -= dt;
    if (t.time <= 0) resolve(game, m);
    return true;
  }
  const d = game.dungeon;
  const blind = d && !lineOfSight(d.layout, d.open, m, game.hero);
  for (const kind of Object.keys(m.timers)) {
    m.timers[kind] -= dt;
    if (m.timers[kind] > 0 || blind) continue;
    const attack = m.def[kind];
    const aim = KINDS[kind](attack, m, dist, game.hero);
    // Contro chi scappa in tondo il lancio cambia, la ricarica no
    const move = swapMove(game, m, kind, dist);
    if (!aim && !move) continue;
    m.timers[kind] = attack.cooldown;
    restMoves(game, m, attack.windup);
    if (move) {
      m.telegraph = move;
      return true;
    }
    m.telegraph = {
      ...aim, ux: Math.cos(aim.angle || 0), uy: Math.sin(aim.angle || 0), radius: attack.radius, mult: attack.mult,
      time: attack.windup, windup: attack.windup,
      ...(attack.pool ? { pool: attack.pool, poolLabel: attack.poolLabel } : {}), ...(attack.interruptible ? { interruptible: true } : {}),
      ...(attack.chill ? { chill: attack.chill } : {}), ...(attack.venom ? { venom: attack.venom } : {}),
      ...(kind === 'lunge' ? { lunge: true } : {}),
    };
    if (attack.count > 1) scatter(game, m, attack);
    if (m.def.isBoss) game.sound.playRoar();
    return true;
  }
  m.telegraph = chaseMove(game, m, dist, dt, blind);
  return Boolean(m.telegraph);
}
