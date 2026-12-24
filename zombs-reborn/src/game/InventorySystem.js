import { INVENTORY_SIZE, RARITIES, RARITY_ORDER, ITEM_LEVEL_SCALING } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';

export function getSellValue(item) {
  return Math.round(RARITIES[item.rarity].sell * (1 + ITEM_LEVEL_SCALING * (item.level - 1)));
}

export function getItemPower(item) {
  const s = item.stats;
  return Math.round(
    (s.attack || 0) * 6 + (s.defense || 0) * 4 + (s.hp || 0) * 0.5 + (s.mana || 0) * 0.3 + (s.crit || 0) * 500 + (s.speed || 0)
  );
}

// Inventario pieno: si vende il Comune meno forte (quello nuovo, se Comune)
export function addItem(game, item) {
  if (game.inventory.length < INVENTORY_SIZE) {
    game.inventory.push(item);
    return true;
  }
  let victim = item;
  if (RARITY_ORDER.indexOf(item.rarity) > 0) {
    const commons = game.inventory.filter((i) => i.rarity === 'common').sort((a, b) => getItemPower(a) - getItemPower(b));
    if (commons.length > 0) victim = commons[0];
  }
  if (victim !== item) game.inventory[game.inventory.indexOf(victim)] = item;
  const value = getSellValue(victim);
  game.gold += value;
  addFloatingText(game, game.hero.x, game.hero.y - 50, `Zaino pieno: venduto +${value}G`, '#facc15');
  return victim !== item;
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
