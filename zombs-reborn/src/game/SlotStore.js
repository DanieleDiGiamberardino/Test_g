import { Save, SAVE_KEY, SLOT_COUNT, slotKeys } from '../core/Save.js';
import { getClass, ZONES } from '../data/config.js';
import { cleanName } from './heroName.js';
import { clearSlotData, readAccount } from './AccountStore.js';
import { disownEscrow } from './TeamEscrow.js';
import { sanitizeTransmog } from './Appearance.js';

// Indice degli slot: quale è attivo e il riassunto mostrato sulle card
export const INDEX_KEY = 'idle_rpg_slots';
export const PRE_7A_KEY = 'idle_rpg_save_v1_pre7a';

export const TRASH_KEY = 'idle_rpg_trash_v1';

const validSlot = (slot) => Number.isInteger(slot) && slot >= 1 && slot <= SLOT_COUNT;

export function readIndex() {
  try {
    const index = JSON.parse(localStorage.getItem(INDEX_KEY));
    if (index && validSlot(index.active)) return { active: index.active, heroes: index.heroes || {} };
  } catch {
    // Indice rovinato: si ricostruisce, i salvataggi non dipendono da lui
  }
  return null;
}

function writeIndex(index) {
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  } catch (e) {
    console.warn('Indice slot non salvato:', e);
  }
}

// Primo avvio dopo lo Step 7A: copia intatta del salvataggio unico, che diventa lo Slot 1
export function ensureIndex() {
  const existing = readIndex();
  if (existing) return existing;
  const index = { active: 1, heroes: {} };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return index;
    if (!localStorage.getItem(PRE_7A_KEY)) localStorage.setItem(PRE_7A_KEY, raw);
  } catch {
    return index;
  }
  writeIndex(index);
  return index;
}

export function setActiveSlot(slot) {
  if (!validSlot(slot)) return;
  writeIndex({ ...ensureIndex(), active: slot });
}

export function writeSummary(slot, game) {
  const index = ensureIndex();
  index.heroes[slot] = { cp: game.hero.stats.cp };
  writeIndex(index);
}

export function removeSlot(slot) {
  if (!validSlot(slot)) return;
  const hero = Save.load(slot);
  Save.purge(slot);
  // Dopo aver liberato lo spazio: resta la copia del solo ultimo eroe eliminato
  if (hero) {
    try {
      localStorage.setItem(TRASH_KEY, JSON.stringify({ slot, hero }));
    } catch (e) {
      console.warn('Copia dell\'eroe eliminato non salvata:', e);
    }
  }
  clearSlotData(slot);
  disownEscrow(slot);
  const index = ensureIndex();
  delete index.heroes[slot];
  writeIndex(index);
}

// Ultimo eroe eliminato, o null
export function readTrash() {
  try {
    const { hero } = JSON.parse(localStorage.getItem(TRASH_KEY)) || {};
    if (!Number.isFinite(hero?.hero?.level)) return null;
    const cls = getClass(hero.classId);
    return { hero, name: cleanName(hero.name) || cls.name, className: cls.name, level: hero.hero.level };
  } catch {
    return null;
  }
}

// Rimette l'ultimo eroe eliminato in uno slot vuoto
export function restoreTrash(slot) {
  const trash = readTrash();
  if (!trash || !validSlot(slot) || Save.has(slot)) return false;
  try {
    localStorage.setItem(slotKeys(slot)[0], JSON.stringify(trash.hero));
    localStorage.removeItem(TRASH_KEY);
    return true;
  } catch (e) {
    console.warn('Eroe non ripristinato:', e);
    return false;
  }
}

// Le card leggono il salvataggio vero; dall'indice arriva solo il CP, che andrebbe ricalcolato
export function listSlots() {
  const heroes = readIndex()?.heroes || {};
  const account = readAccount();
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const slot = i + 1;
    const data = Save.load(slot);
    if (!data) return { slot, empty: !Save.has(slot), corrupted: Save.has(slot) };
    const cls = getClass(data.classId);
    return {
      slot,
      classId: cls.id,
      name: cleanName(data.name) || cls.name,
      level: data.hero.level,
      zone: (ZONES[data.currentZone] || ZONES.lightshire).name,
      cp: heroes[slot]?.cp ?? null,
      difficulty: data.difficulty || 'normal',
      // Quel che serve a sapere quali difficoltà sono sbloccate
      profile: { level: data.hero.level, bestiary: data.bestiary || {}, dungeonClears: data.dungeon?.cleared || {}, account },
      equipped: data.equipped || {},
      enhance: data.enhance || {},
      transmog: sanitizeTransmog(data.transmog),
    };
  });
}
