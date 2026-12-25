import {
  AFFIXES, AFFIX_TIERS, SKILL_AFFIX, BASE_ROLL, RARITIES, RARITY_ORDER, SLOT_STATS, ITEM_LEVEL_SCALING, endgameScale,
} from '../data/config.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Chiavi tirabili su un oggetto di quella rarità, escluse quelle già presenti
export function affixPool(rarity, takenKeys = [], dungeon = false) {
  const rank = RARITY_ORDER.indexOf(rarity);
  const skillsTaken = takenKeys.filter((k) => AFFIXES[k]?.skill).length;
  return Object.keys(AFFIXES).filter((key) => {
    const { skill, minRarity, dungeonOnly } = AFFIXES[key];
    if (dungeonOnly && !dungeon) return false;
    if (takenKeys.includes(key)) return false;
    if (minRarity && rank < RARITY_ORDER.indexOf(minRarity)) return false;
    return !skill || skillsTaken < SKILL_AFFIX.maxPerItem;
  });
}

export function rollAffix(key) {
  const { min, max, flat, skill } = AFFIXES[key];
  if (skill) return { key, value: Math.random() < SKILL_AFFIX.maxRollChance ? max : min };
  const value = min + Math.random() * (max - min);
  return { key, value: flat ? Math.round(value) : Math.round(value * 1000) / 1000 };
}

// Gli oggetti da dungeon hanno sempre almeno un affisso esclusivo
export function rollAffixes(count, rarity, dungeon = false) {
  const affixes = [];
  while (affixes.length < count) {
    let pool = affixPool(rarity, affixes.map((a) => a.key), dungeon);
    if (dungeon && !affixes.length) pool = pool.filter((key) => AFFIXES[key].dungeonOnly);
    if (!pool.length) break;
    affixes.push(rollAffix(pool[Math.floor(Math.random() * pool.length)]));
  }
  return affixes;
}

// Posizione del valore nel suo range (0–1): derivata, quindi vale anche per gli oggetti già salvati
export function getAffixQuality({ key, value }) {
  const def = AFFIXES[key];
  if (def.skill) return SKILL_AFFIX.quality[value] ?? 1;
  return clamp01((value - def.min) / (def.max - def.min));
}

export function getQualityTier(quality) {
  // La tolleranza evita che l'aritmetica in virgola mobile abbassi i valori sul confine
  return RARITIES[AFFIX_TIERS.find((t) => quality >= t.min - 1e-9).rarity];
}

export const getAffixTier = (affix) => getQualityTier(getAffixQuality(affix));

function baseQualities(item) {
  const scale = RARITIES[item.rarity].mult * (1 + ITEM_LEVEL_SCALING * (item.level - 1));
  // Le Reliquie non hanno stat base: niente tiri da valutare
  return Object.entries(SLOT_STATS[item.slot] || {}).flatMap(([key, base]) => {
    if (BASE_ROLL.fixedStats.includes(key) || item.stats[key] === undefined) return [];
    const full = base * scale * (key === 'hp' || key === 'attack' ? endgameScale(item.level) : 1);
    const lo = Math.round(full * BASE_ROLL.min);
    const hi = Math.round(full * (BASE_ROLL.min + BASE_ROLL.spread));
    return hi > lo ? [clamp01((item.stats[key] - lo) / (hi - lo))] : [];
  });
}

// Media dei tiri base e degli affissi; null se l'oggetto non ha nulla di casuale
export function getItemQuality(item) {
  const all = [...baseQualities(item), ...(item.affixes || []).map(getAffixQuality)];
  return all.length ? all.reduce((s, q) => s + q, 0) / all.length : null;
}
