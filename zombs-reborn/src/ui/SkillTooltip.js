// Tooltip di una skill (Talenti e Libro Abilità) e testo del requisito per sbloccarla
import { SKILL_BY_ID, SPEC_GATES, getClass } from '../data/config.js';
import { isSkillUnlocked, branchPoints } from '../game/LoadoutRules.js';
import { getSkillCooldown, getSkillCost } from '../game/SkillSystem.js';

export const skillBranch = (game, skill) => getClass(game.hero.classId).talents.branches.find((b) => b.id === skill.spec);

export function requirementText(game, skill) {
  if (!skill.spec) return `Base • Lv. ${skill.unlockLevel}`;
  const { name } = skillBranch(game, skill);
  if (skill.tier === 5) return `Keystone di ${name}`;
  const need = SPEC_GATES[skill.tier - 1];
  return `${need} ${need === 1 ? 'punto' : 'punti'} in ${name} (hai ${branchPoints(game.talents, game.hero.classId, skill.spec)})`;
}

export const isOpen = (game, skill) => (skill.spec
  ? isSkillUnlocked(game.talents, game.hero.classId, skill.id)
  : game.hero.level >= skill.unlockLevel);

export function skillTooltip(game, id) {
  const skill = SKILL_BY_ID[id];
  if (!skill) return null;
  const open = isOpen(game, skill);
  const slot = game.equippedSkills.indexOf(id);
  return `<div class="tip-box" style="--branch:${skill.spec ? skillBranch(game, skill).color : 'var(--gold)'}">
    <strong>${skill.name}${skill.tier ? ` — T${skill.tier}` : ''}</strong>
    <span>${skill.desc}</span>
    <small>${getSkillCost(game, id)} Mana • ${getSkillCooldown(game, id).toFixed(1)}s</small>
    <small class="${open ? 'ok' : 'ko'}">${open ? (slot >= 0 ? `Montata nel posto ${slot + 1}` : 'Sbloccata: montala dal tab Skill') : requirementText(game, skill)}</small>
  </div>`;
}
