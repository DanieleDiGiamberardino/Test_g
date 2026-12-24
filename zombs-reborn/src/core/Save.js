export const SAVE_KEY = 'idle_rpg_save_v1';
export const SLOT_COUNT = 4;
const CURRENT_VERSION = 2;

// Lo slot 1 resta sulle chiavi storiche: il salvataggio di prima non si sposta
export function slotKeys(slot) {
  if (slot === 1) return [SAVE_KEY, 'idle_rpg_bak_1', 'idle_rpg_bak_2'];
  const main = `${SAVE_KEY}_s${slot}`;
  return [main, `${main}_bak1`, `${main}_bak2`];
}

function isValidSaveData(d) {
  return Boolean(d && typeof d === 'object' && d.hero && Number.isFinite(d.hero.level));
}

export class Save {
  // Slot su cui scrive la partita in corso
  static slot = 1;

  static save(payload) {
    const [mainKey, ...backups] = slotKeys(Save.slot);
    const serialized = JSON.stringify({ ...payload, v: CURRENT_VERSION, lastSavedAt: Date.now() });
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

  static clear(slot = Save.slot) {
    try {
      for (const k of slotKeys(slot)) localStorage.removeItem(k);
    } catch {
      // Ignore storage restrictions
    }
  }
}
