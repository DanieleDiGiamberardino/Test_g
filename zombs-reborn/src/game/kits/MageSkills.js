import { areaAttack, hitMob, forEachMobInRadius } from '../CombatSystem.js';
import { applyStun } from '../CombatEffects.js';
import { applyState } from '../ComboSystem.js';
import { spawnProjectile, spawnArea } from '../ProjectileSystem.js';
import { addRing, addShake, spawnParticles } from '../Effects.js';
import { voiceSkill } from '../SoundSkills.js';
import { getExtraCount } from '../TalentEffects.js';
import { powerJumps } from '../LegendaryPowers.js';
import { aim, nearestMob, slotHit, thirdSlotMods, startBuff } from './kitUtils.js';

export const MAGE_EFFECTS = {
  fireball(game, def, variant, power) {
    if (!aim(game, def.range)) return false;
    const count = variant.count || 1;
    const mult = def.mult * power * (variant.countMult || 1);
    for (let i = 0; i < count; i++) {
      spawnProjectile(game, {
        angle: game.hero.angle + (i - (count - 1) / 2) * 0.28, speed: def.speed, range: def.range, size: 12,
        style: 'fire', vfx: def.vfx, color: '#fb923c', mult, explode: def.radius * (variant.radiusMult || 1),
        pool: variant.pool && { ...variant.pool, mult: variant.pool.mult * power },
        hit: slotHit(game, def),
      });
    }
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  frostnova(game, def, variant, power) {
    const { x, y } = game.hero;
    const radius = def.radius * (variant.radiusMult || 1);
    const freeze = variant.freeze || def.freeze;
    addRing(game, x, y, radius, '#7dd3fc', 0.45, def.vfx);
    spawnParticles(game, x, y, '#bae6fd', 14);
    addShake(game, 4);
    voiceSkill(game, def.id, 'hit');
    areaAttack(game, x, y, radius, def.mult * power, slotHit(game, def));
    forEachMobInRadius(game, x, y, radius, (m) => {
      applyStun(m, freeze);
      applyState(m, 'frozen', freeze);
    });
    for (let i = 0; i < (variant.shards || 0); i++) {
      spawnProjectile(game, {
        angle: (i / variant.shards) * Math.PI * 2, speed: 560, range: radius * 2, style: 'ice', color: '#bae6fd',
        mult: variant.shardMult * power, hit: { skill: true },
      });
    }
    return true;
  },
  chain(game, def, variant, power) {
    let target = aim(game, def.range);
    if (!target) return false;
    const boost = thirdSlotMods(game, def, variant, target, def.jumpRange);
    const hit = new Set();
    let from = game.hero;
    const jumps = def.jumps + (variant.jumps || 0) + getExtraCount(game, def.id) + powerJumps(game, target);
    for (let i = 0; target && i <= jumps; i++) {
      hit.add(target);
      game.lightnings.push({ x1: from.x, y1: from.y, x2: target.x, y2: target.y, life: 0.22, maxLife: 0.22 });
      hitMob(game, target, def.mult * power * boost * (i === 0 ? variant.firstMult || 1 : 1), slotHit(game, def));
      from = target;
      target = nearestMob(game, def.jumpRange, from, hit);
    }
    if (variant.cdrPerHit) {
      for (const id of Object.keys(game.skillCd)) {
        if (id !== def.id) game.skillCd[id] = Math.max(0, game.skillCd[id] - variant.cdrPerHit * hit.size);
      }
    }
    voiceSkill(game, def.id, 'cast');
    return true;
  },
  arcaneshield(game, def, variant, power) {
    const hero = game.hero;
    startBuff(game, def, { ...variant, shieldPct: def.shieldPct }, power);
    if (variant.regenPct) {
      spawnArea(game, { x: hero.x, y: hero.y, radius: 1e6, duration: def.duration, interval: 1, regenPct: variant.regenPct * power });
    }
    if (variant.burstRadius) {
      addRing(game, hero.x, hero.y, variant.burstRadius, '#a78bfa', 0.45);
      areaAttack(game, hero.x, hero.y, variant.burstRadius, variant.burstMult * power, slotHit(game, def));
    }
    return true;
  },
};
