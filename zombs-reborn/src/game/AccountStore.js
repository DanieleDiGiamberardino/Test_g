// Campo Base condiviso tra gli slot eroe: Sigilli, stazioni, benedizioni e difficoltà sbloccate.
// Come il Baule si rilegge a ogni operazione; un contenuto illeggibile non viene mai sovrascritto

import { LOOK_SLOTS, isLook } from '../data/gearLooks.js';

export const CAMP_KEY = 'idle_rpg_camp_v1';
export const STATION_IDS = ['fire', 'forge', 'board', 'altar'];
export const STATION_MAX = 5;

export const emptyAccount = () => ({
  sigils: 0, stations: Object.fromEntries(STATION_IDS.map((id) => [id, 1])), blessings: {}, unlocked: [],
  // `seeded` (facoltativo): cavalcature delle vecchie regole già registrate, vedi MountSystem
  mounts: { owned: [], selected: {} },
  // Ritorno dei Draghi in ms reali: vale per tutti gli eroi, come i loro Sigilli
  dragons: {},
  // Prossimo premio degli Eventi di Zona, per regione, in ms reali
  events: {},
  // Aspetti ottenuti, condivisi tra gli eroi
  wardrobe: { weapon: [], helm: [], armor: [] },
});

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const count = (v) => Number.isInteger(v) && v >= 0;

// Struttura valida: usata dall'import, che rifiuta un file manomesso
export const isValidAccount = (d) => isObject(d) && count(d.sigils) && isObject(d.stations) && isObject(d.blessings)
  && Array.isArray(d.unlocked) && d.unlocked.every((id) => typeof id === 'string')
  && (d.mounts === undefined || (isObject(d.mounts) && Array.isArray(d.mounts.owned) && d.mounts.owned.every((id) => typeof id === 'string')))
  && (d.events === undefined || isObject(d.events))
  && (d.wardrobe === undefined || (isObject(d.wardrobe) && LOOK_SLOTS.every((slot) => d.wardrobe[slot] === undefined || Array.isArray(d.wardrobe[slot]))))
  && STATION_IDS.every((id) => d.stations[id] === undefined || (Number.isInteger(d.stations[id]) && d.stations[id] >= 1 && d.stations[id] <= STATION_MAX));

export function sanitizeAccount(d) {
  const account = emptyAccount();
  if (!isObject(d)) return account;
  if (Number.isFinite(d.sigils)) account.sigils = Math.max(0, Math.floor(d.sigils));
  for (const id of STATION_IDS) {
    const level = Math.floor(d.stations?.[id]);
    if (level >= 1) account.stations[id] = Math.min(STATION_MAX, level);
  }
  for (const [slot, id] of Object.entries(d.blessings || {})) if (typeof id === 'string') account.blessings[slot] = id;
  if (Array.isArray(d.unlocked)) account.unlocked = [...new Set(d.unlocked.filter((id) => typeof id === 'string'))];
  if (Array.isArray(d.mounts?.owned)) account.mounts.owned = [...new Set(d.mounts.owned.filter((id) => typeof id === 'string'))];
  if (d.mounts?.seeded === true) account.mounts.seeded = true;
  for (const [slot, id] of Object.entries(d.mounts?.selected || {})) if (typeof id === 'string') account.mounts.selected[slot] = id;
  for (const [id, at] of Object.entries(isObject(d.dragons) ? d.dragons : {})) if (Number.isFinite(at) && at > 0) account.dragons[id] = at;
  for (const [id, at] of Object.entries(isObject(d.events) ? d.events : {})) if (Number.isFinite(at) && at > 0) account.events[id] = at;
  for (const slot of LOOK_SLOTS) {
    const ids = d.wardrobe?.[slot];
    if (Array.isArray(ids)) account.wardrobe[slot] = [...new Set(ids.filter((id) => isLook(slot, id)))];
  }
  return account;
}

// null = illeggibile
export function readAccount() {
  try {
    const raw = localStorage.getItem(CAMP_KEY);
    if (!raw) return emptyAccount();
    const data = JSON.parse(raw);
    return isObject(data) ? sanitizeAccount(data) : null;
  } catch {
    return null;
  }
}

// `change(account)` modifica la copia appena letta. Ritorna l'account scritto, o null
export function updateAccount(change) {
  const account = readAccount();
  if (!account || change(account) === false) return null;
  try {
    localStorage.setItem(CAMP_KEY, JSON.stringify(account));
    return account;
  } catch (e) {
    console.warn('Campo Base non salvato:', e);
    return null;
  }
}

// Copia in memoria usata da stat e disegno
export function loadAccount(game) {
  game.camp = readAccount() || emptyAccount();
}

// Ciò che il Campo Base tiene per uno slot (benedizione, destriero scelto): va via con l'eroe
export function clearSlotData(slot) {
  updateAccount((a) => {
    if (!a.blessings[slot] && !a.mounts.selected[slot]) return false;
    delete a.blessings[slot];
    delete a.mounts.selected[slot];
    return true;
  });
}
