// `HELLO_HERO`: il salvataggio di uno slot diventa un eroe autoritativo. Passa dal caricamento vero del
// gioco su uno storage in memoria, poi ciò che il caricamento non limita viene riportato nei tetti
import {
  CLASSES, AFFIXES, RARITIES, SLOT_STATS, ITEM_LEVEL_SCALING, BASE_ROLL, ITEM_SLOTS, MAX_HERO_LEVEL, endgameScale,
} from '../data/config.js';
import { SAVE_KEY } from '../core/Save.js';
import { Game } from '../game/Game.js';
import { CAMP_KEY, sanitizeAccount } from '../game/AccountStore.js';
import { cleanName } from '../game/heroName.js';
import { refreshHeroStats } from '../game/HeroStats.js';
import { createStorage, withStorage } from './memoryStorage.js';
import { pluck } from './HeroContext.js';
import { cleanClassFields } from '../game/ClassFields.js';
import { sanitizeSurvival } from '../game/SurvivalSystem.js';

export const NAME_MAX = 16;

const finite = (v, fallback = 0) => (Number.isFinite(v) ? v : fallback);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, finite(v, lo)));
const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

// Il tiro migliore possibile per quel pezzo: oltre è un salvataggio manomesso
export function statCap(item, key) {
  const base = SLOT_STATS[item.slot]?.[key];
  const rar = RARITIES[item.rarity];
  if (!base || !rar) return 0;
  if (key === 'crit') return Math.round(base * rar.mult * 1000) / 1000;
  if (key === 'speed') return Math.round(base * rar.mult);
  const growth = key === 'hp' || key === 'attack' ? endgameScale(item.level) : 1;
  return Math.max(1, Math.round(base * rar.mult * (1 + ITEM_LEVEL_SCALING * (item.level - 1)) * growth * (BASE_ROLL.min + BASE_ROLL.spread)));
}

export function clampItem(item) {
  if (!isObject(item) || !isObject(item.stats) || !RARITIES[item.rarity]) return null;
  const level = Math.floor(clamp(item.level, 1, MAX_HERO_LEVEL));
  const stats = {};
  for (const [key, value] of Object.entries(item.stats)) {
    const cap = statCap({ ...item, level }, key);
    if (cap) stats[key] = clamp(value, 0, cap);
  }
  const seen = new Set();
  const affixes = (Array.isArray(item.affixes) ? item.affixes : []).filter((a) => {
    if (!AFFIXES[a?.key] || seen.has(a.key) || seen.size >= (RARITIES[item.rarity].affixes || 0)) return false;
    seen.add(a.key);
    return true;
  }).map((a) => ({ key: a.key, value: clamp(a.value, 0, AFFIXES[a.key].max) }));
  return cleanClassFields({ ...item, level, stats, affixes });
}

function cleanSave(save) {
  if (!isObject(save) || !isObject(save.hero)) throw new Error('Salvataggio non valido');
  const classId = Object.hasOwn(CLASSES, save.classId) ? save.classId : 'warrior';
  const equipped = Object.fromEntries(ITEM_SLOTS.map(({ id }) => {
    const item = clampItem(save.equipped?.[id]);
    return [id, item && item.slot === id ? item : null];
  }));
  const inventory = Array.isArray(save.inventory) ? save.inventory : [];
  return {
    ...save,
    classId,
    name: cleanName(save.name).slice(0, NAME_MAX),
    hero: { ...save.hero, level: Math.floor(clamp(save.hero.level, 1, MAX_HERO_LEVEL)), xp: Math.max(0, finite(save.hero.xp)) },
    gold: Math.max(0, finite(save.gold)),
    fragments: Math.max(0, finite(save.fragments)),
    survival: sanitizeSurvival(save.survival),
    equipped,
    // Lo zaino serve solo a scegliere i pezzi di Set mancanti
    inventory: inventory.filter((i) => i?.setId).map(clampItem).filter(Boolean).slice(0, 24),
    groundLoot: [],
    dungeon: { cleared: isObject(save.dungeon?.cleared) ? save.dungeon.cleared : {}, repeat: false },
    auto: false,
    lastSavedAt: Date.now(),
  };
}

// Ritorna i campi dell'eroe pronti per un contesto, o lancia un errore leggibile
export function importHero({ save, camp, slot = 1 } = {}, sound) {
  const clean = cleanSave(save);
  const account = sanitizeAccount(camp);
  account.blessings = account.blessings[slot] ? { 1: account.blessings[slot] } : {};
  const { selected } = account.mounts;
  account.mounts.selected = selected[slot] ? { 1: selected[slot] } : {};
  const storage = createStorage([[SAVE_KEY, JSON.stringify(clean)], [CAMP_KEY, JSON.stringify(account)]]);
  return withStorage(storage, () => {
    const game = new Game({ sound });
    if (!game.started) throw new Error('Salvataggio non leggibile');
    refreshHeroStats(game);
    const { hero } = game;
    for (const [key, value] of Object.entries(hero.stats)) {
      if (typeof value === 'number' && !Number.isFinite(value)) throw new Error(`Statistica non valida: ${key}`);
    }
    Object.assign(hero, { hp: hero.stats.maxHp, mana: hero.stats.maxMana });
    return { ...pluck(game), heroName: game.heroName.slice(0, NAME_MAX), inventory: game.inventory };
  });
}
