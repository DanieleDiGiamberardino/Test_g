import { $, setHtml, setText } from './dom.js';
import { SKILL_SVGS, UI_SVGS } from './icons.js';
import { SKILLS } from '../data/config.js';

export function renderSkillHud(game) {
  const hero = game.hero;
  const { maxHp, maxMana } = hero.stats;
  $('orb-hp-fill').style.height = `${(Math.max(0, hero.hp) / maxHp) * 100}%`;
  $('orb-mana-fill').style.height = `${(hero.mana / maxMana) * 100}%`;
  setText($('orb-hp-text'), `${Math.ceil(hero.hp)}/${maxHp}`);
  setText($('orb-mana-text'), `${Math.floor(hero.mana)}/${maxMana}`);

  const sig = `${hero.level}|${game.auto.enabled}`;
  const bar = $('skill-bar');
  setHtml(bar, sig, () => {
    const skills = SKILLS.map((s) => {
      const locked = hero.level < s.unlockLevel;
      return `
        <button class="skill-btn ${locked ? 'locked' : ''}" data-action="cast" data-arg="${s.id}" title="${s.name}: ${s.desc} (${s.mana} Mana)">
          ${SKILL_SVGS[s.id]}
          <span class="skill-cd"></span>
          <span class="skill-cd-text"></span>
          <span class="keycap">${s.key}</span>
          <span class="skill-cost">${locked ? `Lv.${s.unlockLevel}` : s.mana}</span>
        </button>`;
    }).join('');
    return `${skills}
      <button class="skill-btn auto-btn ${game.auto.enabled ? 'on' : ''}" data-action="auto" title="Modalità AFK [F]">
        ${UI_SVGS.auto}<span class="keycap">F</span><span class="skill-cost">${game.auto.enabled ? 'AFK ON' : 'AFK'}</span>
      </button>`;
  });

  // I cooldown cambiano di continuo: si aggiornano via stile, senza ricreare il DOM
  SKILLS.forEach((s, i) => {
    const btn = bar.children[i];
    const cd = game.skillCd[s.id];
    btn.querySelector('.skill-cd').style.height = `${Math.min(100, (cd / s.cooldown) * 100)}%`;
    setText(btn.querySelector('.skill-cd-text'), cd > 0 ? Math.ceil(cd) : '');
    btn.classList.toggle('no-mana', hero.level >= s.unlockLevel && hero.mana < s.mana);
  });
}
