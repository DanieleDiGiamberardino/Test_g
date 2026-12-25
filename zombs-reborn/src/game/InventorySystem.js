import {
  INVENTORY_SIZE, RARITIES, RARITY_ORDER, ITEM_LEVEL_SCALING, AFFIXES, PROTECTED_RARITIES, AUTO_SALVAGE_RARITIES,
  NEVER_SALVAGE_RARITIES,
} from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';
import { meetsLevel } from './StashSystem.js';
import { getRelicSalvage } from './RelicSystem.js';

// Le Reliquie non hanno stat: la Potenza cresce col Grado
const RELIC_POWER = 40;

export function getSellValue(item) {
  return Math.round(RARITIES[item.rarity].sell * (1 + ITEM_LEVEL_SCALING * (item.level - 1)));
}

// Il bonus Frammenti vale su smontaggio e premi
export const withFragmentBonus = (game, amount) => Math.round(amount * (1 + (game.hero.stats?.fragmentPct || 0)));
export const getSalvageValue = (game, item) => withFragmentBonus(game, item.slot === 'relic' ? getRelicSalvage(item) : RARITIES[item.rarity].fragments);

export function getItemPower(item) {
  if (item.slot === 'relic') return RELIC_POWER * item.grade;
  const s = item.stats;
  const affixes = (item.affixes || []).reduce((sum, a) => sum + a.value * (AFFIXES[a.key]?.power || 0), 0);
  return Math.round(
    (s.attack || 0) * 6 + (s.defense || 0) * 4 + (s.hp || 0) * 0.5 + (s.mana || 0) * 0.3 + (s.crit || 0) * 500 + (s.speed || 0) + affixes
  );
}

export function isProtected(item) {
  return item.slot === 'relic' || Boolean(item.setId) || PROTECTED_RARITIES.includes(item.rarity);
}

// Mai venduto né smontato in automatico: protetto per rarità/set, o bloccato dal giocatore
const isKept = (item) => isProtected(item) || Boolean(item.locked);

export function shouldAutoSalvage(game, item) {
  if (item.slot === 'relic' || item.setId || item.locked || NEVER_SALVAGE_RARITIES.includes(item.rarity)) return false;
  return Boolean(game.autoSalvage[item.rarity]);
}

export function findOwnedItem(game, uid) {
  return Object.values(game.equipped).find((i) => i?.uid === uid) || game.inventory.find((i) => i.uid === uid) || null;
}

export function isUpgrade(game, item) {
  const current = game.equipped[item.slot];
  return getItemPower(item) > (current ? getItemPower(current) : 0);
}

export function toggleLock(game, uid) {
  const item = findOwnedItem(game, uid);
  if (!item) return;
  item.locked = !item.locked;
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
}

export function getSellableCommons(game) {
  return game.inventory.filter((i) => i.rarity === 'common' && i.slot !== 'relic' && !i.setId && !i.locked);
}

export function sellCommons(game) {
  const items = getSellableCommons(game);
  if (!items.length) return;
  const value = items.reduce((sum, i) => sum + getSellValue(i), 0);
  game.gold += value;
  game.inventory = game.inventory.filter((i) => !items.includes(i));
  addFloatingText(game, game.hero.x, game.hero.y - 46, `Venduti ${items.length} Comuni: +${value}G`, '#facc15');
  game.sound.playSell();
  changed(game);
}

export function toggleAutoSalvage(game, rarity) {
  if (!AUTO_SALVAGE_RARITIES.includes(rarity)) return;
  game.autoSalvage[rarity] = !game.autoSalvage[rarity];
  saveGame(game);
  game.emitHud();
}

export function canAcceptItem(game, item) {
  return game.inventory.length < INVENTORY_SIZE || !isProtected(item) || game.inventory.some((i) => !isKept(i));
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
  const candidates = [item, ...game.inventory].filter((i) => !isKept(i)).sort(weakestFirst);
  const victim = item.rarity === 'common' && !isProtected(item) ? item : candidates[0];
  if (!victim) return false;
  if (victim !== item) game.inventory[game.inventory.indexOf(victim)] = item;
  const value = getSellValue(victim);
  game.gold += value;
  addFloatingText(game, game.hero.x, game.hero.y - 50, `Zaino pieno: venduto +${value}G`, '#facc15');
  return true;
}

function changed(game) {
  // Zaino o equipaggiamento toccati a mano: l'Annulla dell'Auto-Equip e la selezione non valgono più
  game.lastAutoEquipUndo = null;
  game.batch = null;
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function equipItem(game, uid) {
  const idx = game.inventory.findIndex((i) => i.uid === uid);
  if (idx === -1) return;
  const item = game.inventory[idx];
  if (!meetsLevel(game, item)) return;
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

// Vendita e smontaggio: gli oggetti bloccati restano dove sono
function takeItem(game, uid) {
  const idx = game.inventory.findIndex((i) => i.uid === uid && !i.locked);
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
  game.fragments += getSalvageValue(game, item);
  game.sound.playSell();
  changed(game);
}
