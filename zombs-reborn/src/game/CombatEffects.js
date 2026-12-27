import { BLEED, PULL } from '../data/config.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { resolveCollisions } from './WorldSystem.js';
import { updateComboTimers } from './ComboSystem.js';
import { onShieldEnd } from './TalentDefense.js';
import { addFloatingText, addRing } from './Effects.js';
import { formatNumber } from '../core/format.js';
import { asOwner, currentApplier } from './partyHooks.js';

// Le cariche si accumulano solo fino a `maxStacks` della fonte che le applica
export function applyBleed(mob, maxStacks = 1) {
  if (mob.dead) return;
  const current = mob.bleed?.stacks || 0;
  const stacks = Math.max(current, Math.min(maxStacks, current + 1));
  const by = currentApplier();
  mob.bleed = { time: BLEED.duration, tick: mob.bleed?.tick ?? BLEED.tick, stacks, ...(by ? { by } : {}) };
}

export function applyStun(mob, seconds) {
  if (mob.dead || mob.def.isBoss) return;
  mob.stun = Math.max(mob.stun || 0, seconds);
}

function bleedTick(game, m) {
  const { attack, bleedBonus, dungeonDamage } = game.hero.stats;
  const mult = m.bleed.stacks * (1 + bleedBonus) * (game.dungeon ? 1 + dungeonDamage : 1);
  const dmg = Math.max(1, Math.round(attack * BLEED.attackPctPerSec * BLEED.tick * mult));
  damageMob(game, m, dmg, { silent: true, color: '#d11f2f', kind: 'dot' });
}

// Danni nel tempo: niente critico né rubavita
export function updateStatusEffects(game, dt) {
  for (const m of game.mobs) {
    if (m.ash > 0) m.ash -= dt;
    if (m.mark > 0) m.mark -= dt;
    if (m.weaken?.time > 0) m.weaken.time -= dt;
    if (m.hunted?.time > 0) m.hunted.time -= dt;
    updateComboTimers(m, dt);
    if (m.dead || !m.bleed) continue;
    m.bleed.time -= dt;
    m.bleed.tick -= dt;
    if (m.bleed.tick <= 0) {
      m.bleed.tick += BLEED.tick;
      asOwner(game, m.bleed.by, () => bleedTick(game, m));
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
  // Il Bastione Inespugnabile restituisce ciò che lo scudo ha fermato
  hero.absorbed += absorbed;
  addFloatingText(game, hero.x + 16, hero.y - 30, `(${formatNumber(absorbed)})`, '#7dd3fc');
  return dmg - absorbed;
}

export function updateShield(game, dt) {
  const hero = game.hero;
  if (hero.shieldTime <= 0) return;
  hero.shieldTime -= dt;
  if (hero.shieldTime > 0 || hero.shield <= 0) return;
  hero.shield = 0;
  onShieldEnd(game);
}

// Trascina verso l'eroe i nemici nel raggio (il boss resta dov'è)
export function pullMobs(game, radius, center = game.hero) {
  const hero = game.hero;
  forEachMobInRadius(game, center.x, center.y, radius, (m) => {
    if (m.def.isBoss) return;
    const dx = center.x - m.x;
    const dy = center.y - m.y;
    const d = Math.hypot(dx, dy);
    const step = Math.min(PULL.distance, d - (center === hero ? hero.radius + m.radius : 0));
    if (step <= 0) return;
    m.x += (dx / d) * step;
    m.y += (dy / d) * step;
    resolveCollisions(game, m);
  });
}
