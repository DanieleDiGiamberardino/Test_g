import { RNG } from './RNG.js';

export const SAVE_KEY = 'zombs_reborn_save_v1';
export const BEST_KEY = 'zombs_reborn_best_wave';
export const META_KEY = 'zombs_reborn_meta_v1';
const BACKUP_KEYS = ['zombs_reborn_bak_1', 'zombs_reborn_bak_2'];
const CURRENT_VERSION = 6;

function createDefaultLootState() {
  return {
    equipped: { weapon: null, helmet: null, armor: null, core: null },
    drillLevel: 1,
    drillXp: 0,
    digCharges: 5,
    nextItemId: 1,
  };
}

function createDefaultRunMeta() {
  return {
    archetypeId: 'survivor',
    activeItem: null,
    activeCharges: 0,
    curses: [],
    worldEvents: [],
    rerollsLeft: 0,
  };
}

function createDefaultMetaProfile() {
  return {
    v: 1,
    runsPlayed: 0,
    runsWon: 0,
    totalKills: 0,
    bestWave: 1,
    unlockedArchetypes: ['survivor'],
    unlockedRelics: [],
    discoveredRelics: [],
    completedSeeds: [],
  };
}

function computeChecksum(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function isValidSaveData(d) {
  return Boolean(
    d &&
      typeof d === 'object' &&
      Array.isArray(d.buildings) &&
      (d.buildings.length > 0 || (d.dayNumber || 1) > 1)
  );
}

export class Save {
  static migrate(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const d = { ...raw };
    const v = Number(d.v || 1);

    if (v < 2) {
      d.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0, ...(d.gear || {}) };
      d.activeWeapon = d.activeWeapon || 'pickaxe';
      d.potions = d.potions || 0;
    }
    if (v < 3) {
      d.heroLevel = Math.max(1, d.heroLevel || 1);
      d.heroXp = Math.max(0, d.heroXp || 0);
    }
    if (v < 4) {
      d.worldSeed = d.worldSeed || RNG.createSeed();
      d.savedAt = d.savedAt || Date.now();
    }
    if (v < 5) {
      const def = createDefaultLootState();
      d.loot = d.loot && typeof d.loot === 'object'
        ? {
            ...def,
            ...d.loot,
            equipped: { ...def.equipped, ...(d.loot.equipped || {}) },
          }
        : def;
    }
    if (v < 6) {
      const defRun = createDefaultRunMeta();
      d.run = d.run && typeof d.run === 'object' ? { ...defRun, ...d.run } : defRun;
    }

    d.v = CURRENT_VERSION;
    return d;
  }

  static save(payload) {
    const serialized = JSON.stringify({ ...payload, v: CURRENT_VERSION, savedAt: Date.now() });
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
        if (!isValidSaveData(parsed)) continue;
        return Save.migrate(parsed);
      } catch (e) {
        console.warn(`Corrupted save in ${key}, trying backup...`, e);
      }
    }
    return null;
  }

  static hasSave() {
    try {
      return [SAVE_KEY, ...BACKUP_KEYS].some((k) => Boolean(localStorage.getItem(k)));
    } catch {
      return false;
    }
  }

  static clear() {
    try {
      localStorage.removeItem(SAVE_KEY);
      for (const k of BACKUP_KEYS) localStorage.removeItem(k);
    } catch {
      // Ignore storage restrictions
    }
  }

  static getBestWave() {
    try {
      const legacy = Math.max(1, Number(localStorage.getItem(BEST_KEY) || 1));
      const metaBest = MetaSave.load().bestWave || 1;
      return Math.max(legacy, metaBest);
    } catch {
      return 1;
    }
  }

  static setBestWave(wave) {
    const next = Math.max(Save.getBestWave(), Math.floor(wave));
    try {
      localStorage.setItem(BEST_KEY, String(next));
      MetaSave.update((m) => {
        m.bestWave = Math.max(m.bestWave || 1, next);
      });
    } catch {
      // Ignore storage restrictions
    }
    return next;
  }

  static exportCode() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return `ZR6.${computeChecksum(raw)}.${utf8ToBase64(raw)}`;
    } catch {
      return null;
    }
  }

  static importCode(code) {
    try {
      const parts = String(code || '').trim().split('.');
      if (parts.length !== 3 || !['ZR4', 'ZR5', 'ZR6'].includes(parts[0])) return false;
      const raw = base64ToUtf8(parts[2]);
      if (computeChecksum(raw) !== parts[1]) return false;
      const migrated = Save.migrate(JSON.parse(raw));
      if (!isValidSaveData(migrated)) return false;
      return Save.save(migrated);
    } catch {
      return false;
    }
  }
}

export class MetaSave {
  static load() {
    const def = createDefaultMetaProfile();
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        unlockedArchetypes: Array.isArray(parsed.unlockedArchetypes)
          ? [...new Set(['survivor', ...parsed.unlockedArchetypes])]
          : def.unlockedArchetypes,
        unlockedRelics: Array.isArray(parsed.unlockedRelics) ? parsed.unlockedRelics : [],
        discoveredRelics: Array.isArray(parsed.discoveredRelics) ? parsed.discoveredRelics : [],
        completedSeeds: Array.isArray(parsed.completedSeeds) ? parsed.completedSeeds : [],
      };
    } catch {
      return def;
    }
  }

  static save(profile) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(profile));
      return true;
    } catch {
      return false;
    }
  }

  static update(mutator) {
    const profile = MetaSave.load();
    mutator(profile);
    MetaSave.save(profile);
    return profile;
  }

  static unlockRelic(relicId) {
    return MetaSave.update((m) => {
      if (!m.unlockedRelics.includes(relicId)) m.unlockedRelics.push(relicId);
    });
  }

  static discoverRelic(relicId) {
    return MetaSave.update((m) => {
      if (!m.discoveredRelics.includes(relicId)) m.discoveredRelics.push(relicId);
    });
  }

  static recordRunEnd({ wave = 1, kills = 0, won = false, seed = null } = {}) {
    return MetaSave.update((m) => {
      m.runsPlayed += 1;
      if (won) m.runsWon += 1;
      m.totalKills += Math.max(0, kills);
      m.bestWave = Math.max(m.bestWave || 1, Math.floor(wave));
      if (won && seed !== null) {
        const code = RNG.formatSeed(seed);
        if (!m.completedSeeds.includes(code)) m.completedSeeds.push(code);
      }
    });
  }
}