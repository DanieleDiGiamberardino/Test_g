import { $, setHtml, setText } from './dom.js';
import { SKILL_SVGS, UI_SVGS } from './icons.js';
import { formatNumber } from '../core/format.js';
import { getSkillCost, getSkillCooldown, getSkillLevel, getVariant, getSkills } from '../game/SkillSystem.js';

export function renderSkillHud(game) {
  const hero = game.hero;
  const { maxHp, maxMana } = hero.stats;
  $('orb-hp-fill').style.height = `${(Math.max(0, hero.hp) / maxHp) * 100}%`;
  $('orb-mana-fill').style.height = `${(hero.mana / maxMana) * 100}%`;
  setText($('orb-hp-text'), `${formatNumber(Math.ceil(hero.hp))}/${formatNumber(maxHp)}${hero.shield > 0 ? ` +${formatNumber(Math.ceil(hero.shield))}` : ''}`);
  setText($('orb-mana-text'), `${Math.floor(hero.mana)}/${maxMana}`);

  const list = getSkills(game);
  const costs = list.map((s) => getSkillCost(game, s.id));
  const levels = list.map((s) => getSkillLevel(game, s.id));
  const sig = `${hero.classId}|${hero.level}|${game.auto.enabled}|${costs.join(',')}|${levels.join(',')}|${Object.values(game.skillVariants).join(',')}`;
  const bar = $('skill-bar');
  setHtml(bar, sig, () => {
    const skills = list.map((s, i) => {
      const locked = hero.level < s.unlockLevel;
      const bonus = hero.stats.skillBonus[s.id];
      const level = `Lv. ${levels[i]}${bonus ? ` (+${bonus})` : ''}`;
      return `
        <button class="skill-btn ${locked ? 'locked' : ''}" data-action="cast" data-arg="${s.id}" title="${s.name} ${level} — ${getVariant(game, s.id).name}: ${getVariant(game, s.id).desc} (${costs[i]} Mana)">
          ${SKILL_SVGS[s.id]}
          <span class="skill-cd"></span>
          <span class="skill-cd-text"></span>
          <span class="keycap">${s.key}</span>
          ${bonus ? `<span class="skill-bonus">+${bonus}</span>` : ''}
          <span class="skill-cost">${locked ? `Lv.${s.unlockLevel}` : costs[i]}</span>
        </button>`;
    }).join('');
    return `${skills}
      <button class="skill-btn auto-btn ${game.auto.enabled ? 'on' : ''}" data-action="auto" title="Modalità AFK [F]">
        ${UI_SVGS.auto}<span class="keycap">F</span><span class="skill-cost">${game.auto.enabled ? 'AFK ON' : 'AFK'}</span>
      </button>`;
  });

  // I cooldown cambiano di continuo: si aggiornano via stile, senza ricreare il DOM
  list.forEach((s, i) => {
    const btn = bar.children[i];
    const cd = game.skillCd[s.id];
    btn.querySelector('.skill-cd').style.height = `${Math.min(100, (cd / getSkillCooldown(game, s.id)) * 100)}%`;
    setText(btn.querySelector('.skill-cd-text'), cd > 0 ? Math.ceil(cd) : '');
    btn.classList.toggle('no-mana', hero.level >= s.unlockLevel && hero.mana < costs[i]);
  });
}
