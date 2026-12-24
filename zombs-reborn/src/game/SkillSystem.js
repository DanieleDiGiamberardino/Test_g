import { SKILL_BY_ID, SKILL_POWER_PER_LEVEL, getClass } from '../data/config.js';
import { SKILL_EFFECTS } from './SkillEffects.js';
import { MAGE_EFFECTS } from './kits/MageSkills.js';
import { ARCHER_EFFECTS } from './kits/ArcherSkills.js';
import { CLERIC_EFFECTS } from './kits/ClericSkills.js';
import { isHoldingFire } from './BasicAttack.js';
import { onSkillCast } from './TalentEffects.js';
import { onSetSkill } from './SetEffects.js';
import { saveGame } from './SaveSystem.js';

export { getWhirlwindRadius } from './SkillEffects.js';

const effectOf = (id) => SKILL_EFFECTS[id] || MAGE_EFFECTS[id] || ARCHER_EFFECTS[id] || CLERIC_EFFECTS[id];

export const createSkillVariants = (classId) => Object.fromEntries(getClass(classId).skills.map((s) => [s.id, s.variants[0].id]));

export const getSkills = (game) => getClass(game.hero.classId).skills;
const ownsSkill = (game, id) => SKILL_BY_ID[id] !== undefined && getSkills(game).includes(SKILL_BY_ID[id]);

export function getVariant(game, id) {
  const { variants } = SKILL_BY_ID[id];
  return variants.find((v) => v.id === game.skillVariants[id]) || variants[0];
}

export function sanitizeSkillVariants(data, classId) {
  const state = createSkillVariants(classId);
  for (const [id, fallback] of Object.entries(state)) {
    state[id] = SKILL_BY_ID[id].variants.some((v) => v.id === data?.[id]) ? data[id] : fallback;
  }
  return state;
}

export function selectVariant(game, id, variantId) {
  if (!ownsSkill(game, id) || !SKILL_BY_ID[id].variants.some((v) => v.id === variantId) || game.skillVariants[id] === variantId) return false;
  game.skillVariants[id] = variantId;
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

// 1 più i +N del gear
export function getSkillLevel(game, id) {
  return 1 + (game.hero.stats?.skillBonus[id] || 0);
}

export function getSkillPower(game, id) {
  return 1 + (getSkillLevel(game, id) - 1) * SKILL_POWER_PER_LEVEL;
}

export function getSkillCost(game, id) {
  // Il Set del Re dei Ratkin sconta la terza abilità (Turbine per il Guerriero)
  const setMult = SKILL_BY_ID[id].slot === 2 ? game.hero.stats.whirlwindCostMult : 1;
  return Math.round(SKILL_BY_ID[id].mana * setMult * (getVariant(game, id).manaMult || 1));
}

export function getSkillCooldown(game, id) {
  const variant = getVariant(game, id);
  return (SKILL_BY_ID[id].cooldown + (variant.cooldownAdd || 0)) * (variant.cooldownMult || 1) * game.hero.stats.cooldownMult;
}

export function isSkillReady(game, id) {
  const def = SKILL_BY_ID[id];
  const hero = game.hero;
  return !hero.dead && !hero.dash && hero.level >= def.unlockLevel && game.skillCd[id] <= 0 && hero.mana >= getSkillCost(game, id);
}

export function castSkill(game, id) {
  if (game.isBlocked() || !ownsSkill(game, id) || !isSkillReady(game, id)) return false;
  const def = SKILL_BY_ID[id];
  if (!def.buff && isHoldingFire(game)) return false;
  // Mana e cooldown si pagano prima: l'effetto può far salire di livello e ricaricare il mana
  const mana = game.hero.mana;
  const cooldown = getSkillCooldown(game, id);
  game.hero.mana = mana - getSkillCost(game, id);
  game.skillCd[id] = cooldown;
  if (!effectOf(id)(game, def, getVariant(game, id), getSkillPower(game, id))) {
    game.hero.mana = mana;
    game.skillCd[id] = 0;
    return false;
  }
  onSkillCast(game, id);
  onSetSkill(game);
  game.hero.combatTimer = 4;
  game.emitHud();
  return true;
}
