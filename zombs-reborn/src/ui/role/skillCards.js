// Pezzi del Libro Abilità: la barra a 5 posti, la scheda della skill scelta e il catalogo
import { SKILL_BY_ID } from '../../data/config.js';
import { getSkillCooldown, getSkillCost, getSkills } from '../../game/SkillSystem.js';
import { getGearSkillBonus, getSkillEffectiveness } from '../../game/SkillScaling.js';
import { skillIcon, UI_SVGS } from '../icons.js';
import { buildUi } from '../buildState.js';
import { isOpen, requirementText } from '../SkillTooltip.js';

const gearBadge = (game, id) => {
  const gear = getGearSkillBonus(game, id);
  return gear ? `<em class="gear-badge">+${gear}</em>` : '';
};

export function loadoutBar(game) {
  const cells = getSkills(game).map((s, i) => {
    const auto = game.skillAutoCast[i];
    return `
      <div class="load-slot ${buildUi.skillSlot === i ? 'selected' : ''}" data-drop="slot:${i}">
        <button class="load-btn" data-action="lslot" data-arg="${i}" aria-pressed="${buildUi.skillSlot === i}" aria-label="Posto ${i + 1}: ${s ? s.name : 'vuoto'}" ${s ? `data-tip="skill:${s.id}"` : ''} ${s && !game.dungeon ? `data-drag="slot:${i}"` : ''}>
          ${s ? `${skillIcon(s.id)}${gearBadge(game, s.id)}` : '<span class="load-empty">+</span>'}
          <span class="keycap">${i + 1}</span>
        </button>
        <span class="load-name">${s ? s.name : 'Vuoto'}</span>
        <button class="load-auto ${auto ? 'on' : ''}" data-action="acast" data-arg="${i}" aria-pressed="${auto}">Auto ${auto ? 'ON' : 'OFF'}</button>
      </div>`;
  }).join('');
  const remove = game.dungeon ? '' : '<div class="load-remove" data-drop="remove">Trascina le abilità sui posti o nelle Combo • lascia qui per toglierle</div>';
  return `<div class="load-bar" data-drop="bar">${cells}</div>${remove}`;
}

export function skillDetail(game) {
  const id = game.equippedSkills[buildUi.skillSlot];
  if (!id) return '<p class="hint load-hint">Posto vuoto: scegli una skill dal catalogo qui sotto.</p>';
  const s = SKILL_BY_ID[id];
  const locked = isOpen(game, s) ? '' : ` • si sblocca al Lv. ${s.unlockLevel}`;
  return `
    <ul class="skill-list"><li class="skill-card">
      <header>
        <span class="skill-ico">${skillIcon(id)}</span>
        <div>
          <strong>${s.name} ${gearBadge(game, id)}</strong>
          <span>${s.desc} Efficacia ${Math.round(getSkillEffectiveness(game, id) * 100)}% • ${getSkillCost(game, id)} Mana • ${getSkillCooldown(game, id).toFixed(1)}s${locked}</span>
        </div>
      </header>
    </li></ul>`;
}

// Un clic monta la skill nel posto selezionato
export function catalogGroup(game, title, color, skills) {
  const chips = skills.map((s) => {
    // Le Base si possono montare anche prima del livello: il lancio resta chiuso
    const mountable = !s.spec || isOpen(game, s);
    const at = game.equippedSkills.indexOf(s.id);
    return `
      <button class="skill-chip ${mountable ? '' : 'locked'} ${at >= 0 ? 'mounted' : ''}" data-action="lequip" data-arg="${s.id}" data-tip="skill:${s.id}" ${mountable && !game.dungeon ? `data-drag="skill:${s.id}"` : 'aria-disabled="true"'}>
        <span class="chip-ico">${skillIcon(s.id)}</span>
        <b>${s.name}</b>
        <small>${mountable ? (at >= 0 ? `Posto ${at + 1}` : (s.tier ? `T${s.tier}` : requirementText(game, s))) : `<i class="chip-lock">${UI_SVGS.lock}</i>${requirementText(game, s)}`}</small>
      </button>`;
  }).join('');
  return `<section class="skill-group" style="--branch:${color}"><h3>${title}</h3><div class="skill-chips">${chips}</div></section>`;
}
