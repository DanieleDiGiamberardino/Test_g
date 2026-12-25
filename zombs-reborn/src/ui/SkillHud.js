import { $, setHtml, setText } from './dom.js';
import { skillIcon, UI_SVGS } from './icons.js';
import { formatNumber } from '../core/format.js';
import { SKILL_RANKS } from '../data/config.js';

// Sotto questa quota di HP la sfera pulsa
const LOW_HP = 0.25;
import { getSkillCost, getSkillCooldown, getSkillLevel, getVariant, getSkills } from '../game/SkillSystem.js';

const ratio = (value, max) => Math.max(0, Math.min(1, value / max));

function setLiquid(el, value) {
  el.style.height = `${value * 100}%`;
  el.classList.toggle('empty', value <= 0);
}

function renderOrbs(hero) {
  const { maxHp, maxMana } = hero.stats;
  const hp = ratio(hero.hp, maxHp);
  setLiquid($('orb-hp-fill'), hp);
  setLiquid($('orb-mana-fill'), ratio(hero.mana, maxMana));
  const orb = $('orb-hp');
  orb.classList.toggle('low', !hero.dead && hp < LOW_HP);
  orb.style.setProperty('--shield', ratio(hero.shield, maxHp));
  setText($('orb-hp-text'), `${formatNumber(Math.max(0, Math.ceil(hero.hp)))}/${formatNumber(maxHp)}`);
  setText($('orb-shield-text'), hero.shield > 0 ? `+${formatNumber(Math.ceil(hero.shield))}` : '');
  setText($('orb-mana-text'), `${Math.floor(hero.mana)}/${maxMana}`);
}

// Lampo quando una ricarica finisce; la classe si toglie e rimette per ripartire
function flashReady(btn, cooling) {
  if (cooling) {
    btn.dataset.cooling = '1';
    btn.classList.remove('ready');
  } else if (btn.dataset.cooling) {
    delete btn.dataset.cooling;
    btn.classList.add('ready');
  }
}

export function renderSkillHud(game) {
  const hero = game.hero;
  renderOrbs(hero);

  const list = getSkills(game);
  const costs = list.map((s) => getSkillCost(game, s.id));
  const levels = list.map((s) => getSkillLevel(game, s.id));
  const sig = `${hero.classId}|${hero.level}|${game.auto.enabled}|${costs.join(',')}|${levels.join(',')}|${Object.values(game.skillVariants).join(',')}|${game.skillAutoCast.join(',')}`;
  const bar = $('skill-bar');
  setHtml(bar, sig, () => {
    const skills = list.map((s, i) => {
      const locked = hero.level < s.unlockLevel;
      const bonus = hero.stats.skillBonus[s.id];
      const level = `Lv. ${levels[i]}${bonus ? ` (+${Math.min(SKILL_RANKS.maxGear, bonus)} gear)` : ''}`;
      const ultimate = levels[i] > SKILL_RANKS.softCap;
      const auto = game.skillAutoCast[i];
      const autoTip = `Auto-Cast: ${auto ? 'ON' : 'OFF'} — Clic destro o Alt+${s.key}`;
      // Badge e skill sono fratelli: un pulsante non può contenerne un altro
      return `
        <div class="skill-slot ${auto ? 'autocast' : ''}" data-slot="${i}">
          <button class="skill-btn ${locked ? 'locked' : ''}" data-action="cast" data-arg="${s.id}" title="${s.name} ${level} — ${getVariant(game, s.id).name}: ${getVariant(game, s.id).desc} (${costs[i]} Mana)&#10;${autoTip}">
            ${skillIcon(s.id)}
            <span class="skill-cd"></span>
            <span class="skill-cd-text"></span>
            <span class="keycap">${s.key}</span>
            ${levels[i] > 1 ? `<span class="skill-bonus ${ultimate ? 'ultimate' : ''}">${levels[i]}</span>` : ''}
            <span class="skill-cost">${locked ? `Lv.${s.unlockLevel}` : costs[i]}</span>
          </button>
          <button class="auto-badge" data-action="acast" data-arg="${i}" aria-pressed="${auto}" title="${autoTip}">${auto ? 'AUTO' : '○'}</button>
        </div>`;
    }).join('');
    return `${skills}
      <button class="skill-btn auto-btn ${game.auto.enabled ? 'on' : ''}" data-action="auto" title="Modalità AFK [F]">
        ${UI_SVGS.auto}<span class="keycap">F</span><span class="skill-cost">${game.auto.enabled ? 'AFK ON' : 'AFK'}</span>
      </button>`;
  });

  // I cooldown cambiano di continuo: si aggiornano via stile, senza ricreare il DOM
  list.forEach((s, i) => {
    const btn = bar.children[i].firstElementChild;
    const cd = game.skillCd[s.id];
    btn.style.setProperty('--cd', ratio(cd, getSkillCooldown(game, s.id)));
    flashReady(btn, cd > 0);
    setText(btn.querySelector('.skill-cd-text'), cd > 0 ? Math.ceil(cd) : '');
    btn.classList.toggle('no-mana', hero.level >= s.unlockLevel && hero.mana < costs[i]);
  });
}
