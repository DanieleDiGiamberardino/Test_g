import { CHARGE_IMPACT, PULL, SKILL_BY_ID } from '../data/config.js';
import { resolveSkill } from './SkillScaling.js';
import { arcAttack, areaAttack, forEachMobInRadius } from './CombatSystem.js';
import { healHero, refreshHeroStats } from './HeroSystem.js';
import { applyStun, pullMobs } from './CombatEffects.js';
import { sees } from './DungeonLayout.js';
import { applyState } from './ComboSystem.js';
import { onChargeEnd } from './TalentEffects.js';
import { voiceSkill } from './SoundSkills.js';
import { powerSpinMult } from './LegendaryPowers.js';
import { addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';

// Effetti delle abilità e delle loro varianti. `variant` arriva da skills.js

function nearestMob(game, range) {
  const hero = game.hero;
  let best = null;
  let bestD = range;
  for (const m of game.mobs) {
    const d = Math.hypot(m.x - hero.x, m.y - hero.y);
    if (!m.dead && d < bestD && sees(game, m)) { bestD = d; best = m; }
  }
  return best;
}

function spinTick(game) {
  const hero = game.hero;
  const spin = hero.spin;
  if (spin.pullRadius) pullMobs(game, spin.pullRadius);
  addRing(game, hero.x, hero.y, spin.radius, '#38bdf8', 0.3, SKILL_BY_ID.whirlwind.vfx);
  spawnParticles(game, hero.x, hero.y, '#bae6fd', 8);
  addShake(game, 4);
  game.sound.playShockwave();
  areaAttack(game, hero.x, hero.y, spin.radius, spin.mult * powerSpinMult(game, spin), { skill: true, skillId: 'whirlwind' });
  spin.left -= 1;
  spin.next += spin.interval;
}

export function updateSpin(game, dt) {
  const hero = game.hero;
  const spin = hero.spin;
  if (!spin) return;
  spin.time -= dt;
  spin.next -= dt;
  if (spin.left > 0 && spin.next <= 0) spinTick(game);
  if (spin.time > 0) return;
  hero.spin = null;
  refreshHeroStats(game);
}

export const SKILL_EFFECTS = {
  cleave(game, def, variant, power) {
    const hero = game.hero;
    const target = hero.attackTarget || nearestMob(game, def.range + 30);
    if (target) hero.angle = Math.atan2(target.y - hero.y, target.x - hero.x);
    hero.swingTimer = 0.2;
    voiceSkill(game, 'cleave', 'cast');
    const { cleaveBleed } = hero.stats;
    arcAttack(game, {
      range: def.range, arc: variant.arc ?? def.arc, mult: def.mult * power, color: '#fbbf24',
      forceCrit: variant.forceCrit, bleed: variant.bleedStacks || (cleaveBleed ? 1 : 0), skill: true, skillId: 'cleave', vfx: def.vfx,
    });
    return true;
  },
  charge(game, def, variant, power) {
    const hero = game.hero;
    const locked = hero.attackTarget;
    const target = locked && Math.hypot(locked.x - hero.x, locked.y - hero.y) <= def.range && sees(game, locked) ? locked : nearestMob(game, def.range);
    if (!target) return false;
    const dist = Math.hypot(target.x - hero.x, target.y - hero.y);
    const angle = Math.atan2(target.y - hero.y, target.x - hero.x);
    const travel = Math.max(0, dist - target.radius - hero.radius);
    const time = Math.max(0.05, travel / 900);
    hero.angle = angle;
    hero.moveTarget = null;
    hero.dash = { vx: (Math.cos(angle) * travel) / time, vy: (Math.sin(angle) * travel) / time, time, mult: def.mult * power, variant, power };
    game.sound.playDash();
    return true;
  },
  whirlwind(game, def, variant, power) {
    const hero = game.hero;
    const { stats } = hero;
    const vortexSet = variant.pull && stats.whirlwindPull;
    const radius = def.radius;
    const ticks = variant.ticks || def.ticks;
    const total = def.mult * power * (variant.damageMult || 1) * (vortexSet ? stats.vortexDamageMult : 1);
    const pulls = variant.pull || stats.whirlwindPull;
    hero.spin = {
      time: def.duration, interval: def.duration / ticks, next: 0, left: ticks, ticks, mult: total / ticks, radius,
      pullRadius: pulls ? radius * PULL.radiusMult * (vortexSet ? stats.vortexRadiusMult : 1) : 0,
      speedPct: variant.speedPct || 0,
    };
    refreshHeroStats(game);
    // Il primo tick parte subito
    spinTick(game);
    return true;
  },
  warcry(game, def, variant, power) {
    const hero = game.hero;
    hero.buffTimer = def.duration;
    hero.buffExtended = 0;
    hero.buffPower = (def.atkBuff + (variant.atkBuff || 0)) * power;
    hero.buffVariant = variant.id;
    refreshHeroStats(game);
    healHero(game, hero.stats.maxHp * def.healPct * power);
    if (variant.manaPct) hero.mana = Math.min(hero.stats.maxMana, hero.mana + hero.stats.maxMana * variant.manaPct);
    if (variant.shieldPct) {
      hero.shield = Math.max(hero.shield, Math.round(hero.stats.maxHp * variant.shieldPct * power));
      hero.shieldTime = def.duration;
    }
    // Set delle Ceneri: le altre ricariche scendono
    if (hero.stats.cryRefund) {
      for (const id of Object.keys(game.skillCd)) {
        if (id !== def.id) game.skillCd[id] = Math.max(0, game.skillCd[id] - hero.stats.cryRefund);
      }
    }
    addRing(game, hero.x, hero.y, 90, '#f59e0b', 0.45, def.vfx);
    // Innesco: il Grido Marchia chi è vicino, pronto per la Breccia della Carica
    forEachMobInRadius(game, hero.x, hero.y, def.markRadius, (m) => applyState(m, 'mark'));
    addFloatingText(game, hero.x, hero.y - 44, 'GRIDO DI GUERRA!', '#fbbf24');
    voiceSkill(game, 'warcry', 'cast');
    return true;
  },
};

// Fine della Carica: urto, poi gli effetti della variante
export function chargeImpact(game, { mult, variant, power }) {
  const { x, y, stats } = game.hero;
  const hit = { bonus: stats.chargeDamage, mark: stats.ashMark, skill: true, skillId: 'charge' };
  addRing(game, x, y, CHARGE_IMPACT.radius, '#fbbf24', 0.3, SKILL_BY_ID.charge.vfx);
  voiceSkill(game, 'charge', 'hit');
  areaAttack(game, x, y, CHARGE_IMPACT.radius, mult, hit);
  if (variant.stun) forEachMobInRadius(game, x, y, variant.stunRadius, (m) => applyStun(m, variant.stun));
  if (variant.explodeMult) {
    addRing(game, x, y, variant.explodeRadius, '#c084fc');
    game.sound.playExplosion();
    areaAttack(game, x, y, variant.explodeRadius, variant.explodeMult * power, hit);
  }
  onChargeEnd(game);
}

export const getWhirlwindRadius = (game) => resolveSkill(game, 'whirlwind').def.radius;
