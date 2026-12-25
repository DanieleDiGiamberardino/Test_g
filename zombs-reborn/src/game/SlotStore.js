import { Save, SAVE_KEY, SLOT_COUNT } from '../core/Save.js';
import { getClass, ZONES } from '../data/config.js';
import { cleanName } from './heroName.js';
import { clearBlessing, readAccount } from './AccountStore.js';

// Indice degli slot: quale è attivo e il riassunto mostrato sulle card
export const INDEX_KEY = 'idle_rpg_slots';
export const PRE_7A_KEY = 'idle_rpg_save_v1_pre7a';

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
  Save.clear(slot);
  clearBlessing(slot);
  const index = ensureIndex();
  delete index.heroes[slot];
  writeIndex(index);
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
    };
  });
}
