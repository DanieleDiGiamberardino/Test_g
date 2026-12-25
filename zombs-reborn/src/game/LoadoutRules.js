// Quali skill si possono montare e come si tiene valida la barra a 5 slot. Funzioni pure
import { CLASS_SKILLS, SKILL_BY_ID, SPEC_GATES, LOADOUT_SIZE, getClass } from '../data/config.js';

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

export function syncLoadout(game) {
  game.equippedSkills = sanitizeLoadout(game.equippedSkills, game.hero.classId, game.talents);
}
