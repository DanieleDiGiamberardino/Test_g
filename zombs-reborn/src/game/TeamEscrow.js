// Registro "in prestito": un oggetto dato alla stanza resta scritto qui finché la consegna non è confermata.
// La stanza vive in memoria: se sparisce, da qui l'oggetto torna a casa
import { INVENTORY_SIZE } from '../data/config.js';
import { saveGame } from './SaveSystem.js';
import { storeInStash } from './StashSystem.js';
import { isValidItem, normalizeItem } from './ItemData.js';

export const ESCROW_KEY = 'idle_rpg_teamstash_v1';
// Un'altra scheda ancora in stanza rinfresca le sue voci: solo quelle ferme da così tanto sono orfane
export const ESCROW_STALE = 10_000;

let serial = 0;
const newId = () => `${Date.now().toString(36)}-${(++serial).toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;

// null = illeggibile: non va sovrascritto
export function readEscrow() {
  try {
    const raw = localStorage.getItem(ESCROW_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data?.entries) ? data.entries.filter((e) => typeof e?.eid === 'string' && isValidItem(e.item)) : null;
  } catch {
    return null;
  }
}

export function writeEscrow(entries) {
  try {
    localStorage.setItem(ESCROW_KEY, JSON.stringify({ entries }));
    return true;
  } catch (e) {
    console.warn('Registro del Baule di Squadra non salvato:', e);
    return false;
  }
}

const full = (game) => game.inventory.length >= INVENTORY_SIZE;
// Le voci di prima dell'uid valgono per lo slot; se l'eroe è stato eliminato `disownEscrow` le ha segnate
const belongs = (game, e) => e.slot === game.saveSlot && (e.uid === undefined || e.uid === game.heroUid);
const holds = (game, eid) => [...game.inventory, ...Object.values(game.equipped)].some((i) => i?.transferId === eid);

// Dallo zaino al registro. Ritorna { eid, item } da mandare al server, o null senza toccare nulla
export function lendItem(game, uid, token, now = Date.now()) {
  const item = game.inventory.find((i) => i.uid === uid);
  const entries = readEscrow();
  if (!item || !entries) return null;
  const { escrowId, transferId, stashId, ...copy } = item;
  const eid = newId();
  // Prima il segno nel salvataggio: un'interruzione non può duplicare
  item.escrowId = eid;
  if (!saveGame(game) || !writeEscrow([...entries, { eid, slot: game.saveSlot, uid: game.heroUid, token, at: now, item: copy }])) {
    delete item.escrowId;
    return null;
  }
  game.inventory.splice(game.inventory.indexOf(item), 1);
  game.batch = null;
  saveGame(game);
  return { eid, item: copy };
}

// Consegna confermata: la voce si cancella
export function settleEscrow(eid) {
  const entries = readEscrow();
  const found = entries?.find((e) => e.eid === eid);
  if (found) writeEscrow(entries.filter((e) => e !== found));
  return found || null;
}

// Eroe eliminato: i suoi prestiti senza uid non passano al prossimo eroe dello slot, finiranno nel Baule
export function disownEscrow(slot) {
  const entries = readEscrow();
  if (!entries?.some((e) => e.slot === slot && e.uid === undefined)) return;
  writeEscrow(entries.map((e) => (e.slot === slot && e.uid === undefined ? { ...e, uid: '' } : e)));
}

// Ritorno: nello zaino dell'eroe che l'aveva, altrimenti nel Baule Personale. false = resta in registro
export function returnEscrow(game, eid, { toBag = true } = {}) {
  const entry = readEscrow()?.find((e) => e.eid === eid);
  if (!entry) return false;
  const item = normalizeItem(entry.item);
  if (!holds(game, eid)) {
    if (toBag && belongs(game, entry) && !full(game)) {
      game.inventory.push({ ...item, uid: game.nextUid++, transferId: eid });
      if (!saveGame(game)) {
        game.inventory.pop();
        return false;
      }
    } else if (!storeInStash(item)) return false;
  }
  settleEscrow(eid);
  return item;
}

export function touchEscrow(token, now = Date.now()) {
  const entries = readEscrow();
  if (!token || !entries?.some((e) => e.token === token)) return;
  writeEscrow(entries.map((e) => (e.token === token ? { ...e, at: now } : e)));
}

// Voci di stanze di cui non faccio più parte. `left` = stanza appena lasciata: subito
export function restoreOrphans(game, { token = null, left = null, now = Date.now(), toBag = true } = {}) {
  const orphans = (readEscrow() || []).filter((e) => e.token === left || (e.token !== token && now - e.at >= ESCROW_STALE));
  return orphans.map((e) => returnEscrow(game, e.eid, { toBag })).filter(Boolean);
}

// Interruzione a metà del prestito: l'oggetto è in due posti, vince il registro
export function reconcileWithEscrow(game) {
  const lent = new Set((readEscrow() || []).map((e) => e.eid));
  game.inventory = game.inventory.filter((i) => !i.escrowId || !lent.has(i.escrowId));
  for (const item of game.inventory) delete item.escrowId;
}

// Un oggetto in arrivo dalla stanza. false = non c'è posto (o non si può salvare): torna indietro
export function receiveTransfer(game, { eid, item }) {
  if (holds(game, eid)) return true;
  if (full(game) || !isValidItem(item)) return false;
  const own = readEscrow()?.some((e) => e.eid === eid);
  // Ciò che arriva da un compagno ha il livello richiesto, come i pezzi passati dal Baule
  const { locked, ...clean } = normalizeItem(item);
  game.inventory.push({ ...clean, locked: false, uid: game.nextUid++, transferId: eid, ...(own ? {} : { fromStash: true }) });
  if (!saveGame(game)) {
    game.inventory.pop();
    return false;
  }
  if (own) settleEscrow(eid);
  return true;
}
