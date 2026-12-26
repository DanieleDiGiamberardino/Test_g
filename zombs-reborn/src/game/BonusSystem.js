import {
  AFFIXES, ITEM_SETS, ENHANCE, AWAKENINGS, STAT_CAPS, PARAGON_NODES, BESTIARY, BESTIARY_MASTERY, getClass,
} from '../data/config.js';
import { talentsOf } from './TalentSystem.js';
import { BLESSING_BY_ID, blessingValue } from '../data/camp.js';

const BONUS_KEYS = [
  'crit', 'critDamage', 'atkSpeed', 'cdr', 'lifesteal', 'bossDamage', 'eliteDamage', 'thorns', 'manaOnKill',
  'hpPct', 'defensePct', 'damageReduction', 'maxManaPct', 'speedPct', 'manaRegen',
  'attackPct', 'goldPct', 'afkGoldPct', 'dropRate', 'dungeonDamage', 'xpPct', 'fragmentPct', 'staggerPct', 'aoePct', 'supportPct',
  ...Object.keys(AFFIXES).filter((k) => AFFIXES[k].skill),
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

export function getStars(entry, kills) {
  return entry.tiers.filter((t) => kills >= t).length;
}

// Somma affissi, set, Risvegli, Stelle e Bestiario in un unico oggetto
export function collectBonuses(game) {
  const total = Object.fromEntries(BONUS_KEYS.map((k) => [k, 0]));
  const effects = { cleaveBleed: false, bleedBonus: 0, whirlwindPull: false, whirlwindCostMult: 1, vortexRadiusMult: 1, vortexDamageMult: 1, chargeDamage: 0, ashMark: false, cryRefund: 0, cryCritDamage: 0, xpOrb: 0, setCdr: 0, hunter: false, skillMark: false, eclipse: false, voidBurst: false };

  // Implicita e Potere valgono solo per la classe dell'oggetto
  const powers = new Set();
  for (const item of Object.values(game.equipped)) {
    for (const { key, value } of item?.affixes || []) {
      if (AFFIXES[key]) total[key] += value;
    }
    if (!item?.classId || item.classId !== game.hero.classId) continue;
    if (item.implicit) total[item.implicit.key] += item.implicit.value;
    if (item.power) powers.add(item.power);
  }
  for (const [setId, count] of Object.entries(getSetCounts(game.equipped))) {
    for (const bonus of ITEM_SETS[setId]?.bonuses || []) {
      if (count < bonus.count) continue;
      Object.assign(effects, bonus.effects);
      for (const [k, v] of Object.entries(bonus.stats || {})) total[k] += v;
    }
  }
  for (const [slot, level] of Object.entries(game.enhance)) {
    const tiers = getAwakeningCount(level);
    if (!tiers) continue;
    for (const [k, v] of Object.entries(AWAKENINGS[slot].bonus)) total[k] += v * tiers;
  }
  for (const n of PARAGON_NODES) total[n.key] += n.perRank * (game.paragon.ranks[n.id] || 0);
  for (const entry of BESTIARY) {
    const stars = getStars(entry, game.bestiary[entry.id] || 0);
    for (const [k, v] of Object.entries(entry.bonus)) total[k] += v * stars;
    if (stars < entry.tiers.length) continue;
    for (const [k, v] of Object.entries(BESTIARY_MASTERY.bonus)) total[k] += v;
  }

  // Benedizione del Campo scelta da questo eroe
  const blessing = BLESSING_BY_ID[game.camp?.blessings[game.saveSlot]];
  if (blessing) for (const key of blessing.stats) total[key] += blessingValue(blessing, game.camp.stations.altar);

  // Talenti statici: nel bucket e sotto gli stessi tetti di tutto il resto
  let healPower = 0;
  for (const t of talentsOf(game, 'stat')) {
    const { kind, key, name, ...stats } = t;
    for (const [k, v] of Object.entries(stats)) {
      if (k === 'bleedBonus') effects.bleedBonus += v;
      else if (k === 'healPower') healPower += v;
      else total[k] += v;
    }
  }

  // Livelli extra dal gear, per id di skill: l'affisso indica lo slot della barra
  const skillBonus = {};
  for (const [key, a] of Object.entries(AFFIXES)) {
    const id = a.skill && game.equippedSkills[a.barSlot];
    if (id) skillBonus[id] = total[key];
  }

  total.cdr = Math.min(STAT_CAPS.cdr, total.cdr);
  total.lifesteal = Math.min(STAT_CAPS.lifesteal, total.lifesteal);
  return { ...total, ...effects, healPower: healPower + total.supportPct, skillBonus, powers: [...powers] };
}
