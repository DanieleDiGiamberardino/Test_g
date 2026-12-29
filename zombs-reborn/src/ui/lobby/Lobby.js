import { $, setHtml, show } from '../dom.js';
import { getClass } from '../../data/config.js';
import { listSlots, readIndex, readTrash } from '../../game/SlotStore.js';
import { formatNumber } from '../../core/format.js';
import { drawClassPreview } from '../HeroPreview.js';
import { lobby, escapeHtml } from './lobbyState.js';
import { createHtml } from './HeroCreate.js';
import { difficultyHtml } from '../DifficultySelector.js';
import { isDifficultyUnlocked } from '../../game/DifficultySystem.js';

let slots = [];
let trash = null;

function emptyCard(slot) {
  return `
    <li class="hero-card empty">
      <button class="hero-new" data-action="lnew" data-arg="${slot}"><b>+</b>Nuovo Eroe</button>
      ${trash ? `<button class="link-btn" data-action="lundel" data-arg="${slot}">Ripristina ${escapeHtml(trash.name)} (${trash.className} Lv.${trash.level})</button>` : ''}
    </li>`;
}

function deleteRow(slot) {
  if (lobby.confirm !== slot) return `<button class="link-btn" data-action="ldel" data-arg="${slot}">Elimina</button>`;
  return `
    <div class="confirm-row">
      <span>Perdi equipaggiamento, zaino e progressi. Baule e Campo Base restano. Si può ripristinare solo l’ultimo eroe eliminato.</span>
      <button class="game-btn btn-red" data-action="ldelok" data-arg="${slot}">SÌ, ELIMINA</button>
      <button class="game-btn" data-action="ldelno">No</button>
    </div>`;
}

function heroCard(h) {
  if (h.corrupted) {
    return `
      <li class="hero-card broken">
        <strong>Salvataggio illeggibile</strong>
        <p>Lo slot ${h.slot} non viene modificato finché non lo elimini.</p>
        ${deleteRow(h.slot)}
      </li>`;
  }
  const cls = getClass(h.classId);
  const on = lobby.selected === h.slot;
  return `
    <li class="hero-card ${on ? 'on' : ''}" style="--cls:${cls.color}">
      <button class="hero-pick" data-action="lsel" data-arg="${h.slot}" aria-pressed="${on}">
        <canvas class="lobby-hero" data-slot="${h.slot}" width="150" height="130"></canvas>
        <strong>${escapeHtml(h.name)}</strong>
        <span class="hero-class">${cls.name} • Lv.${h.level}</span>
        <span>CP <b>${h.cp === null ? '—' : formatNumber(h.cp)}</b></span>
        <span class="hint">${h.zone}</span>
      </button>
      ${deleteRow(h.slot)}
    </li>`;
}

// La difficoltà dell'eroe selezionato: la scelta fatta qui, o quella salvata se ancora valida
function difficultyRow() {
  const hero = slots.find((h) => h.slot === lobby.selected && h.profile);
  if (!hero) return '';
  const wanted = lobby.difficulty[hero.slot] ?? hero.difficulty;
  const active = isDifficultyUnlocked(hero.profile, wanted) ? wanted : 'normal';
  return difficultyHtml(hero.profile, active, 'ldiff');
}

function listHtml() {
  const canPlay = slots.some((h) => h.slot === lobby.selected && !h.empty && !h.corrupted);
  return `
    <h1>LIGHTSHIRE</h1>
    <div class="mode-bar">
      <button class="mode on" aria-pressed="true">Solo</button>
      <button class="mode" data-action="coopopen">Duo / Trio Online</button>
      <button class="mode" data-action="settings">⚙ Impostazioni</button>
    </div>
    <ul class="hero-cards">${slots.map((h) => (h.empty ? emptyCard(h.slot) : heroCard(h))).join('')}</ul>
    ${difficultyRow()}
    <button class="game-btn btn-green play-btn" data-action="lplay" ${canPlay ? '' : 'disabled'}>GIOCA</button>
    <div class="menu-keys">
      <span><b>WASD</b> Muovi</span><span><b>Clic</b> Attacca / Raccogli / Parla</span><span><b>1-5</b> Abilità</span>
      <span><b>F</b> AFK</span><span><b>C</b> Role</span><span><b>J</b> Quest</span><span><b>M</b> Mappa</span>
      <span><b>N</b> Viaggio</span><span><b>G</b> Dungeon</span><span><b>P</b> Pausa</span><span><b>U</b> Audio</span>
    </div>`;
}

// Selezione di partenza: l'ultimo eroe giocato, o il primo disponibile
function ensureSelection() {
  const playable = slots.filter((h) => !h.empty && !h.corrupted);
  if (playable.some((h) => h.slot === lobby.selected)) return;
  const active = readIndex()?.active;
  lobby.selected = (playable.find((h) => h.slot === active) || playable[0])?.slot ?? null;
}

export function renderLobby(game) {
  show($('lobby-overlay'), game.inMenu);
  if (!game.inMenu) return;
  slots = listSlots();
  trash = readTrash();
  ensureSelection();
  const summary = slots.map(({ equipped, enhance, transmog, ...rest }) => rest);
  // Il nome digitato non entra nella firma: ridisegnare a ogni tasto perderebbe il cursore
  const sig = JSON.stringify([lobby.view, lobby.selected, lobby.confirm, lobby.createSlot, lobby.classId, lobby.difficulty, summary, trash?.name, trash?.level]);
  setHtml($('lobby'), sig, () => (lobby.view === 'create' ? createHtml() : listHtml()));
}

export function animateLobby(now) {
  for (const canvas of $('lobby').querySelectorAll('canvas.lobby-hero')) {
    const hero = slots.find((h) => h.slot === Number(canvas.dataset.slot));
    if (hero) drawClassPreview(canvas, hero.classId, hero, now, { scale: 1.4, lift: -19 });
  }
  drawClassPreview($('lobby').querySelector('canvas.create-hero'), lobby.classId, {}, now, { scale: 2.6, lift: -30 });
}
