import { areaAttack, forEachMobInRadius } from '../CombatSystem.js';
import { applyState } from '../ComboSystem.js';
import { spawnProjectile, spawnArea } from '../ProjectileSystem.js';
import { addRing, addShake, spawnParticles } from '../Effects.js';
import { voiceSkill } from '../SoundSkills.js';
import { skillTalent } from '../TalentSystem.js';
import { aim, slotHit, thirdSlotMods, startBuff, giveShield, heal } from './kitUtils.js';

const HOLY = '#fde68a';

export const CLERIC_EFFECTS = {
  hammer(game, def, variant, power) {
    const target = aim(game, def.range);
    if (!target) return false;
    const favored = variant.stateBonus && ((target.states?.mark > 0) || (target.states?.consecrated > 0)) ? variant.stateBonus : 0;
    const hit = slotHit(game, def);
    const radius = def.radius * (variant.radiusMult || 1);
    spawnProjectile(game, {
      angle: game.hero.angle, speed: def.speed, range: def.range, size: 16, style: 'hammer', color: HOLY,
      mult: def.mult * power, hit: { ...hit, bonus: hit.bonus + favored },
      stun: Math.max(variant.stun || 0, skillTalent(game, 'skillStun', def.id)?.seconds || 0),
      ...(variant.boomerang ? { pierce: true, boomerang: true } : { explode: radius }),
    });
    const echo = skillTalent(game, 'echoStrike', def.id);
    if (echo) {
      spawnArea(game, {
        x: target.x, y: target.y, radius: echo.radius, delay: echo.delay, interval: 0.1, ring: HOLY,
        mult: echo.mult * power, hit,
      });
    }
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  consecrate(game, def, variant, power) {
    const { x, y } = game.hero;
    const radius = def.radius * (variant.radiusMult || 1) * (1 + (skillTalent(game, 'areaRadius', def.id)?.radius || 0));
    const ticks = Math.round(def.duration / def.interval);
    // Il danno per impulso non cambia: un cerchio più lungo colpisce più volte
    spawnArea(game, {
      x, y, radius, duration: def.duration * (skillTalent(game, 'areaDuration', def.id)?.mult || 1), interval: def.interval,
      style: 'consecrate', mult: (def.mult * power) / ticks, hit: slotHit(game, def), regenPct: variant.regenPct,
      manaPct: skillTalent(game, 'areaMana', def.id)?.pct, follow: Boolean(skillTalent(game, 'followArea', def.id)),
    });
    addRing(game, x, y, radius, HOLY, 0.5);
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  healwave(game, def, variant, power) {
    const hero = game.hero;
    const { x, y } = hero;
    const boost = thirdSlotMods(game, def, variant, hero, def.radius);
    const mult = def.mult * power * boost * (variant.damageMult || 1);
    addRing(game, x, y, def.radius, HOLY, 0.5, def.vfx);
    spawnParticles(game, x, y, '#4ade80', 14);
    addShake(game, 3);
    areaAttack(game, x, y, def.radius, mult, slotHit(game, def));
    heal(game, def.healPct * power);
    if (variant.shieldPct) giveShield(game, variant.shieldPct * power, 6);
    if (variant.echo) spawnArea(game, { x, y, radius: def.radius, delay: variant.echo, interval: 0.1, ring: HOLY, mult, hit: slotHit(game, def) });
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  blessing(game, def, variant, power) {
    const hero = game.hero;
    startBuff(game, def, variant, power);
    if (variant.regenPct) {
      spawnArea(game, { x: hero.x, y: hero.y, radius: 1e6, duration: def.duration, interval: 1, regenPct: variant.regenPct * power });
    }
    forEachMobInRadius(game, hero.x, hero.y, def.radius, (m) => applyState(m, 'mark'));
    return true;
  },
};
