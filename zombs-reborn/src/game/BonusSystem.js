import {
  AFFIXES, ITEM_SETS, ENHANCE, AWAKENINGS, TALENT_NODES, STAT_CAPS,
} from '../data/config.js';

const BONUS_KEYS = [
  'crit', 'critDamage', 'atkSpeed', 'cdr', 'lifesteal', 'bossDamage', 'thorns', 'manaOnKill',
  'hpPct', 'defensePct', 'maxManaPct', 'speedPct', 'manaRegen', 'bleedChance', 'executeDamage',
  'shieldPct', 'whirlwindRadiusPct', 'chargeStun', 'chargeExplode',
];

export function getSetCounts(equipped) {
  const counts = {};
  for (const item of Object.values(equipped)) {
    if (item?.setId) counts[item.setId] = (counts[item.setId] || 0) + 1;
  }
  return counts;
}

export function getEnhanceMultiplier(level) {
  return 1 + level * ENHANCE.statPerLevel;
}

export function getAwakeningCount(level) {
  return Math.floor(level / ENHANCE.awakeningEvery);
}

// Stat base dell'oggetto con il potenziamento dello slot (gli affissi non scalano)
export function scaledStats(item, enhanceLevel = 0) {
  const mult = getEnhanceMultiplier(enhanceLevel);
  return Object.fromEntries(Object.entries(item.stats).map(([k, v]) => [k, v * mult]));
}

// Somma affissi, set, Risvegli e talenti in un unico oggetto
export function collectBonuses(game) {
  const total = Object.fromEntries(BONUS_KEYS.map((k) => [k, 0]));
  const effects = { cleaveBleed: false, whirlwindPull: false, whirlwindCostMult: 1 };

  for (const item of Object.values(game.equipped)) {
    for (const { key, value } of item?.affixes || []) {
      if (AFFIXES[key]) total[key] += value;
    }
  }
  for (const [setId, count] of Object.entries(getSetCounts(game.equipped))) {
    for (const bonus of ITEM_SETS[setId]?.bonuses || []) {
      if (count >= bonus.count) Object.assign(effects, bonus.effects);
    }
  }
  for (const [slot, level] of Object.entries(game.enhance)) {
    const tiers = getAwakeningCount(level);
    if (!tiers) continue;
    for (const [k, v] of Object.entries(AWAKENINGS[slot].bonus)) total[k] += v * tiers;
  }
  for (const [id, rank] of Object.entries(game.talents)) {
    const def = TALENT_NODES[id];
    if (def) total[def.bonus.key] += def.bonus.perRank * rank;
  }

  total.cdr = Math.min(STAT_CAPS.cdr, total.cdr);
  total.lifesteal = Math.min(STAT_CAPS.lifesteal, total.lifesteal);
  return { ...total, ...effects };
}
