import {
  DIFFICULTY_BY_ID, BOSS_TIER, BOSS_FRAGMENT_MULT, EXPEDITION_BY_ID, ENEMY_TYPES,
  ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, DUNGEON_DEFENSE_PER_LEVEL, MAX_HERO_LEVEL,
} from '../data/config.js';
import { loadZone, getZone } from './ZoneSystem.js';
import { dropItem } from './LootSystem.js';
import { isProtected } from './InventorySystem.js';
import { freshCombatState, refreshHeroStats } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { saveGame } from './SaveSystem.js';
import { clearEffects } from './Effects.js';

export const getDifficulty = (game) => DIFFICULTY_BY_ID[game.difficulty] || DIFFICULTY_BY_ID.normal;

export const profileOf = (game) => ({ level: game.hero.level, bestiary: game.bestiary, dungeonClears: game.dungeonClears });

// Basta uno dei requisiti. Il profilo arriva dalla partita o dal salvataggio (Pre-Home)
export function isDifficultyUnlocked({ level, bestiary = {}, dungeonClears = {} }, id) {
  const difficulty = DIFFICULTY_BY_ID[id];
  if (!difficulty) return false;
  const { unlock } = difficulty;
  if (!unlock || level >= unlock.level) return true;
  if (unlock.bestiary && bestiary[unlock.bestiary] > 0) return true;
  if (unlock.clear && dungeonClears[unlock.clear] > 0) return true;
  return Boolean(unlock.clearLevel) && Object.entries(dungeonClears)
    .some(([clear, n]) => n > 0 && EXPEDITION_BY_ID[clear]?.level >= unlock.clearLevel);
}

// Livello dei nemici di un'area fuori da Normale
export function getSpawnLevel(game, spawn) {
  const { floor, cap } = getDifficulty(game);
  const tier = ENEMY_TYPES[spawn.type].isBoss ? BOSS_TIER : spawn.tier || 0;
  return Math.min(MAX_HERO_LEVEL, Math.max(floor, Math.min(cap, game.hero.level)) + tier);
}

// Valore tra il moltiplicatore al floor e quello al cap, secondo il livello del nemico
const ramp = ([from, to], level, { floor, cap }) => from + (to - from) * Math.min(1, Math.max(0, (level - floor) / (cap - floor)));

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
    ...(base.isBoss && difficulty.fragments ? { fragments: difficulty.fragments * BOSS_FRAGMENT_MULT } : {}),
  };
}

// Rigenera la campagna con la nuova taratura. `force`: scelta dalla Pre-Home, a partita appena aperta
export function setDifficulty(game, id, { force = false } = {}) {
  if (id === game.difficulty || game.dungeon || (!force && game.hero.dead)) return false;
  if (!isDifficultyUnlocked(profileOf(game), id)) return false;
  // Il loot prezioso ancora a terra, di ogni zona, segue l'eroe
  const precious = [game.drops, ...Object.values(game.zoneState).map((z) => z.drops)].flat()
    .filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item);
  game.difficulty = id;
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
  const { name, bonus } = DIFFICULTY_BY_ID[id];
  game.pushBanner('chapter', 'DIFFICOLTÀ', name.toUpperCase(), bonus, game.chapter.accent, 2600);
  saveGame(game);
  game.emitHud();
  return true;
}
