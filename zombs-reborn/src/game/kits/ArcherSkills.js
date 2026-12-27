import { spawnProjectile, spawnArea } from '../ProjectileSystem.js';
import { hasState } from '../ComboSystem.js';
import { resolveCollisions } from '../WorldSystem.js';
import { spawnParticles } from '../Effects.js';
import { voiceSkill } from '../SoundSkills.js';
import { getExtraCount } from '../TalentEffects.js';
import { powerArrows, powerLeapTrap } from '../LegendaryPowers.js';
import { aim, nearestMob, slotHit, thirdSlotMods, startBuff } from './kitUtils.js';

const ARROW = '#e2e8f0';

function volley(game, count, spread, data) {
  for (let i = 0; i < count; i++) {
    const offset = count > 1 ? (i / (count - 1) - 0.5) * spread : 0;
    // Le frecce in fila partono sfalsate in velocità per non sovrapporsi
    spawnProjectile(game, { style: 'arrow', color: ARROW, ...data, angle: game.hero.angle + offset, speed: data.speed * (1 - (i % 3) * 0.08) });
  }
}

export const ARCHER_EFFECTS = {
  rapidshot(game, def, variant, power) {
    const target = aim(game, def.range);
    if (!target) return false;
    const marked = variant.markedBonus && hasState(target, 'mark') ? variant.markedBonus : 0;
    const hit = slotHit(game, def);
    volley(game, def.count + (variant.extra || 0) + getExtraCount(game, def.id) + powerArrows(game), variant.spread || 0.12, {
      speed: def.speed, range: def.range + 40, mult: def.mult * power, hit: { ...hit, bonus: hit.bonus + marked },
    });
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  pierce(game, def, variant, power) {
    if (!aim(game, def.range)) return false;
    volley(game, variant.count || 1, 0.1, {
      speed: def.speed, range: def.range, size: variant.size || 11, pierce: true, color: '#fde68a', vfx: def.vfx,
      mult: def.mult * power * (variant.damageMult || 1) * (variant.countMult || 1),
      hit: { ...slotHit(game, def), ...(variant.bleedStacks ? { bleed: variant.bleedStacks } : {}) },
    });
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  rain(game, def, variant, power) {
    const target = aim(game, def.range);
    if (!target) return false;
    const { x, y } = target;
    const boost = thirdSlotMods(game, def, variant, target, def.radius);
    const ticks = Math.round(def.duration / def.interval);
    spawnArea(game, {
      x, y, radius: def.radius, duration: def.duration, interval: def.interval, style: 'rain', vfx: def.vfx, slow: variant.slow,
      mult: (def.mult * power * boost * (variant.damageMult || 1)) / ticks, hit: slotHit(game, def),
    });
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  leap(game, def, variant, power) {
    const hero = game.hero;
    const foe = nearestMob(game, 400);
    // Si salta via dal nemico più vicino (o indietro, se non ce ne sono)
    const away = foe ? Math.atan2(hero.y - foe.y, hero.x - foe.x) : hero.angle + Math.PI;
    const from = { x: hero.x, y: hero.y };
    for (let step = 0; step < 10; step++) {
      hero.x += Math.cos(away) * (def.distance / 10);
      hero.y += Math.sin(away) * (def.distance / 10);
      resolveCollisions(game, hero);
    }
    hero.angle = away + Math.PI;
    hero.moveTarget = null;
    spawnParticles(game, from.x, from.y, '#86efac', 12);
    startBuff(game, def, variant, power);
    powerLeapTrap(game, from, def, power);
    if (variant.trap) {
      const { radius, mult, stun } = variant.trap;
      spawnArea(game, {
        x: from.x, y: from.y, radius, duration: 8, trap: true, style: 'trap', mult: mult * power, stun,
        hit: { ...slotHit(game, def), states: ['stun'] },
      });
    }
    if (variant.arrows) volley(game, variant.arrows, 1.1, { speed: 760, range: 320, mult: variant.arrowMult * power, hit: slotHit(game, def) });
    game.sound.playDash();
    return true;
  },
};
