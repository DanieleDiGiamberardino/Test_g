// Quali skill si possono montare e come si tiene valida la barra a 5 slot. Funzioni pure
import { CLASS_SKILLS, SKILL_BY_ID, SPEC_GATES, LOADOUT_SIZE, getClass } from '../data/config.js';
import { CHAIN } from '../data/comboChains.js';

export const createLoadout = (classId) => Array.from({ length: LOADOUT_SIZE }, (_, i) => getClass(classId).skills[i]?.id ?? null);

export function branchPoints(talents, classId, branchId) {
  const branch = getClass(classId).talents.branches.find((b) => b.id === branchId);
  return branch.ids.reduce((s, id) => s + (talents.ranks[id] || 0), 0);
}

// Le Base sono sempre montabili (il livello ne blocca solo il lancio); le Evolute seguono il ramo
export function isSkillUnlocked(talents, classId, id) {
  const skill = SKILL_BY_ID[id];
  if (!skill || !CLASS_SKILLS[getClass(classId).id].includes(skill)) return false;
  if (!skill.spec) return true;
  if (skill.tier === 5) return (talents.ranks[`${skill.spec}_key`] || 0) > 0;
  return branchPoints(talents, classId, skill.spec) >= SPEC_GATES[skill.tier - 1];
}

// Id non validi, bloccati o doppi: al loro posto la prima Base libera, o niente
export function sanitizeLoadout(data, classId, talents) {
  if (!Array.isArray(data)) return createLoadout(classId);
  const used = new Set();
  const kept = Array.from({ length: LOADOUT_SIZE }, (_, i) => {
    const id = data[i] ?? null;
    if (id === null) return null;
    if (used.has(id) || !isSkillUnlocked(talents, classId, id)) return false;
    used.add(id);
    return id;
  });
  return kept.map((id) => {
    if (id !== false) return id;
    const free = getClass(classId).skills.find((s) => !used.has(s.id));
    if (!free) return null;
    used.add(free.id);
    return free.id;
  });
}

// Il flag Auto-Cast accompagna la skill che cambia posto; una nuova prende quello del posto, un vuoto è spento
export function carryAutoCast(before, after, flags) {
  return after.map((id, i) => {
    if (!id) return false;
    const from = before.indexOf(id);
    return Boolean(flags[from >= 0 ? from : i]);
  });
}

// Catene del Maestro d'Armi: solo skill sbloccate della classe, senza doppioni, al massimo 3.
// Con meno di 2 restano come bozza ma non si eseguono
export function sanitizeCombos(data, classId, talents, level) {
  return Array.from({ length: CHAIN.count }, (_, i) => {
    const ids = Array.isArray(data?.[i]) ? data[i] : [];
    return [...new Set(ids)].filter((id) => isSkillUnlocked(talents, classId, id) && level >= (SKILL_BY_ID[id].unlockLevel || 1)).slice(0, CHAIN.max);
  });
}

export function syncLoadout(game) {
  game.skillCombos = sanitizeCombos(game.skillCombos, game.hero.classId, game.talents, game.hero.level);
  game.equippedSkills = sanitizeLoadout(game.equippedSkills, game.hero.classId, game.talents);
}
