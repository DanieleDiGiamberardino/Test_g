// Esporta e importa i 4 slot, l'indice, il Baule e il registro del Baule di Squadra in un unico testo JSON
import { Save, SLOT_COUNT, slotKeys } from '../core/Save.js';
import { INDEX_KEY, readIndex } from './SlotStore.js';
import { STASH_KEY } from './StashSystem.js';
import { ESCROW_KEY, readEscrow, writeEscrow } from './TeamEscrow.js';
import { isValidItem } from './ItemData.js';
import { saveGame } from './SaveSystem.js';
import { SCHEMA_T3B } from './MigrationTappa3b.js';
import { CAMP_KEY, readAccount, updateAccount, isValidAccount, sanitizeAccount } from './AccountStore.js';
import { sanitizeLoadout } from './LoadoutRules.js';
import { LOADOUT_SIZE, getClass } from '../data/config.js';
import { cleanName } from './heroName.js';
import { sanitizeTalents } from './TalentSystem.js';

export const BACKUP_KEY = 'idle_rpg_import_backup';
export const TRANSFER_FORMAT = 'lightshire-save';
export const TRANSFER_VERSION = 1;

const SLOTS = Array.from({ length: SLOT_COUNT }, (_, i) => i + 1);
const allKeys = () => [...SLOTS.flatMap(slotKeys), INDEX_KEY, STASH_KEY, CAMP_KEY, ESCROW_KEY];
const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

function readStashRaw(warnings) {
  try {
    const raw = localStorage.getItem(STASH_KEY);
    if (!raw) return null;
    const stash = JSON.parse(raw);
    if (Array.isArray(stash?.items)) return { seq: Number(stash.seq) || 0, items: stash.items.filter(isValidItem) };
  } catch {
    // Segnalato sotto
  }
  warnings.push('Il Baule Condiviso è illeggibile: non è stato incluso.');
  return null;
}

function readCamp(warnings) {
  const camp = readAccount();
  if (!camp) warnings.push('Il Campo Base è illeggibile: non è stato incluso.');
  return camp;
}

// { ok, json, warnings } oppure { ok: false, error }
export function exportSave(game = null) {
  // La partita in corso va prima scritta, o il file resterebbe indietro
  if (game?.started && !game.inMenu) saveGame(game);
  try {
    const warnings = [];
    const slots = {};
    for (const slot of SLOTS) {
      slots[slot] = Save.load(slot);
      if (!slots[slot] && Save.has(slot)) warnings.push(`Lo slot ${slot} è illeggibile: non è stato incluso.`);
    }
    const stash = readStashRaw(warnings);
    const json = JSON.stringify({
      format: TRANSFER_FORMAT,
      version: TRANSFER_VERSION,
      exportedAt: new Date().toISOString(),
      index: readIndex() || { active: 1, heroes: {} },
      slots,
      stash,
      camp: readCamp(warnings),
      escrow: readEscrow() || [],
    });
    return { ok: true, json, warnings };
  } catch (e) {
    console.warn('Esportazione fallita:', e);
    return { ok: false, error: 'Il salvataggio del browser non è accessibile.' };
  }
}

const isHeroSave = (d) => isObject(d) && isObject(d.hero) && Number.isFinite(d.hero.level)
  && (d.inventory === undefined || Array.isArray(d.inventory))
  && (d.equipped === undefined || isObject(d.equipped))
  && (!(d.schema >= 10) || isTappa2Save(d))
  && (!(d.schema >= SCHEMA_T3B) || isTappa3bSave(d));

const sameEntries = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.entries(b).every(([k, v]) => a[k] === v);

// Un file Tappa 2 è coerente solo se la sanificazione non avrebbe nulla da togliere.
// I file precedenti si accettano: li converte il caricamento
function isTappa2Save(d) {
  const { talents } = d;
  if (!isObject(talents) || !isObject(talents.ranks) || !isObject(talents.choices)) return false;
  const clean = sanitizeTalents(talents, d.hero.level, d.classId);
  return sameEntries(talents.ranks, clean.ranks) && sameEntries(talents.choices, clean.choices);
}

// Barra di 5 posti con sole skill sbloccate, e 5 interruttori di Auto-Cast
function isTappa3bSave(d) {
  const { equippedSkills, skillAutoCast } = d;
  if (!Array.isArray(equippedSkills) || equippedSkills.length !== LOADOUT_SIZE) return false;
  if (!Array.isArray(skillAutoCast) || skillAutoCast.length !== LOADOUT_SIZE || !skillAutoCast.every((v) => typeof v === 'boolean')) return false;
  return sanitizeLoadout(equippedSkills, d.classId, d.talents).every((id, i) => id === equippedSkills[i]);
}

// Chi c'è in ogni slot, per le conferme
function heroList(slots) {
  return SLOTS.filter((slot) => slots[slot]).map((slot) => {
    const { classId, name, hero } = slots[slot];
    const cls = getClass(classId);
    return { slot, name: cleanName(name) || cls.name, className: cls.name, level: hero.level };
  });
}

export const currentHeroes = () => heroList(Object.fromEntries(SLOTS.map((s) => [s, Save.load(s)])));

const fail = (error) => ({ ok: false, error });

// Controlla tutta la struttura senza scrivere nulla
export function validateImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return fail('Il testo non è un JSON valido (file incompleto o corrotto).');
  }
  if (!isObject(data) || data.format !== TRANSFER_FORMAT) return fail('Non è un salvataggio di Lightshire.');
  if (data.version !== TRANSFER_VERSION) return fail(`Versione del file non supportata (${data.version}).`);
  if (!isObject(data.index) || !SLOTS.includes(data.index.active)) return fail('Manca l’indice degli slot.');
  if (!isObject(data.slots)) return fail('Mancano gli slot eroe.');
  for (const slot of SLOTS) {
    const hero = data.slots[slot];
    if (hero === undefined) return fail(`Manca lo slot ${slot}.`);
    if (hero !== null && !isHeroSave(hero)) return fail(`Lo slot ${slot} è incompleto o corrotto.`);
  }
  const { stash } = data;
  if (stash !== null && stash !== undefined && !(isObject(stash) && Array.isArray(stash.items) && stash.items.every(isValidItem))) {
    return fail('Il Baule Condiviso è corrotto.');
  }
  // Una sezione assente (file vecchi, o illeggibile all'esportazione) lascia com'è quella attuale
  if (data.camp !== undefined && data.camp !== null && !isValidAccount(data.camp)) return fail('Il Campo Base è corrotto.');
  const heroes = heroList(data.slots);
  if (!heroes.length) return fail('Il file non contiene nessun eroe.');
  return { ok: true, data, heroes, stashed: stash?.items.length || 0, stash: Boolean(stash), camp: Boolean(data.camp) };
}

function restore(snapshot) {
  for (const key of Object.keys(snapshot)) localStorage.removeItem(key);
  for (const [key, value] of Object.entries(snapshot)) if (value !== null) localStorage.setItem(key, value);
}

const takeSnapshot = () => Object.fromEntries(allKeys().map((k) => [k, localStorage.getItem(k)]));
const writeBackup = (keys) => localStorage.setItem(BACKUP_KEY, JSON.stringify({ createdAt: new Date().toISOString(), keys }));

// La copia fatta prima dell'ultimo import: { createdAt, heroes, keys }, o null
export function readBackup() {
  try {
    const { createdAt, keys } = JSON.parse(localStorage.getItem(BACKUP_KEY)) || {};
    if (!isObject(keys)) return null;
    const own = Object.fromEntries(allKeys().map((k) => [k, typeof keys[k] === 'string' ? keys[k] : null]));
    const slots = Object.fromEntries(SLOTS.map((s) => {
      const raw = own[slotKeys(s)[0]];
      const hero = raw && JSON.parse(raw);
      return [s, isObject(hero?.hero) ? hero : null];
    }));
    return { createdAt, heroes: heroList(slots), keys: own };
  } catch {
    return null;
  }
}

// Scambia la copia con i dati attuali: ripetendolo si torna indietro. Poi la pagina va ricaricata
export function restoreBackup() {
  const backup = readBackup();
  if (!backup) return fail('Non c’è nessuna copia da ripristinare.');
  let snapshot;
  try {
    snapshot = takeSnapshot();
    writeBackup(snapshot);
    restore(backup.keys);
    return { ok: true };
  } catch {
    try {
      if (snapshot) restore(snapshot);
      writeBackup(backup.keys);
    } catch (e) {
      console.warn('Ripristino interrotto:', e);
    }
    return fail('Spazio di archiviazione insufficiente: i dati attuali sono rimasti.');
  }
}

// Chi chiama deve poi fermare la partita in memoria e ricaricare la pagina
export function importSave(text) {
  const checked = validateImport(text);
  if (!checked.ok) return checked;
  const { slots, index, stash, camp, escrow } = checked.data;

  let snapshot;
  try {
    snapshot = takeSnapshot();
    writeBackup(snapshot);
  } catch {
    return fail('Non è stato possibile creare la copia di sicurezza: nulla è stato modificato.');
  }

  try {
    // Via anche i backup rotanti: un vecchio eroe non deve riaffiorare in uno slot vuoto
    const kept = [!stash && STASH_KEY, !camp && CAMP_KEY];
    for (const key of allKeys()) if (!kept.includes(key)) localStorage.removeItem(key);
    for (const slot of SLOTS) {
      if (!slots[slot]) continue;
      // I buff sono solo di sessione
      const { buffs, buffIcds, ...hero } = slots[slot];
      localStorage.setItem(slotKeys(slot)[0], JSON.stringify(hero));
    }
    localStorage.setItem(INDEX_KEY, JSON.stringify({ active: index.active, heroes: isObject(index.heroes) ? index.heroes : {} }));
    if (stash) localStorage.setItem(STASH_KEY, JSON.stringify(stash));
    if (camp) localStorage.setItem(CAMP_KEY, JSON.stringify(sanitizeAccount(camp)));
    // Eroi arrivati senza il loro account: al riavvio si registrano di nuovo le cavalcature che avevano
    else updateAccount((a) => { delete a.mounts.seeded; });
    // Campo facoltativo: oggetti che erano in prestito a una stanza
    if (Array.isArray(escrow) && escrow.length && !writeEscrow(escrow.filter((e) => isValidItem(e?.item)))) throw new Error('registro');
  } catch {
    try {
      restore(snapshot);
    } catch (e) {
      console.warn('Ripristino fallito, la copia resta in', BACKUP_KEY, e);
    }
    return fail('Spazio di archiviazione insufficiente: dati precedenti ripristinati.');
  }
  return checked;
}
