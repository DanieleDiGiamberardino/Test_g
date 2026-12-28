import { SKILL_BY_ID, CLASS_SKILLS, CLEANSABLE, getClass } from '../data/config.js';
import { MOUNT } from '../data/mounts.js';
import { castData } from './skills/cast.js';
import { resolveSkill, getSkillEffectiveness } from './SkillScaling.js';
import { applyBuff, removeBuff, flushBuffs } from './BuffSystem.js';
import { SKILL_EFFECTS } from './SkillEffects.js';
import { MAGE_EFFECTS } from './kits/MageSkills.js';
import { ARCHER_EFFECTS } from './kits/ArcherSkills.js';
import { CLERIC_EFFECTS } from './kits/ClericSkills.js';
import { isHoldingFire } from './BasicAttack.js';
import { applyBrake } from './HeroMovement.js';
import { onSkillCast } from './TalentEffects.js';
import { onSetSkill } from './SetEffects.js';
import { onPowerCast } from './LegendaryPowers.js';
import { saveGame } from './SaveSystem.js';
import { cancelIframes } from './DodgeSystem.js';
import { isSkillUnlocked } from './LoadoutRules.js';

export { getWhirlwindRadius } from './SkillEffects.js';

// Le skill storiche hanno il loro codice, le altre passano dall'esecutore generico
const effectOf = (id) => SKILL_EFFECTS[id] || MAGE_EFFECTS[id] || ARCHER_EFFECTS[id] || CLERIC_EFFECTS[id] || castData;

const classSkills = (classId) => CLASS_SKILLS[getClass(classId).id];

export const createSkillVariants = (classId) => Object.fromEntries(classSkills(classId).map((s) => [s.id, s.variants[0].id]));
export const createCooldowns = (classId) => Object.fromEntries(classSkills(classId).map((s) => [s.id, 0]));

// La barra: 5 posti, `null` quelli vuoti
export const getSkills = (game) => game.equippedSkills.map((id) => (id ? SKILL_BY_ID[id] : null));
const ownsSkill = (game, id) => classSkills(game.hero.classId).includes(SKILL_BY_ID[id]);
const isMounted = (game, id) => game.equippedSkills.includes(id);

export function getVariant(game, id) {
  const { variants } = SKILL_BY_ID[id];
  return variants.find((v) => v.id === game.skillVariants[id]) || variants[0];
}

export function selectVariant(game, id, variantId) {
  if (!ownsSkill(game, id) || !SKILL_BY_ID[id].variants.some((v) => v.id === variantId) || game.skillVariants[id] === variantId) return false;
  game.skillVariants[id] = variantId;
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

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
  return !hero.dead && !hero.dash && hero.level >= (def.unlockLevel || 1) && game.skillCd[id] <= 0 && hero.mana >= getSkillCost(game, id);
}

// Implicita del Mago: raggi ed esplosioni più larghi, anche quelli scritti nella variante
function widened(game, data) {
  const grow = 1 + (game.hero.stats.aoePct || 0);
  if (grow === 1) return data;
  return { ...data, ...(data.radius ? { radius: data.radius * grow } : {}), ...(data.explode ? { explode: data.explode * grow } : {}) };
}

// `manual`: lanciata dal giocatore (conta per interruzioni e Stagger). `combo`: passo di una catena,
// che può usare skill fuori dalla barra; `boost` ne alza la potenza
export function castSkill(game, id, { manual = false, combo = false, boost = 1 } = {}) {
  const allowed = combo ? isSkillUnlocked(game.talents, game.hero.classId, id) : isMounted(game, id);
  if (game.isBlocked() || !allowed || !isSkillReady(game, id)) return false;
  const resolved = resolveSkill(game, id);
  const def = widened(game, resolved.def);
  const variant = resolved.variant.set ? { ...resolved.variant, set: widened(game, resolved.variant.set) } : resolved.variant;
  if (!def.buff && isHoldingFire(game)) return false;
  // Mana e cooldown si pagano prima: l'effetto può far salire di livello e ricaricare il mana
  const mana = game.hero.mana;
  const cooldown = getSkillCooldown(game, id);
  game.hero.mana = mana - getSkillCost(game, id);
  game.skillCd[id] = cooldown;
  game.skillSource[id] = { manual, staggered: false };
  const power = getSkillPower(game, id) * boost;
  if (!effectOf(id)(game, def, variant, power)) {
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
  if (def.cleanse) {
    for (const debuff of CLEANSABLE) removeBuff(game, debuff);
    if (game.dungeon) game.dungeon.poison = null;
    game.hero.venom = null;
  }
  if (def.proc) applyBuff(game, def.proc.id, def.proc);
  if (!def.buff) applyBrake(game.hero);
  onSkillCast(game, id);
  onSetSkill(game);
  Object.assign(game.hero, { mount: null, mountLock: Math.max(game.hero.mountLock, MOUNT.lock) });
  onPowerCast(game, def, power);
  game.party?.onCast(def, variant, power);
  // Una Parata premuta a mano interrompe la catena in corso
  if (manual && !combo && def.shape === 'parry') game.hero.combo = null;
  flushBuffs(game);
  game.hero.combatTimer = 4;
  game.emitHud();
  return true;
}
