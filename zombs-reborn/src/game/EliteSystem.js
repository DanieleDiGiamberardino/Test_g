import { ELITE, ELITE_AFFIXES } from '../data/config.js';

export function pickAffixes([min, max], rand, difficultyId) {
  const count = min + Math.floor(rand() * (max - min + 1));
  const pool = Object.keys(ELITE_AFFIXES).filter((id) => ELITE_AFFIXES[id].from?.includes(difficultyId) ?? true);
  return Array.from({ length: count }, () => pool.splice(Math.floor(rand() * pool.length), 1)[0]);
}

// Def del capobranco a partire da quella già scalata dalla difficoltà
export function makeElite(def, affixes, difficulty) {
  const elite = {
    ...def,
    elite: affixes,
    radius: Math.round(def.radius * ELITE.radiusMult),
    hp: Math.round(def.hp * ELITE.hpMult),
    damage: Math.round(def.damage * ELITE.dmgMult),
    xp: Math.round(def.xp * ELITE.xpMult),
    gold: def.gold.map((g) => g * ELITE.goldMult),
    dropChance: 1,
    dropCount: 1,
    minRarity: ELITE.minRarity,
    rarityMult: Object.fromEntries(Object.entries({ rare: 1, ...ELITE.rarityBonus })
      .map(([id, n]) => [id, n * (def.rarityMult?.[id] || 1)])),
    ...(difficulty.fragments ? { fragments: difficulty.fragments } : {}),
  };
  for (const id of affixes) {
    const a = ELITE_AFFIXES[id];
    if (a.speedMult) elite.speed = Math.max(elite.speed, Math.min(a.speedMax, Math.round(elite.speed * a.speedMult)));
    if (a.hpMult) elite.hp = Math.round(elite.hp * a.hpMult);
    if (a.defenseBase) elite.defense += Math.round(a.defenseBase + a.defensePerLevel * def.level);
    if (a.attackRateMult) elite.attackRate *= a.attackRateMult;
    if (a.healPct) elite.healPct = a.healPct;
    if (a.blast) elite.blast = a.blast;
    if (a.chill) elite.chill = a.chill;
    if (a.mortar) elite.mortar = a.mortar;
  }
  return elite;
}

// Nessun tiro in Normale: la sequenza casuale resta quella di prima
export function rollElite(def, difficulty, rand = Math.random, mult = 1) {
  if (!difficulty.eliteChance || def.isBoss || rand() >= difficulty.eliteChance * mult) return def;
  return makeElite(def, pickAffixes(difficulty.eliteAffixes, rand, difficulty.id), difficulty);
}
