// Forgia Mirata: un pezzo del livello dell'eroe nello slot scelto. Rarità e Set hanno un generatore proprio
import { GEAR_SLOTS, ITEM_SETS, GOLD_GROWTH, INVENTORY_SIZE, RARITIES } from '../data/config.js';
import { FORGE } from '../data/camp.js';
import { RNG } from '../core/RNG.js';
import { createItem } from './LootSystem.js';
import { stampClass } from './ClassLoot.js';
import { addItem } from './InventorySystem.js';
import { canUseCamp, stationLevel } from './CampSystem.js';
import { saveGame } from './SaveSystem.js';

export function forgeCost(game, tier) {
  const { gold, fragments } = FORGE.tiers[tier];
  return { gold: Math.round(FORGE.gold * gold * GOLD_GROWTH ** (game.hero.level - 1)), fragments };
}

export const forgeSets = (game, slot) => FORGE.sets
  .filter((s) => game.hero.level >= s.level && ITEM_SETS[s.setId]?.pieces[slot]).map((s) => s.setId);

export function forgeOdds(game, tier, slot) {
  const def = FORGE.tiers[tier];
  const i = stationLevel(game, 'forge') - 1;
  const set = slot && !forgeSets(game, slot).length ? 0 : def.setChance[i];
  return { upgrade: def.upgradeChance[i], set };
}

// Motivo per cui non si può forgiare, o null
export function forgeBlock(game, tier) {
  if (!canUseCamp(game)) return 'La Forgia si usa nell’area sicura.';
  if (game.inventory.length >= INVENTORY_SIZE) return 'Zaino pieno: libera un posto.';
  const cost = forgeCost(game, tier);
  if (game.gold < cost.gold) return 'Oro insufficiente.';
  return game.fragments < cost.fragments ? 'Frammenti insufficienti.' : null;
}

export function forgeItem(game, slot, tier) {
  const def = FORGE.tiers[tier];
  if (!def || !GEAR_SLOTS.some((s) => s.id === slot)) return false;
  const block = forgeBlock(game, tier);
  if (block) {
    game.pushToast('Forgia Mirata', block);
    game.emitHud();
    return false;
  }
  const cost = forgeCost(game, tier);
  const rng = new RNG(game.worldSeed).fork(`forge_${game.nextUid}`);
  const odds = forgeOdds(game, tier, slot);
  const setId = rng.chance(odds.set) ? rng.pick(forgeSets(game, slot)) : null;
  const rarity = rng.chance(odds.upgrade) ? def.upgrade : def.rarity;
  const item = stampClass(game, createItem(game, { slot, rarity, setId, level: game.hero.level }), { own: true });
  if (!addItem(game, item)) return false;
  game.gold -= cost.gold;
  game.fragments -= cost.fragments;
  game.batch = null;
  game.sound.playUpgrade();
  game.pushToast(`Forgiato: ${item.name}`, `${RARITIES[item.rarity].label || item.rarity} Lv. ${item.level}, nello zaino`);
  saveGame(game);
  game.emitHud();
  return item;
}
