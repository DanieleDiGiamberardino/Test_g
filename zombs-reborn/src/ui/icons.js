// Punto unico di accesso alle icone SVG
import { SKILL_SVGS } from './icons/skills.js';
import { RELIC_SVGS } from './icons/relics.js';
import { CREST_SVGS, DIFFICULTY_SVGS } from './icons/crests.js';
import { withCustom } from './icons/customAssets.js';

export { SKILL_SVGS, RELIC_SVGS, CREST_SVGS, DIFFICULTY_SVGS };
export { UI_SVGS } from './icons/hud.js';
export { BEAST_SVGS } from './icons/bestiary.js';
export { powerIcon } from './icons/powers.js';
export { itemIcon, SLOT_SVGS, weaponClass } from './icons/itemIcon.js';
export { ICON_DEFS } from './icons/defs.js';

// Le interfacce passano da qui: un eventuale PNG in public/assets/icons/ ha la precedenza
export const skillIcon = (id) => withCustom(`skills/${id}`, SKILL_SVGS[id] || '');
export const relicIcon = (id) => withCustom(`relics/${id}`, RELIC_SVGS[id] || '');
export const crestIcon = (id) => withCustom(`crests/${id}`, CREST_SVGS[id] || '');
export const difficultyIcon = (id) => withCustom(`difficulties/${id}`, DIFFICULTY_SVGS[id] || '');
