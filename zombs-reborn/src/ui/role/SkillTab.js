import { SKILLS, SKILL_MAX_LEVEL, getSkillUpgradeCost } from '../../data/config.js';
import { canUpgradeSkill, getSkillLevel, getSkillPower } from '../../game/SkillSystem.js';
import { SKILL_SVGS } from '../icons.js';

export function skillTabHtml(game) {
  const rows = SKILLS.map((s) => {
    const level = game.skillLevels[s.id];
    const max = level >= SKILL_MAX_LEVEL;
    const cost = getSkillUpgradeCost(level);
    const label = max ? 'MAX' : `${cost.gold}G${cost.fragments ? ` + ${cost.fragments}◆` : ''}`;
    const bonus = game.hero.stats.skillBonus[s.id];
    const shown = `Lv. ${getSkillLevel(game, s.id)}${bonus ? ` <em class="gear-bonus">(+${bonus})</em>` : ''}`;
    const locked = game.hero.level < s.unlockLevel ? ` • si sblocca al Lv.${s.unlockLevel}` : '';
    return `
      <li>
        <span class="skill-ico">${SKILL_SVGS[s.id]}</span>
        <div>
          <strong>${s.name} <small>${shown} • base ${level}/${SKILL_MAX_LEVEL}</small></strong>
          <span>${s.desc}</span>
          <span>Efficacia ${Math.round(getSkillPower(game, s.id) * 100)}%${locked}</span>
        </div>
        <button class="game-btn btn-gold" data-action="upgrade" data-arg="${s.id}" ${canUpgradeSkill(game, s.id) ? '' : 'disabled'}>${label}</button>
      </li>`;
  }).join('');
  return `<p class="hint">Potenzia le abilità con Oro e Frammenti.</p><ul class="skill-list">${rows}</ul>`;
}
