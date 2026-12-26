import { resolveParry } from './ParrySystem.js';
import { angleDiff } from './gameUtils.js';
import { damageHero } from './HeroSystem.js';
import { addRing, addShake } from './Effects.js';
import { checkPerfectDodge } from './DodgeSystem.js';
import { shapeContains } from './telegraphShapes.js';
import { eachTarget } from './partyHooks.js';

// Attacchi speciali con preavviso a terra, definiti sul nemico:
// `slam` = cerchio attorno al nemico, `cone` = soffio frontale, `cast` = cerchio sull'eroe,
// `line` = raggio mirato, `ring` = anello con centro sicuro, `mortar` = cerchio che lascia una pozza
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

// Pozze dei mortai: danni nel tempo, né schivata perfetta né parata
function updatePools(game, dt) {
  for (let i = game.pools.length - 1; i >= 0; i--) {
    const p = game.pools[i];
    p.time -= dt;
    p.next -= dt;
    if (p.next <= 0) {
      p.next += p.tick;
      eachTarget(game, () => {
        if (Math.hypot(game.hero.x - p.x, game.hero.y - p.y) <= p.radius - 5) damageHero(game, p.damage, null, { label: 'Pozza corrotta' });
      });
    }
    if (p.time <= 0) game.pools.splice(i, 1);
  }
}

export function updateBlasts(game, dt) {
  updatePools(game, dt);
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
  addRing(game, t.x, t.y, t.radius || t.width, '#ef4444', 0.35);
  addShake(game, m.def.isBoss ? 12 : 6);
  game.sound.playExplosion();
  eachTarget(game, () => {
    checkPerfectDodge(game, t, (p) => isInTelegraph(t, { x: p.x, y: p.y, radius: game.hero.radius }));
    if (isInTelegraph(t, game.hero)) damageHero(game, m.def.damage * t.mult, m, { telegraph: true });
  });
  if (t.pool) {
    const { duration, tick, mult } = t.pool;
    game.pools.push({ x: t.x, y: t.y, radius: t.radius, time: duration, duration, next: tick, tick, damage: m.def.damage * mult });
  }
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
    m.telegraph = {
      ...aim, ux: Math.cos(aim.angle || 0), uy: Math.sin(aim.angle || 0), radius: attack.radius, mult: attack.mult,
      time: attack.windup, windup: attack.windup,
      ...(attack.pool ? { pool: attack.pool } : {}), ...(attack.interruptible ? { interruptible: true } : {}),
    };
    if (attack.count > 1) scatter(game, m, attack);
    if (m.def.isBoss) game.sound.playRoar();
    return true;
  }
  return false;
}
