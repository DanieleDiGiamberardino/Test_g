import { SKILL_BY_ID, CLEANSE_SKILLS, CLEANSABLE, getClass } from '../data/config.js';
import { resolveSkill, getEffectiveSkillRank, getSkillEffectiveness } from './SkillRankSystem.js';
import { applyBuff, removeBuff, flushBuffs } from './BuffSystem.js';
import { SKILL_EFFECTS } from './SkillEffects.js';
import { MAGE_EFFECTS } from './kits/MageSkills.js';
import { ARCHER_EFFECTS } from './kits/ArcherSkills.js';
import { CLERIC_EFFECTS } from './kits/ClericSkills.js';
import { isHoldingFire } from './BasicAttack.js';
import { onSkillCast } from './TalentEffects.js';
import { onSetSkill } from './SetEffects.js';
import { saveGame } from './SaveSystem.js';
import { cancelIframes } from './DodgeSystem.js';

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

// Rango base più i +N del gear
export const getSkillLevel = getEffectiveSkillRank;
export const getSkillPower = getSkillEffectiveness;

export function getSkillCost(game, id) {
  // Il Set del Re dei Ratkin sconta la terza abilità (Turbine per il Guerriero)
  const setMult = SKILL_BY_ID[id].slot === 2 ? game.hero.stats.whirlwindCostMult : 1;
  const { def, variant } = resolveSkill(game, id);
  return Math.round(def.mana * setMult * (variant.manaMult || 1));
}

export function getSkillCooldown(game, id) {
  const { def, variant } = resolveSkill(game, id);
  return (def.cooldown + (variant.cooldownAdd || 0)) * (variant.cooldownMult || 1) * game.hero.stats.cooldownMult;
}

export function isSkillReady(game, id) {
  const def = SKILL_BY_ID[id];
  const hero = game.hero;
  return !hero.dead && !hero.dash && hero.level >= def.unlockLevel && game.skillCd[id] <= 0 && hero.mana >= getSkillCost(game, id);
}

// `manual`: lanciata dal giocatore (conta per interruzioni e Stagger)
export function castSkill(game, id, { manual = false } = {}) {
  if (game.isBlocked() || !ownsSkill(game, id) || !isSkillReady(game, id)) return false;
  const { def, variant } = resolveSkill(game, id);
  if (!def.buff && isHoldingFire(game)) return false;
  // Mana e cooldown si pagano prima: l'effetto può far salire di livello e ricaricare il mana
  const mana = game.hero.mana;
  const cooldown = getSkillCooldown(game, id);
  game.hero.mana = mana - getSkillCost(game, id);
  game.skillCd[id] = cooldown;
  game.skillSource[id] = { manual, staggered: false };
  if (!effectOf(id)(game, def, variant, getSkillPower(game, id))) {
    game.hero.mana = mana;
    game.skillCd[id] = 0;
    return false;
  }
  if (manual) {
    game.lastManualInput = game.time;
    cancelIframes(game);
    // La Carica prende il posto della schivata
    if (game.hero.dash) game.hero.dodge = null;
  }
  // Onda Curativa e Benedizione purificano
  if (CLEANSE_SKILLS.includes(id)) {
    for (const debuff of CLEANSABLE) removeBuff(game, debuff);
    if (game.dungeon) game.dungeon.poison = null;
  }
  if (def.proc) applyBuff(game, def.proc.id, def.proc);
  onSkillCast(game, id);
  onSetSkill(game);
  flushBuffs(game);
  game.hero.combatTimer = 4;
  game.emitHud();
  return true;
}
