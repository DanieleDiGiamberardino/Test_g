// Azioni del Libro Abilità sulla barra
import { LOADOUT_SIZE } from '../data/config.js';
import { isSkillUnlocked, sanitizeCombos } from './LoadoutRules.js';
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
  if (bar[slot] === id || !isSkillUnlocked(game.talents, game.hero.classId, id)) return false;
  const next = [...bar];
  const from = next.indexOf(id);
  // Già montata altrove: i due posti si scambiano
  if (from >= 0) next[from] = next[slot];
  next[slot] = id;
  game.equippedSkills = next;
  game.sound.playPlace();
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
  return true;
}
