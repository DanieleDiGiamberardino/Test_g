// Azioni del Libro Abilità sulla barra
import { LOADOUT_SIZE } from '../data/config.js';
import { isSkillUnlocked } from './LoadoutRules.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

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
