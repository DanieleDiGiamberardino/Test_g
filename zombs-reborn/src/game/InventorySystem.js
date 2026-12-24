import {
  INVENTORY_SIZE, RARITIES, RARITY_ORDER, ITEM_LEVEL_SCALING, AFFIXES, PROTECTED_RARITIES, AUTO_SALVAGE_RARITIES,
} from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';

export function getSellValue(item) {
  return Math.round(RARITIES[item.rarity].sell * (1 + ITEM_LEVEL_SCALING * (item.level - 1)));
}

export function getItemPower(item) {
  const s = item.stats;
  const affixes = (item.affixes || []).reduce((sum, a) => sum + a.value * (AFFIXES[a.key]?.power || 0), 0);
  return Math.round(
    (s.attack || 0) * 6 + (s.defense || 0) * 4 + (s.hp || 0) * 0.5 + (s.mana || 0) * 0.3 + (s.crit || 0) * 500 + (s.speed || 0) + affixes
  );
}

export function isProtected(item) {
  return Boolean(item.setId) || PROTECTED_RARITIES.includes(item.rarity);
}

export function shouldAutoSalvage(game, item) {
  return !isProtected(item) && Boolean(game.autoSalvage[item.rarity]);
}

export function toggleAutoSalvage(game, rarity) {
  if (!AUTO_SALVAGE_RARITIES.includes(rarity)) return;
  game.autoSalvage[rarity] = !game.autoSalvage[rarity];
  saveGame(game);
  game.emitHud();
}

export function canAcceptItem(game, item) {
  return game.inventory.length < INVENTORY_SIZE || !isProtected(item) || game.inventory.some((i) => !isProtected(i));
}

const weakestFirst = (a, b) =>
  RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || getItemPower(a) - getItemPower(b);

// Inventario pieno: si vende il non protetto più debole (quello nuovo, se Comune).
// Ritorna false se non c'è posto e l'oggetto va lasciato a terra.
export function addItem(game, item) {
  if (game.inventory.length < INVENTORY_SIZE) {
    game.inventory.push(item);
    return true;
  }
  const candidates = [item, ...game.inventory].filter((i) => !isProtected(i)).sort(weakestFirst);
  const victim = item.rarity === 'common' && !item.setId ? item : candidates[0];
  if (!victim) return false;
  if (victim !== item) game.inventory[game.inventory.indexOf(victim)] = item;
  const value = getSellValue(victim);
  game.gold += value;
  addFloatingText(game, game.hero.x, game.hero.y - 50, `Zaino pieno: venduto +${value}G`, '#facc15');
  return true;
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function equipItem(game, uid) {
  const idx = game.inventory.findIndex((i) => i.uid === uid);
  if (idx === -1) return;
  const item = game.inventory[idx];
  const previous = game.equipped[item.slot];
  if (previous) game.inventory[idx] = previous;
  else game.inventory.splice(idx, 1);
  game.equipped[item.slot] = item;
  game.sound.playUpgrade();
  changed(game);
}

export function unequipItem(game, slot) {
  const item = game.equipped[slot];
  if (!item || game.inventory.length >= INVENTORY_SIZE) return;
  game.equipped[slot] = null;
  game.inventory.push(item);
  game.sound.playPlace();
  changed(game);
}

function takeItem(game, uid) {
  const idx = game.inventory.findIndex((i) => i.uid === uid);
  return idx === -1 ? null : game.inventory.splice(idx, 1)[0];
}

export function sellItem(game, uid) {
  const item = takeItem(game, uid);
  if (!item) return;
  game.gold += getSellValue(item);
  game.sound.playSell();
  changed(game);
}

export function salvageItem(game, uid) {
  const item = takeItem(game, uid);
  if (!item) return;
  game.fragments += RARITIES[item.rarity].fragments;
  game.sound.playSell();
  changed(game);
}
