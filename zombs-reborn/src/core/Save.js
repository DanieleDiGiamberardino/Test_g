export const SAVE_KEY = 'idle_rpg_save_v1';
const BACKUP_KEYS = ['idle_rpg_bak_1', 'idle_rpg_bak_2'];
const CURRENT_VERSION = 2;

function isValidSaveData(d) {
  return Boolean(d && typeof d === 'object' && d.hero && Number.isFinite(d.hero.level));
}

export class Save {
  static save(payload) {
    const serialized = JSON.stringify({ ...payload, v: CURRENT_VERSION, lastSavedAt: Date.now() });
    try {
      for (let i = BACKUP_KEYS.length - 1; i > 0; i--) {
        const prev = localStorage.getItem(BACKUP_KEYS[i - 1]);
        if (prev) localStorage.setItem(BACKUP_KEYS[i], prev);
      }
      const existing = localStorage.getItem(SAVE_KEY);
      if (existing) localStorage.setItem(BACKUP_KEYS[0], existing);
      localStorage.setItem(SAVE_KEY, serialized);
      return true;
    } catch {
      try {
        for (const k of BACKUP_KEYS) localStorage.removeItem(k);
        localStorage.setItem(SAVE_KEY, serialized);
        return true;
      } catch (retryErr) {
        console.warn('Save error:', retryErr);
        return false;
      }
    }
  }

  static load() {
    for (const key of [SAVE_KEY, ...BACKUP_KEYS]) {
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

  // Scrive una copia solo se la chiave non esiste già
  static preserve(key, data) {
    try {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Spazio esaurito: si prosegue senza copia
    }
  }

  static clear() {
    try {
      for (const k of [SAVE_KEY, ...BACKUP_KEYS]) localStorage.removeItem(k);
    } catch {
      // Ignore storage restrictions
    }
  }
}
