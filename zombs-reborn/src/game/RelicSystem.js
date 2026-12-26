import { RELICS, RELIC_RARITIES, RELIC_GRADES, RELIC_DROP } from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { dropItem } from './LootSystem.js';
import { findOwnedItem, withFragmentBonus } from './InventorySystem.js';
import { addFloatingText } from './Effects.js';

export const createRelic = (game, relicId, grade = 1) => ({
  uid: game.nextUid++,
  slot: 'relic',
  relicId,
  grade,
  rarity: RELICS[relicId].rarity,
  level: 1,
  name: RELICS[relicId].name,
  stats: {},
  affixes: [],
  locked: false,
});

const NO_EFFECTS = {
  heroDmgBonus: 0, heroAtkSpeedMult: 1, relicHpPct: 0, goldDrop: 0, dropRate: 0,
  hpMult: 1, vampHealPct: 0, teslaChain: 0, explodeOnKillPct: 0,
};

export const relicEffects = (item) => RELICS[item.relicId].effects(RELIC_GRADES.mult[item.grade - 1]);
export const relicDescription = (item) => RELICS[item.relicId].desc(relicEffects(item));

// Effetti della sola Reliquia equipaggiata
export function getRelicEffects(game) {
  const item = game.equipped.relic;
  return item ? { ...NO_EFFECTS, ...relicEffects(item) } : NO_EFFECTS;
}

// Quelle già in mano a questo eroe: zaino, slot e terra
function ownedRelicIds(game) {
  const items = [...game.inventory, game.equipped.relic, ...game.drops.map((d) => d.item)];
  return new Set(items.filter((i) => i?.slot === 'relic').map((i) => i.relicId));
}

// Smart drop: prima quelle che mancano. null = l'eroe le ha tutte
export function pickNewRelic(game, rng) {
  const owned = ownedRelicIds(game);
  const pool = Object.values(RELICS).filter((r) => !owned.has(r.id));
  return rng.weightedPick(pool, (r) => RELIC_RARITIES[r.rarity].weight)?.id || null;
}

// Generatore proprio: i tiri delle Reliquie non spostano il resto della partita
export function relicRng(game) {
  game.relicRolls += 1;
  return new RNG(game.worldSeed).fork(`relic_${game.relicRolls}`);
}

// `source`: 'boss' | 'elite' | 'dungeon' | 'hunter'. Ritorna la Reliquia da consegnare, o null
export function rollRelicDrop(game, source, chance = RELIC_DROP.chance[source]) {
  const rng = relicRng(game);
  const first = source === 'boss' && !game.relicSeen;
  if (!first && !rng.chance(chance)) return null;
  const id = pickNewRelic(game, rng);
  if (!id) {
    const fragments = withFragmentBonus(game, RELIC_DROP.duplicateFragments);
    game.fragments += fragments;
    addFloatingText(game, game.hero.x, game.hero.y - 52, `Reliquia doppia: +${fragments}◆`, '#c084fc', 1.8);
    return null;
  }
  game.relicSeen = true;
  const item = createRelic(game, id);
  game.pushToast('Nuova Reliquia', `${item.name}: ${relicDescription(item)}`);
  return item;
}

export function dropRelic(game, mob) {
  const item = rollRelicDrop(game, mob.def.hunter ? 'hunter' : mob.def.isBoss ? 'boss' : 'elite', mob.def.relicChance);
  if (item) dropItem(game, mob, item, { spread: 0 });
}

export const getRelicUpgradeCost = (item) => (item.grade < RELIC_GRADES.max ? RELIC_GRADES.cost[item.grade - 1] : null);

export const getRelicSalvage = (item) => RELIC_DROP.salvage[item.rarity]
  + Math.floor(RELIC_GRADES.cost.slice(0, item.grade - 1).reduce((s, c) => s + c, 0) / 2);

export function canUpgradeRelic(game, item) {
  const cost = item?.slot === 'relic' ? getRelicUpgradeCost(item) : null;
  return cost !== null && game.fragments >= cost;
}

export function upgradeRelic(game, uid) {
  const item = findOwnedItem(game, uid);
  if (!canUpgradeRelic(game, item)) return false;
  game.fragments -= getRelicUpgradeCost(item);
  item.grade += 1;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  saveGame(game);
  game.emitHud();
  return true;
}
