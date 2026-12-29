// Le quattro placche del roster e la lastra dell'eroe scelto
import { getClass } from '../../data/config.js';
import { formatNumber } from '../../core/format.js';
import { classCrest } from '../icons/classCrests.js';
import { lobby, escapeHtml } from './lobbyState.js';

function emptyPlate(slot, trash) {
  return `
    <li class="hero-card forge-iron empty ${trash ? 'undo' : ''}">
      <button class="hero-new" data-action="lnew" data-arg="${slot}"><b>+</b>Crea Eroe</button>
      ${trash ? `<button class="link-btn" data-action="lundel" data-arg="${slot}">Ripristina ${escapeHtml(trash.name)} (${trash.className} Lv.${trash.level})</button>` : ''}
    </li>`;
}

export function deleteRow(slot) {
  if (lobby.confirm !== slot) return `<button class="link-btn" data-action="ldel" data-arg="${slot}">Elimina</button>`;
  return `
    <div class="confirm-row">
      <span>Perdi equipaggiamento, zaino e progressi. Baule e Campo Base restano. Si può ripristinare solo l’ultimo eroe eliminato.</span>
      <button class="game-btn btn-red" data-action="ldelok" data-arg="${slot}">SÌ, ELIMINA</button>
      <button class="game-btn" data-action="ldelno">No</button>
    </div>`;
}

function plate(h) {
  if (h.corrupted) {
    return `
      <li class="hero-card forge-iron broken ${lobby.confirm === h.slot ? 'asking' : ''}">
        <strong>Salvataggio illeggibile</strong>
        <p>Lo slot ${h.slot} non viene modificato finché non lo elimini.</p>
        ${deleteRow(h.slot)}
      </li>`;
  }
  const cls = getClass(h.classId);
  const on = lobby.selected === h.slot;
  return `
    <li class="hero-card forge-iron ${on ? 'on' : ''}" style="--cls:${cls.color}">
      <button class="hero-pick" data-action="lsel" data-arg="${h.slot}" aria-pressed="${on}">
        <span class="forge-medal"><canvas class="lobby-hero" data-slot="${h.slot}" width="68" height="68"></canvas></span>
        <span class="hero-tag"><strong>${escapeHtml(h.name)}</strong><span>${cls.name} • Lv.${h.level}</span></span>
        ${classCrest(cls.id)}
      </button>
    </li>`;
}

export const rosterHtml = (slots, trash) => `<ul class="hero-cards">${slots.map((h) => (h.empty ? emptyPlate(h.slot, trash) : plate(h))).join('')}</ul>`;

export function slabHtml(h, difficulty) {
  const cls = getClass(h.classId);
  const head = `${classCrest(cls.id)}<h2>${escapeHtml(h.name)}</h2>`;
  if (lobby.confirm === h.slot) return `<section class="hero-slab forge-plate">${head}<div class="forge-divider"></div>${deleteRow(h.slot)}</section>`;
  return `
    <section class="hero-slab forge-plate">
      ${head}
      <span class="hero-class">${cls.name} • ${cls.role}</span>
      <div class="forge-divider"></div>
      <dl class="hero-facts">
        <div><dt>Livello</dt><dd>${h.level}</dd></div>
        <div><dt>CP</dt><dd>${h.cp === null ? '—' : formatNumber(h.cp)}</dd></div>
        <div class="wide"><dt>Si trova a</dt><dd>${h.zone}</dd></div>
      </dl>
      ${difficulty}
      ${deleteRow(h.slot)}
    </section>`;
}
