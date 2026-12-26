// A 0 HP non si muore: a terra, si striscia e si può essere rialzati da un compagno in piedi
import { REVIVE } from '../data/config.js';
import { resolveCollisions } from '../game/WorldSystem.js';
import { getZone } from '../game/ZoneSystem.js';
import { addFloatingText, addRing } from '../game/Effects.js';
import { createDodgeState } from '../game/DodgeSystem.js';
import { reviveSurvival } from '../game/SurvivalSystem.js';

export const chargesFor = (size) => REVIVE.charges[size] || 0;

export function knockDown(game, ctx) {
  ctx.down = { bleed: REVIVE.bleedout, progress: 0, pause: 0, wait: 0, out: false };
  ctx.reviving = null;
  ctx.poison = null;
  ctx.hero.respawnTimer = Infinity;
  game.party.lag.drop(ctx.id);
  game.pushBanner('boss', `${ctx.heroName.toUpperCase()} È A TERRA`, 'RIANIMALO [E]', '', null, 1800);
}

export function crawl(game, ctx, dt) {
  const { hero, keys } = ctx;
  const x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if ((!x && !y) || ctx.down.out) return;
  const len = Math.hypot(x, y);
  hero.angle = Math.atan2(y, x);
  hero.x += (x / len) * REVIVE.crawl * dt;
  hero.y += (y / len) * REVIVE.crawl * dt;
  resolveCollisions(game, hero);
}

export const channelTime = (size, helpers) => (helpers >= 2 ? REVIVE.double : REVIVE.time[size] || REVIVE.time[2]);

// Chi sta rianimando: in piedi, fermo, vicino. Un eroe a terra non può mai farlo
function helpersOf(game, target) {
  return [...game.party.members.values()].filter((m) => m !== target && m.connected && !m.down && !m.hero.dead
    && m.reviving === target.id && !m.hero.dodge && !m.hero.dash && !Object.values(m.keys).some(Boolean)
    && Math.hypot(m.hero.x - target.hero.x, m.hero.y - target.hero.y) <= REVIVE.range);
}

export function standUp(game, ctx, { at = null, hp = REVIVE.hp } = {}) {
  const { hero } = ctx;
  ctx.down = null;
  Object.assign(hero, { dead: false, respawnTimer: 0, hp: Math.round(hero.stats.maxHp * hp), guard: REVIVE.guard });
  if (at) Object.assign(hero, { x: at.x, y: at.y, mana: hero.stats.maxMana });
  ctx.dodgeState = createDodgeState();
  addRing(game, hero.x, hero.y, 50, '#4ade80', 0.5);
}

export function respawnAtCamp(game, ctx) {
  if (game.dungeon || !ctx.down || ctx.down.wait < REVIVE.campDelay) return false;
  const camp = getZone(game).village;
  standUp(game, ctx, { at: camp, hp: 1 });
  ctx.survival = 0;
  return true;
}

function revive(game, ctx, helpers) {
  game.party.charges -= 1;
  standUp(game, ctx);
  ctx.survival = reviveSurvival(ctx.survival);
  addFloatingText(game, ctx.hero.x, ctx.hero.y - 46, 'RIANIMATO!', '#4ade80', 1.4);
  for (const h of helpers) h.reviving = null;
}

export function updateRevive(game, dt) {
  const { party } = game;
  for (const ctx of party.members.values()) {
    if (ctx.hero.guard > 0) ctx.hero.guard = Math.max(0, ctx.hero.guard - dt);
    const { down } = ctx;
    if (!down) continue;
    down.wait += dt;
    if (down.out) continue;
    const helpers = party.charges > 0 || !game.dungeon ? helpersOf(game, ctx) : [];
    if (helpers.length) {
      down.progress += dt / channelTime(party.size, helpers.length);
      down.pause = REVIVE.pause;
      if (down.progress >= 1 - 1e-9) revive(game, ctx, helpers);
      continue;
    }
    // Interrotto per schivare: il progresso aspetta, poi cala
    if (down.pause > 0) down.pause -= dt;
    else down.progress = Math.max(0, down.progress - REVIVE.decay * dt);
    if (!game.dungeon) continue;
    down.bleed -= dt;
    if (down.bleed <= 0) {
      Object.assign(down, { bleed: 0, out: true, progress: 0 });
      ctx.survival = 0;
    }
  }
  if (!game.dungeon) campWipe(game);
}

// In Campagna, se sono tutti a terra si torna insieme al Campo
function campWipe(game) {
  const members = [...game.party.members.values()].filter((m) => m.connected);
  if (!members.length || !members.every((m) => m.down && m.down.wait >= REVIVE.campDelay)) return;
  for (const ctx of members) respawnAtCamp(game, ctx);
}

export const isWiped = (game) => {
  const members = [...game.party.members.values()].filter((m) => m.connected);
  return members.length > 0 && members.every((m) => m.down);
};
