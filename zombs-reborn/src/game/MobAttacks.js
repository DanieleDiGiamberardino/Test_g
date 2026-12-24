import { angleDiff } from './gameUtils.js';
import { damageHero } from './HeroSystem.js';
import { addRing, addShake } from './Effects.js';

// Attacchi speciali con preavviso a terra, definiti in enemies.js:
// `slam` = cerchio attorno al nemico, `cone` = soffio frontale, `cast` = cerchio sull'eroe
const KINDS = {
  slam: (a, m, dist) => (dist < a.radius * 0.8 ? { shape: 'circle', x: m.x, y: m.y } : null),
  cone: (a, m, dist, hero) => (dist < a.radius * 0.85
    ? { shape: 'cone', x: m.x, y: m.y, angle: Math.atan2(hero.y - m.y, hero.x - m.x), arc: a.arc }
    : null),
  cast: (a, m, dist, hero) => (dist < a.range ? { shape: 'circle', x: hero.x, y: hero.y } : null),
};

export const createAttackTimers = (def) => Object.fromEntries(
  Object.keys(KINDS).filter((k) => def[k]).map((k) => [k, def[k].cooldown]),
);

export function isInTelegraph(t, ent) {
  const d = Math.hypot(ent.x - t.x, ent.y - t.y);
  if (d > t.radius + ent.radius) return false;
  if (t.shape !== 'cone') return true;
  return Math.abs(angleDiff(Math.atan2(ent.y - t.y, ent.x - t.x), t.angle)) <= t.arc / 2;
}

function resolve(game, m) {
  const t = m.telegraph;
  m.telegraph = null;
  addRing(game, t.x, t.y, t.radius, '#ef4444', 0.35);
  addShake(game, m.def.isBoss ? 12 : 6);
  game.sound.playExplosion();
  if (isInTelegraph(t, game.hero)) damageHero(game, m.def.damage * t.mult, m);
}

// Ritorna true se il nemico è impegnato nel preavviso e non si muove
export function updateAttacks(game, m, dist, dt) {
  const t = m.telegraph;
  if (t) {
    t.time -= dt;
    if (t.time <= 0) resolve(game, m);
    return true;
  }
  for (const kind of Object.keys(m.timers)) {
    m.timers[kind] -= dt;
    if (m.timers[kind] > 0) continue;
    const attack = m.def[kind];
    const aim = KINDS[kind](attack, m, dist, game.hero);
    if (!aim) continue;
    m.timers[kind] = attack.cooldown;
    m.telegraph = { ...aim, radius: attack.radius, mult: attack.mult, time: attack.windup, windup: attack.windup };
    if (m.def.isBoss) game.sound.playRoar();
    return true;
  }
  return false;
}
