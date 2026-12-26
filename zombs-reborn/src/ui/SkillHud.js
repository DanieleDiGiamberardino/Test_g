import { $, setHtml, setText } from './dom.js';
import { skillIcon, UI_SVGS } from './icons.js';
import { formatNumber, formatShort } from '../core/format.js';
import { getGearSkillBonus } from '../game/SkillScaling.js';
import { getSkillCost, getSkillCooldown, getSkills } from '../game/SkillSystem.js';

// Sotto questa quota di HP la sfera pulsa
const LOW_HP = 0.25;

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
  const hpText = `${formatShort(Math.max(0, Math.ceil(hero.hp)))}/${formatShort(maxHp)}`;
  setText($('orb-hp-text'), hpText);
  $('orb-hp-text').classList.toggle('long', hpText.length > 10);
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

function emptySlot(i) {
  return `
    <div class="skill-slot empty" data-slot="${i}" data-drop="slot:${i}">
      <button class="skill-btn empty-btn" data-action="skillbook" data-arg="${i}" title="Posto vuoto: apri il Libro Abilità">+<span class="keycap">${i + 1}</span></button>
    </div>`;
}

function slotHtml(game, s, i, cost, bonus) {
  const locked = game.hero.level < (s.unlockLevel || 1);
  const auto = game.skillAutoCast[i];
  const autoTip = `Auto-Cast: ${auto ? 'ON' : 'OFF'} — Clic destro o Alt+${i + 1}`;
  const gear = bonus ? ` (+${bonus} gear)` : '';
  // Badge e skill sono fratelli: un pulsante non può contenerne un altro
  return `
    <div class="skill-slot ${auto ? 'autocast' : ''}" data-slot="${i}" data-drop="slot:${i}">
      <button class="skill-btn ${locked ? 'locked' : ''}" data-action="cast" data-arg="${s.id}" data-drag="slot:${i}" title="${s.name}${gear}: ${s.desc} (${cost} Mana)&#10;${autoTip}">
        ${skillIcon(s.id)}
        <span class="skill-cd"></span>
        <span class="skill-cd-text"></span>
        <span class="keycap">${i + 1}</span>
        ${bonus ? `<span class="skill-bonus">+${bonus}</span>` : ''}
        <span class="skill-cost">${locked ? `Lv.${s.unlockLevel}` : cost}</span>
      </button>
      <button class="auto-badge" data-action="acast" data-arg="${i}" aria-pressed="${auto}" title="${autoTip}">${auto ? 'AUTO' : '○'}</button>
    </div>`;
}

export function renderSkillHud(game) {
  const hero = game.hero;
  renderOrbs(hero);

  const list = getSkills(game);
  const costs = list.map((s) => (s ? getSkillCost(game, s.id) : 0));
  const bonuses = list.map((s) => (s ? getGearSkillBonus(game, s.id) : 0));
  const sig = `${hero.classId}|${hero.level}|${game.equippedSkills.join(',')}|${costs.join(',')}|${bonuses.join(',')}|${game.skillAutoCast.join(',')}`;
  const bar = $('skill-bar');
  setHtml(bar, sig, () => list.map((s, i) => (s ? slotHtml(game, s, i, costs[i], bonuses[i]) : emptySlot(i))).join(''));

  const afk = $('afk-btn');
  setHtml(afk, String(game.auto.enabled), () => `${UI_SVGS.auto}<span class="keycap">F</span><small>AFK</small>`);
  afk.classList.toggle('on', game.auto.enabled);

  // I cooldown cambiano di continuo: si aggiornano via stile, senza ricreare il DOM
  list.forEach((s, i) => {
    // Durante un trascinamento la barra può essere ancora quella di prima
    const btn = bar.children[i]?.firstElementChild;
    if (!s || !btn?.querySelector('.skill-cd-text')) return;
    const cd = game.skillCd[s.id];
    btn.style.setProperty('--cd', ratio(cd, getSkillCooldown(game, s.id)));
    flashReady(btn, cd > 0);
    setText(btn.querySelector('.skill-cd-text'), cd > 0 ? Math.ceil(cd) : '');
    btn.classList.toggle('no-mana', hero.level >= (s.unlockLevel || 1) && hero.mana < costs[i]);
  });
}
