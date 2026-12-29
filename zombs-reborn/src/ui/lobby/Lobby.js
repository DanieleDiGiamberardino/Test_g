import { $, setHtml, show } from '../dom.js';
import { getClass } from '../../data/config.js';
import { listSlots, readIndex, readTrash } from '../../game/SlotStore.js';
import { lobby } from './lobbyState.js';
import { drawMedal, drawStage, nextFrame, stageHtml } from './HeroStage.js';
import { rosterHtml, slabHtml } from './RosterRail.js';
import { createHtml } from './HeroCreate.js';
import { difficultyHtml } from '../DifficultySelector.js';
import { isDifficultyUnlocked } from '../../game/DifficultySystem.js';

let slots = [];
let trash = null;

// La difficoltà dell'eroe selezionato: la scelta fatta qui, o quella salvata se ancora valida
function difficultyRow() {
  const hero = slots.find((h) => h.slot === lobby.selected && h.profile);
  if (!hero) return '';
  const wanted = lobby.difficulty[hero.slot] ?? hero.difficulty;
  const active = isDifficultyUnlocked(hero.profile, wanted) ? wanted : 'normal';
  return difficultyHtml(hero.profile, active, 'ldiff');
}

function listHtml() {
  const hero = slots.find((h) => h.slot === lobby.selected && !h.empty && !h.corrupted);
  const free = slots.find((h) => h.empty);
  const invite = free ? `
    <div class="stage-empty"><p>Nessun eroe risponde all’appello</p>
      <button class="game-btn btn-green" data-action="lnew" data-arg="${free.slot}">CREA IL TUO PRIMO EROE</button></div>` : ' ';
  return `
    ${stageHtml(hero ? '' : invite, hero && getClass(hero.classId).color)}
    <header class="title-head"><h1>LIGHTSHIRE</h1><div class="forge-divider"></div></header>
    ${rosterHtml(slots, trash)}
    ${hero ? slabHtml(hero, difficultyRow()) : ''}
    <div class="title-side left"><button class="game-btn" data-action="coopopen">DUO / TRIO ONLINE</button></div>
    ${hero ? '<button class="game-btn btn-green play-btn" data-action="lplay">GIOCA</button>' : '<button class="game-btn play-btn" data-action="lplay" disabled>GIOCA</button>'}
    <div class="title-side right"><button class="game-btn" data-action="settings">IMPOSTAZIONI</button></div>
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
  const selected = lobby.view === 'create' ? lobby.classId : slots.find((h) => h.slot === lobby.selected)?.classId;
  $('lobby').style.setProperty('--cls', selected ? getClass(selected).color : '#6b5a45');
  setHtml($('lobby'), sig, () => (lobby.view === 'create' ? createHtml() : listHtml()));
}

export function animateLobby(now) {
  const root = $('lobby');
  nextFrame();
  if (lobby.view === 'create') {
    drawStage(root.querySelector('canvas.stage-hero'), lobby.classId, {}, now);
    return;
  }
  const hero = slots.find((h) => h.slot === lobby.selected && !h.empty && !h.corrupted);
  if (hero) drawStage(root.querySelector('canvas.stage-hero'), hero.classId, hero, now);
  for (const canvas of root.querySelectorAll('canvas.lobby-hero')) {
    const slot = Number(canvas.dataset.slot);
    const h = slots.find((x) => x.slot === slot);
    if (h) drawMedal(canvas, h.classId, h, now, slot);
  }
}
