import { WARRIOR_MILESTONES } from './warrior.js';
import { MAGE_MILESTONES } from './mage.js';
import { ARCHER_MILESTONES } from './archer.js';
import { CLERIC_MILESTONES } from './cleric.js';

// Un potenziamento: testo e operazioni sui campi della skill (`def`) o della runa (`variant`).
// Operazioni: ['+', campo, n], ['*', campo, n], ['=', campo, v]; '?+' solo se il campo esiste
export function upgrade(desc, patch) {
  return { desc, patch };
}

// Id skill → { runes: { idRuna: Maestria }, apex }
export const SKILL_MILESTONES = { ...WARRIOR_MILESTONES, ...MAGE_MILESTONES, ...ARCHER_MILESTONES, ...CLERIC_MILESTONES };
