import { SKILLS } from '../../data/config.js';
import { getSkillCooldown, getSkillCost, getSkillLevel, getSkillPower } from '../../game/SkillSystem.js';
import { SKILL_SVGS } from '../icons.js';

function runeHtml(game, skill, v) {
  const on = game.skillVariants[skill.id] === v.id;
  return `
    <button class="choice ${on ? 'on' : ''}" data-action="rune" data-arg="${skill.id}:${v.id}" aria-pressed="${on}">
      <strong>${v.name}</strong><span>${v.desc}</span>
    </button>`;
}

export function skillTabHtml(game) {
  const rows = SKILLS.map((s) => {
    const bonus = game.hero.stats.skillBonus[s.id];
    const level = `Lv. ${getSkillLevel(game, s.id)}${bonus ? ` <em class="gear-bonus">(+${bonus} gear)</em>` : ''}`;
    const locked = game.hero.level < s.unlockLevel ? ` • si sblocca al Lv.${s.unlockLevel}` : '';
    return `
      <li>
        <header>
          <span class="skill-ico">${SKILL_SVGS[s.id]}</span>
          <div>
            <strong>${s.name} <small>${level}</small></strong>
            <span>${s.desc} Efficacia ${Math.round(getSkillPower(game, s.id) * 100)}% • ${getSkillCost(game, s.id)} Mana • ${getSkillCooldown(game, s.id).toFixed(1)}s${locked}</span>
          </div>
        </header>
        <div class="choices three">${s.variants.map((v) => runeHtml(game, s, v)).join('')}</div>
      </li>`;
  }).join('');
  return `<p class="hint">Scegli una runa per abilità: cambia come si comporta. I livelli extra arrivano dal gear.</p><ul class="skill-list">${rows}</ul>`;
}
