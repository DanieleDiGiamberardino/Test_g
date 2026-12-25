// Le 16 illustrazioni delle abilità, per classe
import { WARRIOR_SKILL_ART } from './skills/warrior.js';
import { MAGE_SKILL_ART } from './skills/mage.js';
import { ARCHER_SKILL_ART } from './skills/archer.js';
import { CLERIC_SKILL_ART } from './skills/cleric.js';

export const SKILL_SVGS = {
  ...WARRIOR_SKILL_ART,
  ...MAGE_SKILL_ART,
  ...ARCHER_SKILL_ART,
  ...CLERIC_SKILL_ART,
};
