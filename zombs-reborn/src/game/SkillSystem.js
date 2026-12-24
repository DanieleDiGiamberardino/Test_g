import {
  SKILL_BY_ID, SKILL_MAX_LEVEL, SKILL_POWER_PER_LEVEL, PULL, getSkillUpgradeCost,
} from '../data/config.js';
import { arcAttack, areaAttack } from './CombatSystem.js';
import { healHero, refreshHeroStats } from './HeroSystem.js';
import { pullMobs } from './CombatEffects.js';
import { addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';
import { saveGame } from './SaveSystem.js';

// Livello effettivo: quello comprato più i +N del gear (può superare il massimo)
export function getSkillLevel(game, id) {
  return game.skillLevels[id] + (game.hero.stats?.skillBonus[id] || 0);
}

export function getSkillPower(game, id) {
  return 1 + (getSkillLevel(game, id) - 1) * SKILL_POWER_PER_LEVEL;
}

export function getSkillCost(game, id) {
  const mult = id === 'whirlwind' ? game.hero.stats.whirlwindCostMult : 1;
  return Math.round(SKILL_BY_ID[id].mana * mult);
}

export function getSkillCooldown(game, id) {
  return SKILL_BY_ID[id].cooldown * game.hero.stats.cooldownMult;
}

export function getWhirlwindRadius(game) {
  return SKILL_BY_ID.whirlwind.radius * (1 + game.hero.stats.whirlwindRadiusPct);
}

function nearestMob(game, range) {
  const hero = game.hero;
  let best = null;
  let bestD = range;
  for (const m of game.mobs) {
    const d = Math.hypot(m.x - hero.x, m.y - hero.y);
    if (!m.dead && d < bestD) { bestD = d; best = m; }
  }
  return best;
}

export function isSkillReady(game, id) {
  const def = SKILL_BY_ID[id];
  const hero = game.hero;
  return !hero.dead && !hero.dash && hero.level >= def.unlockLevel && game.skillCd[id] <= 0 && hero.mana >= getSkillCost(game, id);
}

const EFFECTS = {
  cleave(game, def, power) {
    const target = game.hero.attackTarget || nearestMob(game, def.range + 30);
    if (target) game.hero.angle = Math.atan2(target.y - game.hero.y, target.x - game.hero.x);
    game.hero.swingTimer = 0.2;
    game.sound.playSwordSlash();
    arcAttack(game, { range: def.range, arc: def.arc, mult: def.mult * power, color: '#fbbf24', bleed: game.hero.stats.cleaveBleed });
    return true;
  },
  charge(game, def, power) {
    const hero = game.hero;
    const locked = hero.attackTarget;
    const target = locked && Math.hypot(locked.x - hero.x, locked.y - hero.y) <= def.range ? locked : nearestMob(game, def.range);
    if (!target) return false;
    const dist = Math.hypot(target.x - hero.x, target.y - hero.y);
    const angle = Math.atan2(target.y - hero.y, target.x - hero.x);
    const travel = Math.max(0, dist - target.radius - hero.radius);
    const time = Math.max(0.05, travel / 900);
    hero.angle = angle;
    hero.moveTarget = null;
    hero.dash = { vx: (Math.cos(angle) * travel) / time, vy: (Math.sin(angle) * travel) / time, time, mult: def.mult * power };
    game.sound.playDash();
    return true;
  },
  whirlwind(game, def, power) {
    const hero = game.hero;
    const radius = getWhirlwindRadius(game);
    if (hero.stats.whirlwindPull) pullMobs(game, radius * PULL.radiusMult);
    addRing(game, hero.x, hero.y, radius, '#38bdf8');
    spawnParticles(game, hero.x, hero.y, '#bae6fd', 20);
    addShake(game, 8);
    game.sound.playShockwave();
    areaAttack(game, hero.x, hero.y, radius, def.mult * power);
    return true;
  },
  warcry(game, def, power) {
    const hero = game.hero;
    hero.buffTimer = def.duration;
    hero.buffPower = def.atkBuff * power;
    refreshHeroStats(game);
    healHero(game, hero.stats.maxHp * def.healPct * power);
    addRing(game, hero.x, hero.y, 90, '#f59e0b', 0.45);
    addFloatingText(game, hero.x, hero.y - 44, 'GRIDO DI GUERRA!', '#fbbf24');
    game.sound.playHeal();
    return true;
  },
};

export function castSkill(game, id) {
  if (game.isBlocked() || !isSkillReady(game, id)) return false;
  const def = SKILL_BY_ID[id];
  // Mana e cooldown si pagano prima: l'effetto può far salire di livello e ricaricare il mana
  const mana = game.hero.mana;
  game.hero.mana = mana - getSkillCost(game, id);
  if (!EFFECTS[id](game, def, getSkillPower(game, id))) {
    game.hero.mana = mana;
    return false;
  }
  game.skillCd[id] = getSkillCooldown(game, id);
  game.hero.combatTimer = 4;
  game.emitHud();
  return true;
}

export function canUpgradeSkill(game, id) {
  const level = game.skillLevels[id];
  if (level >= SKILL_MAX_LEVEL) return false;
  const cost = getSkillUpgradeCost(level);
  return game.gold >= cost.gold && game.fragments >= cost.fragments;
}

export function upgradeSkill(game, id) {
  if (!SKILL_BY_ID[id] || !canUpgradeSkill(game, id)) return;
  const cost = getSkillUpgradeCost(game.skillLevels[id]);
  game.gold -= cost.gold;
  game.fragments -= cost.fragments;
  game.skillLevels[id] += 1;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  saveGame(game);
  game.emitHud();
}
