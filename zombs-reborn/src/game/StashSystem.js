import { STASH_SIZE, STASH_LEVEL_MARGIN, INVENTORY_SIZE, ITEM_SLOTS } from '../data/config.js';
import { isInVillage } from './WorldSystem.js';
import { saveGame } from './SaveSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { isValidItem, normalizeItem } from './ItemData.js';

export const STASH_KEY = 'idle_rpg_stash_v1';

// Si rilegge a ogni operazione. null = illeggibile: non va sovrascritto
export function readStash() {
  try {
    const raw = localStorage.getItem(STASH_KEY);
    if (!raw) return { seq: 0, items: [] };
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.items)) return null;
    return { seq: Number(data.seq) || 0, items: data.items.filter(isValidItem).map(normalizeItem) };
  } catch {
    return null;
  }
}

function writeStash(stash) {
  try {
    localStorage.setItem(STASH_KEY, JSON.stringify(stash));
    return true;
  } catch (e) {
    console.warn('Baule non salvato:', e);
    return false;
  }
}

// Deposito diretto, senza passare dallo zaino (ritorno dal Baule di Squadra)
export function storeInStash(item) {
  const stash = readStash();
  if (!stash || stash.items.length >= STASH_SIZE) return false;
  stash.seq += 1;
  stash.items.push({ ...item, stashId: `${Date.now().toString(36)}-${stash.seq.toString(36)}` });
  return writeStash(stash);
}

// Solo in area sicura, fuori dai dungeon
export const canOpenStash = (game) => !game.inMenu && !game.dungeon && !game.hero.dead
  && isInVillage(game, game.hero.x, game.hero.y);

// Vale per i pezzi passati dal Baule: il bottino proprio si indossa sempre
export const requiredLevel = (item) => (item.fromStash ? Math.max(1, item.level - STASH_LEVEL_MARGIN) : 1);
export const meetsLevel = (game, item) => game.hero.level >= requiredLevel(item);

// Un trasferimento interrotto a metà lascia l'oggetto in due posti: vince il Baule
export function reconcileWithStash(game) {
  const stored = new Set((readStash()?.items || []).map((i) => i.stashId));
  const kept = (item) => !item?.stashId || !stored.has(item.stashId);
  game.inventory = game.inventory.filter(kept);
  for (const { id } of ITEM_SLOTS) if (!kept(game.equipped[id])) game.equipped[id] = null;
}

function refuse(game, message) {
  game.pushToast('Baule Condiviso', message);
  game.emitHud();
  return false;
}

function done(game) {
  game.batch = null;
  refreshHeroStats(game);
  game.sound.playPlace();
  game.emitHud();
  return true;
}

export function depositItem(game, uid) {
  if (!canOpenStash(game)) return refuse(game, 'Il Baule si apre solo nell’area sicura.');
  const index = game.inventory.findIndex((i) => i.uid === uid);
  if (index < 0) return false;
  const stash = readStash();
  if (!stash) return refuse(game, 'Il Baule è illeggibile: non viene modificato.');
  if (stash.items.length >= STASH_SIZE) return refuse(game, `Baule pieno (${STASH_SIZE}/${STASH_SIZE}).`);

  const item = game.inventory[index];
  stash.seq += 1;
  // L'identificativo va prima nel salvataggio dell'eroe: un'interruzione non può duplicare
  item.stashId = `${Date.now().toString(36)}-${stash.seq.toString(36)}`;
  if (!saveGame(game)) return refuse(game, 'Salvataggio non riuscito: oggetto rimasto nello zaino.');
  stash.items.push({ ...item });
  if (!writeStash(stash)) return refuse(game, 'Spazio esaurito: oggetto rimasto nello zaino.');
  game.inventory.splice(index, 1);
  saveGame(game);
  return done(game);
}

export function withdrawItem(game, stashId) {
  if (!canOpenStash(game)) return refuse(game, 'Il Baule si apre solo nell’area sicura.');
  const stash = readStash();
  const stored = stash?.items.find((i) => i.stashId === stashId);
  if (!stored) return false;
  if (game.inventory.length >= INVENTORY_SIZE) return refuse(game, `Zaino pieno (${INVENTORY_SIZE}/${INVENTORY_SIZE}).`);

  // Ogni eroe numera i suoi oggetti: al ritiro serve un uid nuovo
  game.inventory.push({ ...stored, uid: game.nextUid++, fromStash: true });
  if (!saveGame(game)) {
    game.inventory.pop();
    return refuse(game, 'Salvataggio non riuscito: oggetto rimasto nel Baule.');
  }
  stash.items = stash.items.filter((i) => i !== stored);
  if (!writeStash(stash)) {
    game.inventory.pop();
    saveGame(game);
    return refuse(game, 'Spazio esaurito: oggetto rimasto nel Baule.');
  }
  return done(game);
}
