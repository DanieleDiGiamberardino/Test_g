import { WARRIOR_BASE, WARRIOR_SPECS } from './warrior.js';
import { MAGE_BASE, MAGE_SPECS } from './mage.js';
import { ARCHER_BASE, ARCHER_SPECS } from './archer.js';
import { CLERIC_BASE, CLERIC_SPECS } from './cleric.js';

export { WARRIOR_BASE as SKILLS, MAGE_BASE, ARCHER_BASE, CLERIC_BASE };

// Tutte le abilità di una classe: 4 Base e 5 Evolute per ciascuno dei 3 rami.
// `slot` (0–3) esiste solo sulle Base: serve ai bonus dei Set
export const CLASS_SKILLS = {
  warrior: [...WARRIOR_BASE, ...WARRIOR_SPECS],
  mage: [...MAGE_BASE, ...MAGE_SPECS],
  archer: [...ARCHER_BASE, ...ARCHER_SPECS],
  cleric: [...CLERIC_BASE, ...CLERIC_SPECS],
};

export const SKILL_BY_ID = {};
for (const base of [WARRIOR_BASE, MAGE_BASE, ARCHER_BASE, CLERIC_BASE]) base.forEach((s, slot) => { s.slot = slot; });
for (const list of Object.values(CLASS_SKILLS)) for (const s of list) SKILL_BY_ID[s.id] = s;

// Punti nel ramo per i gradini 1–4; il quinto si apre prendendo la Keystone
export const SPEC_GATES = [1, 5, 10, 15];
export const LOADOUT_SIZE = 5;
