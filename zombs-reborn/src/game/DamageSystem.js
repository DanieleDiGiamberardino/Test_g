import { CRIT_MULT, DAMAGE_ROLL, DEFENSE, LEVEL_DELTA } from '../data/config.js';

// Formule pure del combattimento:
// Danno = Base × (1 + Σ Bonus%) × Skill × Crit × Situazionali

export function defenseReduction(defense, attackerLevel) {
  return defense / (defense + DEFENSE.base + DEFENSE.perLevel * attackerLevel);
}

export function levelPenalty(enemyLevel, heroLevel) {
  const over = Math.max(0, enemyLevel - heroLevel - LEVEL_DELTA.grace);
  return {
    dealt: Math.max(LEVEL_DELTA.dealtMin, 1 - LEVEL_DELTA.dealtPerLevel * over),
    taken: 1 + LEVEL_DELTA.takenPerLevel * over,
  };
}

// `bonus` si somma al bucket Bonus%; `situational` moltiplica a parte
export function rollHit(stats, { mult = 1, bonus = 0, situational = 1, forceCrit = false, critBonus = 0 } = {}) {
  const isCrit = Math.random() < stats.crit + critBonus || forceCrit;
  const roll = DAMAGE_ROLL.min + Math.random() * DAMAGE_ROLL.spread;
  const pct = Math.max(0.1, 1 + stats.damagePct + bonus);
  const crit = isCrit ? CRIT_MULT + stats.critDamage : 1;
  return { dmg: Math.max(1, Math.round(stats.baseAttack * pct * mult * roll * crit * situational)), isCrit };
}
