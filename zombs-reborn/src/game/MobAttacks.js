import { angleDiff } from './gameUtils.js';
import { damageHero } from './HeroSystem.js';
import { addRing, addShake } from './Effects.js';
import { checkPerfectDodge } from './DodgeSystem.js';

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

// Esplosione alla morte (Élite): stesso preavviso a cerchio, ma sopravvive al nemico
export function addBlast(game, m) {
  const { radius, windup, mult } = m.def.blast;
  game.blasts.push({ shape: 'circle', x: m.x, y: m.y, radius, time: windup, windup, damage: m.def.damage * mult, source: m });
}

export function updateBlasts(game, dt) {
  for (let i = game.blasts.length - 1; i >= 0; i--) {
    const blast = game.blasts[i];
    blast.time -= dt;
    if (blast.time > 0) continue;
    game.blasts.splice(i, 1);
    addRing(game, blast.x, blast.y, blast.radius, '#f97316', 0.35);
    addShake(game, 8);
    game.sound.playExplosion();
    checkPerfectDodge(game, blast, (p) => isInTelegraph(blast, { x: p.x, y: p.y, radius: game.hero.radius }));
    if (isInTelegraph(blast, game.hero)) damageHero(game, blast.damage, blast.source);
  }
}

function resolve(game, m) {
  const t = m.telegraph;
  m.telegraph = null;
  addRing(game, t.x, t.y, t.radius, '#ef4444', 0.35);
  addShake(game, m.def.isBoss ? 12 : 6);
  game.sound.playExplosion();
  checkPerfectDodge(game, t, (p) => isInTelegraph(t, { x: p.x, y: p.y, radius: game.hero.radius }));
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
