export const SAVE_KEY = 'idle_rpg_save_v1';
export const SLOT_COUNT = 4;
const CURRENT_VERSION = 2;

// Lo slot 1 resta sulle chiavi storiche: il salvataggio di prima non si sposta
export function slotKeys(slot) {
  if (slot === 1) return [SAVE_KEY, 'idle_rpg_bak_1', 'idle_rpg_bak_2'];
  const main = `${SAVE_KEY}_s${slot}`;
  return [main, `${main}_bak1`, `${main}_bak2`];
}

// Copie fatte una volta sola dalle migrazioni, accanto alla chiave principale dello slot
const PRE_SUFFIXES = ['pre2a', 'pre2b', 'pre3', 'pre3b', 'pre4', 'pre6', 'pre7a', 'pre7b', 'pre9', 'pre_t2', 'pre_t3b', 'pre_t4'];
export const preKeys = (slot) => PRE_SUFFIXES.map((s) => `${slotKeys(slot)[0]}_${s}`);

export const STALE = 'l\'eroe è stato modificato o eliminato in un\'altra scheda';

function isValidSaveData(d) {
  return Boolean(d && typeof d === 'object' && d.hero && Number.isFinite(d.hero.level));
}

// I salvataggi senza classe precedono lo Step 7A: sono Guerrieri
const classOf = (d) => d.classId || 'warrior';

export class Save {
  // Solo un valore di ripiego: chi gioca passa sempre il proprio slot
  static slot = 1;

  // Perché in quello slot non si può scrivere questo eroe, o null. Per cambiare eroe lo slot va prima svuotato.
  // `expected` è il `lastSavedAt` che la partita ha letto o scritto per ultimo: se su disco ce n'è un altro,
  // o lo slot è vuoto, un'altra scheda è passata di qui (null = eroe mai salvato)
  static refusal(payload, slot, expected = null) {
    if (!Save.has(slot)) return expected === null ? null : STALE;
    const current = Save.load(slot);
    if (!current) return 'il salvataggio presente è illeggibile';
    if (classOf(current) !== classOf(payload)) return `c'è un eroe di classe ${classOf(current)}`;
    if (current.uid && current.uid !== payload.uid) return 'c\'è un altro eroe';
    if (expected !== null && (current.lastSavedAt || 0) !== expected) return STALE;
    return null;
  }

  static save(payload, slot = Save.slot, { expected = null, at = Date.now() } = {}) {
    const refused = Save.refusal(payload, slot, expected);
    if (refused) {
      console.error(`Salvataggio bloccato sullo slot ${slot}: ${refused}`);
      return false;
    }
    const [mainKey, ...backups] = slotKeys(slot);
    const serialized = JSON.stringify({ ...payload, v: CURRENT_VERSION, lastSavedAt: at });
    try {
      for (let i = backups.length - 1; i > 0; i--) {
        const prev = localStorage.getItem(backups[i - 1]);
        if (prev) localStorage.setItem(backups[i], prev);
      }
      const existing = localStorage.getItem(mainKey);
      if (existing) localStorage.setItem(backups[0], existing);
      localStorage.setItem(mainKey, serialized);
      return true;
    } catch {
      try {
        for (const k of backups) localStorage.removeItem(k);
        localStorage.setItem(mainKey, serialized);
        return true;
      } catch (retryErr) {
        console.warn('Save error:', retryErr);
        return false;
      }
    }
  }

  static load(slot = Save.slot) {
    for (const key of slotKeys(slot)) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (isValidSaveData(parsed)) return parsed;
      } catch (e) {
        console.warn(`Corrupted save in ${key}, trying backup...`, e);
      }
    }
    return null;
  }

  // C'è qualcosa nello slot, leggibile o no
  static has(slot) {
    return slotKeys(slot).some((k) => localStorage.getItem(k) !== null);
  }

  // Scrive una copia solo se la chiave non esiste già
  static preserve(key, data) {
    try {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Spazio esaurito: si prosegue senza copia
    }
  }

  // Eroe eliminato: via anche le copie delle migrazioni
  static purge(slot) {
    Save.clear(slot, [...slotKeys(slot), ...preKeys(slot)]);
  }

  static clear(slot = Save.slot, keys = slotKeys(slot)) {
    try {
      for (const k of keys) localStorage.removeItem(k);
    } catch {
      // Ignore storage restrictions
    }
  }
}
