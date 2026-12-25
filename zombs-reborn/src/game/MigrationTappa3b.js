import { CLASS_SKILLS, getClass } from '../data/config.js';
import { Save, slotKeys } from '../core/Save.js';
import { createLoadout, isSkillUnlocked } from './LoadoutRules.js';

// Tappa 3B: barra a 5 skill al posto dei 4 slot fissi; i Punti Abilità spariscono
export const SAVE_SCHEMA = 11;

export const needsMigrationT3b = (data) => !(data.schema >= SAVE_SCHEMA);

export const backupT3b = (data, slot = Save.slot) => Save.preserve(`${slotKeys(slot)[0]}_pre_t3b`, data);

// Le 4 Base più la prima Evoluta che i talenti già sbloccano; altrimenti il 5° posto resta libero
export function migrateT3b(game) {
  const { classId, level } = game.hero;
  const first = CLASS_SKILLS[getClass(classId).id].find((s) => s.spec && isSkillUnlocked(game.talents, classId, s.id));
  game.equippedSkills = createLoadout(classId);
  if (first) game.equippedSkills[4] = first.id;
  if (level > 1) game.pushToast('Libro Abilità: barra a 5 posti', 'I Talenti ora sbloccano nuove skill: ROLE → Skill');
}
