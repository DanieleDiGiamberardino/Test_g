// Azioni del Libro Abilità sulla barra
import { LOADOUT_SIZE, SKILL_BY_ID } from '../data/config.js';
import { isSkillUnlocked, sanitizeCombos, carryAutoCast } from './LoadoutRules.js';
import { CHAIN } from '../data/comboChains.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

// Un clic aggiunge la skill in coda alla catena, un altro la toglie
export function toggleComboSkill(game, index, id) {
  const combo = game.skillCombos[index];
  if (game.dungeon || !combo || !isSkillUnlocked(game.talents, game.hero.classId, id)) return false;
  const next = combo.includes(id) ? combo.filter((s) => s !== id) : [...combo, id];
  return setCombo(game, index, next);
}

export function setCombo(game, index, ids) {
  if (game.dungeon || !game.skillCombos[index]) return false;
  const next = [...game.skillCombos];
  next[index] = ids;
  return writeCombos(game, next);
}

// Mette `id` nella catena al passo `at` (null = in coda); `from` = catena da cui viene spostata
export function placeComboSkill(game, index, id, at = null, from = null) {
  const combo = game.skillCombos[index];
  if (game.dungeon || !combo || !isSkillUnlocked(game.talents, game.hero.classId, id)) return false;
  if (game.hero.level < (SKILL_BY_ID[id].unlockLevel || 1)) return false;
  const rest = combo.filter((s) => s !== id);
  if (rest.length >= CHAIN.max) return false;
  const pos = at === null ? rest.length : Math.min(at, rest.length);
  const next = [...game.skillCombos];
  if (from !== null && from !== index && next[from]) next[from] = next[from].filter((s) => s !== id);
  next[index] = [...rest.slice(0, pos), id, ...rest.slice(pos)];
  return writeCombos(game, next);
}

function writeCombos(game, next) {
  game.skillCombos = sanitizeCombos(next, game.hero.classId, game.talents, game.hero.level);
  game.hero.combo = null;
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

// Durante una Spedizione la barra non si cambia, come i Talenti
export function equipSkill(game, slot, id) {
  const bar = game.equippedSkills;
  if (game.dungeon || !Number.isInteger(slot) || slot < 0 || slot >= LOADOUT_SIZE) return false;
  // `id` null svuota il posto
  if (bar[slot] === id || (id !== null && !isSkillUnlocked(game.talents, game.hero.classId, id))) return false;
  const next = [...bar];
  const from = id === null ? -1 : next.indexOf(id);
  // Già montata altrove: i due posti si scambiano
  if (from >= 0) next[from] = next[slot];
  next[slot] = id;
  // L'Auto-Cast segue la skill, non il posto
  game.skillAutoCast = carryAutoCast(bar, next, game.skillAutoCast);
  game.equippedSkills = next;
  game.sound.playPlace();
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
  return true;
}
