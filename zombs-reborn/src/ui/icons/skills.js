// Le illustrazioni di tutte le abilità, per classe: Base e Evolute
import { WARRIOR_SKILL_ART } from './skills/warrior.js';
import { WARRIOR_EVOLVED_ART } from './skills/warriorEvolved.js';
import { MAGE_SKILL_ART } from './skills/mage.js';
import { MAGE_EVOLVED_ART } from './skills/mageEvolved.js';
import { ARCHER_SKILL_ART } from './skills/archer.js';
import { ARCHER_EVOLVED_ART } from './skills/archerEvolved.js';
import { CLERIC_SKILL_ART } from './skills/cleric.js';
import { CLERIC_EVOLVED_ART } from './skills/clericEvolved.js';

export const SKILL_SVGS = {
  ...WARRIOR_SKILL_ART,
  ...WARRIOR_EVOLVED_ART,
  ...MAGE_SKILL_ART,
  ...MAGE_EVOLVED_ART,
  ...ARCHER_SKILL_ART,
  ...ARCHER_EVOLVED_ART,
  ...CLERIC_SKILL_ART,
  ...CLERIC_EVOLVED_ART,
};
