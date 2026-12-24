import { BLEED, TALENT_SHIELD, PULL } from '../data/config.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { resolveCollisions } from './WorldSystem.js';
import { addFloatingText, addRing } from './Effects.js';

export function applyBleed(mob) {
  if (mob.dead) return;
  mob.bleed = { time: BLEED.duration, tick: mob.bleed?.tick ?? BLEED.tick };
}

export function applyStun(mob, seconds) {
  if (mob.dead || mob.def.isBoss) return;
  mob.stun = Math.max(mob.stun || 0, seconds);
}

// Danni nel tempo: niente critico né rubavita
export function updateStatusEffects(game, dt) {
  for (const m of game.mobs) {
    if (m.dead || !m.bleed) continue;
    m.bleed.time -= dt;
    m.bleed.tick -= dt;
    if (m.bleed.tick <= 0) {
      m.bleed.tick += BLEED.tick;
      const dmg = Math.max(1, Math.round(game.hero.stats.attack * BLEED.attackPctPerSec * BLEED.tick));
      damageMob(game, m, dmg, { silent: true, color: '#f87171' });
    }
    if (m.bleed && m.bleed.time <= 0) m.bleed = null;
  }
}

// Riflette una quota del danno subito su chi ha colpito
export function reflectThorns(game, source, raw) {
  const { thorns } = game.hero.stats;
  if (!source || source.dead || thorns <= 0) return;
  damageMob(game, source, Math.max(1, Math.round(raw * thorns)), { silent: true, color: '#a3e635' });
}

export function absorbWithShield(game, dmg) {
  const hero = game.hero;
  if (hero.shield <= 0) return dmg;
  const absorbed = Math.min(hero.shield, dmg);
  hero.shield -= absorbed;
  addFloatingText(game, hero.x + 16, hero.y - 30, `(${absorbed})`, '#7dd3fc');
  return dmg - absorbed;
}

export function tryTriggerShield(game) {
  const hero = game.hero;
  const { shieldPct, maxHp } = hero.stats;
  if (shieldPct <= 0 || hero.shieldCd > 0 || hero.hp <= 0 || hero.hp > maxHp * TALENT_SHIELD.threshold) return;
  hero.shield = Math.round(maxHp * shieldPct);
  hero.shieldTime = TALENT_SHIELD.duration;
  hero.shieldCd = TALENT_SHIELD.cooldown;
  addRing(game, hero.x, hero.y, 60, '#38bdf8', 0.45);
  addFloatingText(game, hero.x, hero.y - 46, 'SCUDO!', '#7dd3fc');
}

export function updateShield(game, dt) {
  const hero = game.hero;
  if (hero.shieldCd > 0) hero.shieldCd -= dt;
  if (hero.shieldTime <= 0) return;
  hero.shieldTime -= dt;
  if (hero.shieldTime <= 0) hero.shield = 0;
}

// Trascina verso l'eroe i nemici nel raggio (il boss resta dov'è)
export function pullMobs(game, radius) {
  const hero = game.hero;
  forEachMobInRadius(game, hero.x, hero.y, radius, (m) => {
    if (m.def.isBoss) return;
    const dx = hero.x - m.x;
    const dy = hero.y - m.y;
    const d = Math.hypot(dx, dy);
    const step = Math.min(PULL.distance, d - hero.radius - m.radius);
    if (step <= 0) return;
    m.x += (dx / d) * step;
    m.y += (dy / d) * step;
    resolveCollisions(game, m);
  });
}
