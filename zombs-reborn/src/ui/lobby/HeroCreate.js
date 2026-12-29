import { CLASSES, getClass } from '../../data/config.js';
import { NAME_MAX } from '../../game/heroName.js';
import { skillIcon } from '../icons.js';
import { classCrest } from '../icons/classCrests.js';
import { stageHtml } from './HeroStage.js';
import { lobby, escapeHtml } from './lobbyState.js';

const BARS = { survival: 'Sopravvivenza', damage: 'Danno', area: 'Area', support: 'Supporto' };
const MAX_BAR = 5;

function classButton(cls) {
  const on = lobby.classId === cls.id;
  return `
    <button class="class-btn ${on ? 'on' : ''}" style="--cls:${cls.color}" data-action="lclass" data-arg="${cls.id}" aria-pressed="${on}">
      ${classCrest(cls.id)}<strong>${cls.name}</strong><span>${cls.role}</span>
    </button>`;
}

const notches = (value) => Array.from({ length: MAX_BAR }, (_, i) => `<i class="${i < value ? 'on' : ''}"></i>`).join('');

export function createHtml() {
  const cls = getClass(lobby.classId);
  const bars = Object.entries(BARS).map(([key, label]) => `
    <li><span>${label}</span><div class="role-notches" role="img" aria-label="${cls.bars[key]} su ${MAX_BAR}">${notches(cls.bars[key])}</div></li>`).join('');
  const skills = cls.skills.map((s, i) => `
    <li><span class="skill-ico forge-socket">${skillIcon(s.id)}</span><div><strong>${i + 1}. ${s.name}</strong><span>${s.desc}</span></div></li>`).join('');
  return `
    ${stageHtml('', cls.color)}
    <header class="create-title"><h2>NUOVO EROE — Slot ${lobby.createSlot}</h2><div class="forge-divider"></div></header>
    <div class="class-row">${Object.values(CLASSES).map(classButton).join('')}</div>
    <section class="create-slab forge-plate">
      <p>${cls.desc}</p>
      <ul class="role-bars">${bars}</ul>
      <div class="forge-divider"></div>
      <ul class="create-skills">${skills}</ul>
      <ul class="create-combos forge-parch"><h3>COMBO</h3>${cls.combos.map((c) => `<li>${c}</li>`).join('')}</ul>
    </section>
    <label class="name-field forge-iron">Nome
      <input id="hero-name-input" maxlength="${NAME_MAX}" autocomplete="off" placeholder="${cls.name}" value="${escapeHtml(lobby.name)}" />
    </label>
    <button class="game-btn create-back" data-action="lback">INDIETRO</button>
    <button class="game-btn btn-green create-go" data-action="lcreate">CREA E GIOCA</button>`;
}
