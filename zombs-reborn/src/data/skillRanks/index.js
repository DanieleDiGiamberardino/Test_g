import { WARRIOR_MILESTONES } from './warrior.js';
import { MAGE_MILESTONES } from './mage.js';
import { ARCHER_MILESTONES } from './archer.js';
import { CLERIC_MILESTONES } from './cleric.js';

export const SKILL_RANKS = {
  softCap: 10,
  // Il +N del gear oltre questo valore non conta: rango effettivo massimo 18
  maxGear: 8,
  perBase: 0.06,
  perGear: 0.1,
  maestry: 5,
  apex: 10,
};

// 1 punto su ogni livello dispari fino al 30 (i Talenti usano i pari), poi 13 fino all'80
export function getSkillPointsForLevel(level) {
  if (level < 3) return 0;
  if (level <= 30) return Math.floor((level - 1) / 2);
  return 14 + Math.floor(((level - 30) * 13) / 50);
}

// Un potenziamento: testo e operazioni sui campi della skill (`def`) o della runa (`variant`).
// Operazioni: ['+', campo, n], ['*', campo, n], ['=', campo, v]; '?+' solo se il campo esiste
export function upgrade(desc, patch) {
  return { desc, patch };
}

// Id skill → { runes: { idRuna: R5 }, apex: R10 }
export const SKILL_MILESTONES = { ...WARRIOR_MILESTONES, ...MAGE_MILESTONES, ...ARCHER_MILESTONES, ...CLERIC_MILESTONES };
