import {
  DIFFICULTIES, DIFFICULTY_BY_ID, BOSS_FRAGMENT_MULT, EXPEDITION_BY_ID, ENEMY_TYPES, ZONES,
  ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, DUNGEON_DEFENSE_PER_LEVEL, MAX_HERO_LEVEL,
} from '../data/config.js';
import { REGION_BANDS, RISK } from '../data/regionBands.js';
import { RNG } from '../core/RNG.js';
import { loadZone, getZone } from './ZoneSystem.js';
import { dropItem } from './LootSystem.js';
import { isProtected } from './InventorySystem.js';
import { freshCombatState, refreshHeroStats } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { saveGame } from './SaveSystem.js';
import { dropZoneEvent } from './ZoneEventState.js';
import { clearEffects } from './Effects.js';
import { updateAccount } from './AccountStore.js';

export const getDifficulty = (game) => DIFFICULTY_BY_ID[game.difficulty] || DIFFICULTY_BY_ID.normal;

export const profileOf = (game) => ({
  level: game.hero.level, bestiary: game.bestiary, dungeonClears: game.dungeonClears, account: game.camp,
});

// Basta uno dei requisiti. Il profilo arriva dalla partita o dal salvataggio (Pre-Home).
// Una difficoltà già sbloccata sull'account vale per ogni eroe dal livello minimo di fascia
export function isDifficultyUnlocked({ level, bestiary = {}, dungeonClears = {}, account = null }, id) {
  const difficulty = DIFFICULTY_BY_ID[id];
  if (!difficulty) return false;
  const { unlock } = difficulty;
  if (!unlock || level >= unlock.level) return true;
  if (level >= (difficulty.altLevel ?? difficulty.floor) && account?.unlocked.includes(id)) return true;
  if (unlock.bestiary && bestiary[unlock.bestiary] > 0) return true;
  if (unlock.clear && dungeonClears[unlock.clear] > 0) return true;
  return Boolean(unlock.clearLevel) && Object.entries(dungeonClears)
    .some(([clear, n]) => n > 0 && EXPEDITION_BY_ID[clear]?.level >= unlock.clearLevel);
}

// Segna sull'account le difficoltà che questo profilo sblocca da sé
export function recordUnlocks(profile, known = []) {
  const fresh = DIFFICULTIES.filter((d) => d.unlock && !known.includes(d.id)
    && isDifficultyUnlocked({ ...profile, account: null }, d.id)).map((d) => d.id);
  if (!fresh.length) return null;
  return updateAccount((a) => { a.unlocked = [...new Set([...a.unlocked, ...fresh])]; });
}

// «Sincronizza Lv. 80»: in Tormento, al cap, anche Lightshire diventa di Lv. 80
export const canSyncMax = (game) => game.difficulty === 'torment' && game.hero.level >= MAX_HERO_LEVEL;
const isSynced = (game, spawn) => game.syncMax && canSyncMax(game) && ZONES.lightshire.spawns.includes(spawn);

// Fascia [minimo, massimo] di una sotto-area alla difficoltà corrente
export function areaLevels(game, spawn) {
  const { floor, id } = getDifficulty(game);
  if (!floor) {
    const own = ENEMY_TYPES[spawn.type].level;
    return spawn.levels || [own, own];
  }
  return isSynced(game, spawn) ? [MAX_HERO_LEVEL, MAX_HERO_LEVEL] : REGION_BANDS[id][spawn.id];
}

export function zoneLevels(game, zone) {
  const bands = zone.spawns.map((s) => areaLevels(game, s));
  return [Math.min(...bands.map((b) => b[0])), Math.max(...bands.map((b) => b[1]))];
}

// 'easy' | 'ideal' | 'danger' rispetto al livello dell'eroe
export function riskOf(level, [lo, hi]) {
  if (level + RISK.below < lo) return 'danger';
  return level - RISK.above > hi ? 'easy' : 'ideal';
}

// Generatore proprio delle anomalie fuori da Normale: non sposta il resto della partita
export function variantRng(game) {
  game.variantRolls += 1;
  const rng = new RNG(game.worldSeed).fork(`variant_${game.currentZone}_${game.difficulty}_${game.variantRolls}`);
  return () => rng.next();
}

export function rollAreaLevel(game, spawn, rand) {
  const [lo, hi] = areaLevels(game, spawn);
  return lo + Math.floor(rand() * (hi - lo + 1));
}

// Valore tra il moltiplicatore al floor e quello al cap, secondo il livello del nemico
const ramp = ([from, to], level, { floor, cap }) => from + (to - from) * Math.min(1, Math.max(0, (level - floor) / (cap - floor)));

const HARD_DRAGONS = ['nightmare', 'torment'];

// La crescita è relativa al livello dei valori base; la Difesa è lineare, come nei dungeon
export function scaleMob(base, level, difficulty) {
  const up = level - base.level;
  const power = ENEMY_LEVEL_GROWTH ** up;
  return {
    ...base,
    level,
    hp: Math.round(base.hp * power * ramp(difficulty.hpMult, level, difficulty)),
    damage: Math.round(base.damage * power * ramp(difficulty.dmgMult, level, difficulty)),
    defense: Math.round((base.defense || 0) * (1 + DUNGEON_DEFENSE_PER_LEVEL * up)),
    xp: Math.round(base.xp * ENEMY_XP_GROWTH ** up * difficulty.xpMult),
    gold: base.gold.map((g) => g * difficulty.goldMult),
    rarityMult: difficulty.rarity,
    setMult: difficulty.setMult,
    ...(base.isBoss && difficulty.fragments ? { fragments: difficulty.fragments * BOSS_FRAGMENT_MULT * (base.dragon ? 2 : 1) } : {}),
    // Da Incubo i Draghi lasciano un pezzo in più e almeno Epico
    ...(base.dragon && HARD_DRAGONS.includes(difficulty.id) ? { dropCount: 3, minRarity: 'epic', sigils: base.sigils + 2 } : {}),
  };
}

// Rigenera la campagna con la taratura corrente
function regenerate(game) {
  dropZoneEvent(game);
  // Il loot prezioso ancora a terra, di ogni zona, segue l'eroe
  const precious = [game.drops, ...Object.values(game.zoneState).map((z) => z.drops)].flat()
    .filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item);
  game.zoneState = {};
  game.rerun = null;
  clearEffects(game);
  loadZone(game);

  const at = getZone(game).village;
  Object.assign(game.hero, { ...freshCombatState(), x: at.x, y: at.y, order: null, moveTarget: null, attackTarget: null });
  clearBuffs(game);
  refreshHeroStats(game);
  game.camera = { x: at.x, y: at.y };
  game.auto.goal = null;
  game.auto.retreating = false;
  game.panel = null;
  for (const item of precious) dropItem(game, game.hero, item, { spread: 40, silent: true });
  game.onWorldChange();
}

// `force`: scelta dalla Pre-Home, a partita appena aperta
export function setDifficulty(game, id, { force = false } = {}) {
  if (id === game.difficulty || game.dungeon || (!force && game.hero.dead)) return false;
  if (!isDifficultyUnlocked(profileOf(game), id)) return false;
  game.difficulty = id;
  regenerate(game);
  const { name, bonus } = DIFFICULTY_BY_ID[id];
  game.pushBanner('chapter', 'DIFFICOLTÀ', name.toUpperCase(), bonus, game.chapter.accent, 2600);
  saveGame(game);
  game.emitHud();
  return true;
}

export function toggleSyncMax(game) {
  if (!canSyncMax(game) || game.dungeon || game.hero.dead) return false;
  game.syncMax = !game.syncMax;
  regenerate(game);
  game.pushToast('Sincronizza Lv. 80', game.syncMax ? 'Lightshire è scalata al Lv. 80' : 'Lightshire torna alla sua fascia');
  saveGame(game);
  game.emitHud();
  return true;
}
