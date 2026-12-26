// Level Sync calibrato: il veterano torna a ~1,23× dell'eroe di riferimento del contenuto, chi è indietro
// sale all'85%. Si scalano solo HP, Attacco (e quindi Scudo): skill, talenti e Reliquie restano
import { GEAR_SLOTS, SLOT_STATS, ITEM_LEVEL_SCALING, LEVEL_SYNC, endgameScale, getClass, ENEMY_TYPES } from '../data/config.js';
import { areaLevels } from '../game/DifficultySystem.js';
import { getZone } from '../game/ZoneSystem.js';

// Stat di riferimento di un eroe di quel livello: classe più gear comune
export function referenceStat(classId, level, key) {
  const cls = getClass(classId);
  const gear = GEAR_SLOTS.reduce((s, { id }) => s + (SLOT_STATS[id][key] || 0), 0);
  return (cls.base[key] + cls.perLevel[key] * (level - 1) + gear * (1 + ITEM_LEVEL_SCALING * (level - 1))) * endgameScale(level);
}

export function syncFor(classId, heroLevel, contentLevel) {
  const ratio = (key) => referenceStat(classId, contentLevel, key) / referenceStat(classId, heroLevel, key);
  if (heroLevel > contentLevel + LEVEL_SYNC.margin) {
    return { mode: 'mentor', hp: Math.min(1, LEVEL_SYNC.mentorEdge * ratio('hp')), attack: Math.min(1, LEVEL_SYNC.mentorEdge * ratio('attack')) };
  }
  if (heroLevel < contentLevel - LEVEL_SYNC.margin) {
    return { mode: 'sidekick', hp: Math.max(1, LEVEL_SYNC.sidekickFloor * ratio('hp')), attack: Math.max(1, LEVEL_SYNC.sidekickFloor * ratio('attack')) };
  }
  return null;
}

export function applySync(stats, sync) {
  if (!sync) return;
  stats.maxHp = Math.round(stats.maxHp * sync.hp);
  stats.attack = Math.round(stats.attack * sync.attack);
  stats.baseAttack *= sync.attack;
}

// Livello del contenuto: la spedizione, o l'area di zona più vicina al Leader
export function contentLevel(game, at, previous) {
  if (game.dungeon) return game.dungeon.level;
  const zone = getZone(game);
  if (Math.hypot(at.x - zone.village.x, at.y - zone.village.y) < zone.village.radius && previous) return previous;
  let best = null;
  let bestD = Infinity;
  for (const spawn of zone.spawns) {
    if (!ENEMY_TYPES[spawn.type]) continue;
    const d = Math.hypot(at.x - spawn.x, at.y - spawn.y) - spawn.radius;
    if (d < bestD) { best = spawn; bestD = d; }
  }
  if (!best) return previous || 1;
  const [lo, hi] = areaLevels(game, best);
  return Math.round((lo + hi) / 2);
}
