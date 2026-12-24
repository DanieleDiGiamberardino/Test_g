import { CLASSES, getClass } from '../../data/config.js';
import { NAME_MAX } from '../../game/heroName.js';
import { SKILL_SVGS } from '../icons.js';
import { lobby, escapeHtml } from './lobbyState.js';

const BARS = { survival: 'Sopravvivenza', damage: 'Danno', area: 'Area', support: 'Supporto' };
const MAX_BAR = 5;

function classButton(cls) {
  const on = lobby.classId === cls.id;
  return `
    <button class="class-btn ${on ? 'on' : ''}" style="--cls:${cls.color}" data-action="lclass" data-arg="${cls.id}" aria-pressed="${on}">
      <strong>${cls.name}</strong><span>${cls.role}</span>
    </button>`;
}

export function createHtml() {
  const cls = getClass(lobby.classId);
  const bars = Object.entries(BARS).map(([key, label]) => `
    <li><span>${label}</span><div class="bar-track"><div class="bar-fill" style="width:${(cls.bars[key] / MAX_BAR) * 100}%;background:${cls.color}"></div></div></li>`).join('');
  const skills = cls.skills.map((s) => `
    <li><span class="skill-ico">${SKILL_SVGS[s.id] || ''}</span><div><strong>${s.key}. ${s.name}</strong><span>${s.desc}</span></div></li>`).join('');
  return `
    <header class="create-head"><h2>NUOVO EROE — Slot ${lobby.createSlot}</h2></header>
    <label class="name-field">Nome
      <input id="hero-name-input" maxlength="${NAME_MAX}" autocomplete="off" placeholder="${cls.name}" value="${escapeHtml(lobby.name)}" />
    </label>
    <div class="class-row">${Object.values(CLASSES).map(classButton).join('')}</div>
    <div class="create-body">
      <div class="create-preview">
        <canvas class="create-hero" width="220" height="220"></canvas>
        <p>${cls.desc}</p>
        <ul class="role-bars">${bars}</ul>
      </div>
      <div class="create-info">
        <ul class="create-skills">${skills}</ul>
        <h3>COMBO</h3>
        <ul class="create-combos">${cls.combos.map((c) => `<li>${c}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="create-actions">
      <button class="game-btn" data-action="lback">INDIETRO</button>
      <button class="game-btn btn-green" data-action="lcreate">CREA E GIOCA</button>
    </div>`;
}
