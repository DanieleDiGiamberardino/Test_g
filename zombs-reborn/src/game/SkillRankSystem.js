import { SKILL_RANKS, SKILL_MILESTONES, SKILL_BY_ID, getSkillPointsForLevel, getClass } from '../data/config.js';
import { refreshHeroStats } from './HeroStats.js';
import { saveGame } from './SaveSystem.js';

// Stato: `game.skillRanks` = rango base dei 4 slot, da 1 a 10

export const createSkillRanks = () => [1, 1, 1, 1];

const skillsOf = (game) => getClass(game.hero.classId).skills;

export const getSpentSkillPoints = (game) => game.skillRanks.reduce((s, r) => s + r - 1, 0);
export const getAvailableSkillPoints = (game) => Math.max(0, getSkillPointsForLevel(game.hero.level) - getSpentSkillPoints(game));

export function canUpgradeSkillRank(game, slot) {
  const skill = skillsOf(game)[slot];
  return Boolean(skill) && game.hero.level >= skill.unlockLevel && game.skillRanks[slot] < SKILL_RANKS.softCap && getAvailableSkillPoints(game) > 0;
}

// Rimborsi e azzeramento sono gratuiti, ma non durante una Spedizione
export const canRefundSkillRank = (game, slot) => !game.dungeon && game.skillRanks[slot] > 1;
export const canResetSkillRanks = (game) => !game.dungeon && getSpentSkillPoints(game) > 0;

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function upgradeSkillRank(game, slot) {
  if (!canUpgradeSkillRank(game, slot)) return false;
  game.skillRanks[slot] += 1;
  game.sound.playUpgrade();
  changed(game);
  return true;
}

export function refundSkillRank(game, slot) {
  if (!canRefundSkillRank(game, slot)) return false;
  game.skillRanks[slot] -= 1;
  game.sound.playPlace();
  changed(game);
  return true;
}

export function resetSkillRanks(game) {
  if (!canResetSkillRanks(game)) return false;
  game.skillRanks = createSkillRanks();
  game.sound.playSell();
  changed(game);
  return true;
}

export const getBaseSkillRank = (game, id) => game.skillRanks[SKILL_BY_ID[id].slot];
const gearOf = (bonus) => Math.min(SKILL_RANKS.maxGear, bonus || 0);
export const getGearSkillBonus = (game, id) => gearOf(game.hero.stats?.skillBonus[id]);
export const getEffectiveSkillRank = (game, id) => getBaseSkillRank(game, id) + getGearSkillBonus(game, id);

export function getSkillEffectiveness(game, id) {
  const base = Math.min(getBaseSkillRank(game, id), SKILL_RANKS.softCap);
  return 1 + (base - 1) * SKILL_RANKS.perBase + getGearSkillBonus(game, id) * SKILL_RANKS.perGear;
}

const variantOf = (game, id) => SKILL_BY_ID[id].variants.find((v) => v.id === game.skillVariants[id]) || SKILL_BY_ID[id].variants[0];

// Milestone accese a un dato rango effettivo, con la runa scelta
function milestonesAt(game, id, rank) {
  const data = SKILL_MILESTONES[id];
  const list = [];
  if (rank >= SKILL_RANKS.maestry) list.push({ rank: SKILL_RANKS.maestry, ...data.runes[variantOf(game, id).id] });
  if (rank >= SKILL_RANKS.apex) list.push({ rank: SKILL_RANKS.apex, ...data.apex });
  return list;
}

export const getActiveSkillMilestones = (game, id) => milestonesAt(game, id, getEffectiveSkillRank(game, id));

function patch(source, ops = []) {
  for (const [op, path, value] of ops) {
    const keys = path.split('.');
    const last = keys.pop();
    let target = source;
    // Gli oggetti annidati si copiano: i dati di partenza non si toccano mai
    for (const key of keys) target = target[key] = { ...target[key] };
    if (op === '=') target[last] = value;
    else if (op === '*') target[last] = (target[last] ?? 1) * value;
    else if (op === '+' || target[last] !== undefined) target[last] = (target[last] ?? 0) + value;
  }
}

// Skill e runa come si comportano adesso. `gearBonus` serve mentre le stat si stanno ricalcolando
export function resolveSkill(game, id, gearBonus = game.hero.stats?.skillBonus[id]) {
  const def = { ...SKILL_BY_ID[id] };
  const variant = { ...variantOf(game, id) };
  for (const m of milestonesAt(game, id, getBaseSkillRank(game, id) + gearOf(gearBonus))) {
    patch(def, m.patch.def);
    patch(variant, m.patch.variant);
  }
  return { def, variant };
}

// Salvataggi alterati: ogni rango resta nei limiti, delle abilità sbloccate e dei punti del livello
export function sanitizeSkillRanks(data, level, classId) {
  const { skills } = getClass(classId);
  let points = getSkillPointsForLevel(level);
  return createSkillRanks().map((base, slot) => {
    const wanted = Number.isInteger(data?.[slot]) ? Math.min(SKILL_RANKS.softCap, Math.max(1, data[slot])) : 1;
    const rank = level >= skills[slot].unlockLevel ? Math.min(wanted, base + points) : 1;
    points -= rank - 1;
    return rank;
  });
}
