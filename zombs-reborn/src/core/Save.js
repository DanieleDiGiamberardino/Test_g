import { RNG } from './RNG.js';

export const SAVE_KEY = 'zombs_reborn_save_v1';
export const BEST_KEY = 'zombs_reborn_best_wave';
const BACKUP_KEYS = ['zombs_reborn_bak_1', 'zombs_reborn_bak_2', 'zombs_reborn_bak_3'];
const CURRENT_VERSION = 4;

function computeChecksum(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export class Save {
  static migrate(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const d = { ...raw };
    const v = Number(d.v || 1);

    // v1 -> v2: player gear & potions
    if (v < 2) {
      d.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0, ...(d.gear || {}) };
      d.activeWeapon = d.activeWeapon || 'pickaxe';
      d.potions = d.potions || 0;
    }
    // v2 -> v3: hero XP & levels
    if (v < 3) {
      d.heroLevel = Math.max(1, d.heroLevel || 1);
      d.heroXp = Math.max(0, d.heroXp || 0);
    }
    // v3 -> v4: world seed & timestamp
    if (v < 4) {
      d.worldSeed = d.worldSeed || RNG.createSeed();
      d.savedAt = d.savedAt || Date.now();
    }

    d.v = CURRENT_VERSION;
    return d;
  }

  static save(payload) {
    try {
      // Rotate backups before overwriting main slot
      for (let i = BACKUP_KEYS.length - 1; i > 0; i--) {
        const prev = localStorage.getItem(BACKUP_KEYS[i - 1]);
        if (prev) localStorage.setItem(BACKUP_KEYS[i], prev);
      }
      const existing = localStorage.getItem(SAVE_KEY);
      if (existing) localStorage.setItem(BACKUP_KEYS[0], existing);

      const wrapped = { ...payload, v: CURRENT_VERSION, savedAt: Date.now() };
      localStorage.setItem(SAVE_KEY, JSON.stringify(wrapped));
      return true;
    } catch (e) {
      console.warn('Save error:', e);
      return false;
    }
  }

  static load() {
    const slots = [SAVE_KEY, ...BACKUP_KEYS];
    for (const key of slots) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.buildings) || parsed.buildings.length === 0) continue;
        return Save.migrate(parsed);
      } catch (e) {
        console.warn(`Corrupted save in ${key}, trying backup...`, e);
      }
    }
    return null;
  }

  static hasSave() {
    return Boolean(localStorage.getItem(SAVE_KEY));
  }

  static clear() {
    localStorage.removeItem(SAVE_KEY);
    for (const k of BACKUP_KEYS) localStorage.removeItem(k);
  }

  static getBestWave() {
    return Math.max(1, Number(localStorage.getItem(BEST_KEY) || 1));
  }

  static setBestWave(wave) {
    const next = Math.max(Save.getBestWave(), Math.floor(wave));
    localStorage.setItem(BEST_KEY, String(next));
    return next;
  }

  static exportCode() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const checksum = computeChecksum(raw);
    const b64 = btoa(unescape(encodeURIComponent(raw)));
    return `ZR4.${checksum}.${b64}`;
  }

  static importCode(code) {
    try {
      const parts = String(code || '').trim().split('.');
      if (parts.length !== 3 || parts[0] !== 'ZR4') return false;
      const raw = decodeURIComponent(escape(atob(parts[2])));
      if (computeChecksum(raw) !== parts[1]) return false;
      const migrated = Save.migrate(JSON.parse(raw));
      if (!migrated || !Array.isArray(migrated.buildings)) return false;
      return Save.save(migrated);
    } catch {
      return false;
    }
  }
}