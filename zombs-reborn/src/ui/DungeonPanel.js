import { $, setHtml, show } from './dom.js';
import { DUNGEON, EXPEDITIONS, EXPEDITION_BY_ID, EXPEDITION_MODES, ITEM_SETS } from '../data/config.js';
import { isUnlocked, isCleared, canEnterDungeon } from '../game/DungeonSystem.js';
import { detailHtml, drawBossPreview } from './dungeon/DungeonDetail.js';
import { crestIcon } from './icons.js';

// Scelte di sola interfaccia: si azzerano alla chiusura, tranne la scheda
let mode = 'solo';
let selected = null;
let piece = null;

export function resetDungeonUi() {
  mode = 'solo';
  selected = null;
  piece = null;
}

export function selectDungeonMode(id) {
  mode = id;
  selected = null;
  piece = null;
}

export function selectExpedition(id) {
  selected = id;
  piece = null;
}

export function selectSetPiece(slot) {
  piece = piece === slot ? null : slot;
}

// Si apre sulla spedizione più avanzata già disponibile
function defaultSelection(game) {
  const list = EXPEDITIONS.filter((e) => e.mode === mode);
  return (list.findLast((e) => isUnlocked(game, e.id)) || list[0]).id;
}

export function expeditionState(game, id) {
  if (!isUnlocked(game, id)) return { key: 'locked', label: 'Bloccato' };
  return isCleared(game, id) ? { key: 'done', label: 'Completato ✓' } : { key: 'open', label: 'Disponibile' };
}

function rowHtml(game, e) {
  const state = expeditionState(game, e.id);
  return `
    <button class="drow ${e.id === selected ? 'on' : ''} ${state.key}" style="--theme:${e.theme.ring}" data-action="dsel" data-arg="${e.id}">
      <span class="dico">${crestIcon(e.id)}</span>
      <span class="dname"><strong>${e.name}</strong><small>Lv. ${e.level} • <em>${state.label}</em></small></span>
      <span class="dset">${ITEM_SETS[e.setId].name.replace(/^Set (del |dell’)/, '')}</span>
    </button>`;
}

function panelHtml(game) {
  const tabs = EXPEDITION_MODES.map((m) => `
    <button class="role-tab ${m.id === mode ? 'active' : ''}" data-action="dtab" data-arg="${m.id}">${m.name}</button>`).join('');
  const locked = game.hero.level < DUNGEON.unlockLevel
    ? `<p class="danger-badge">Le spedizioni si aprono al Lv. ${DUNGEON.unlockLevel}</p>` : '';
  return `
    <header><h2>SPEDIZIONI</h2>${game.net ? '' : '<button class="game-btn" data-action="coopopen">Duo / Trio Online</button>'}<button class="close-btn" data-action="battle">✕</button></header>
    <nav class="role-tabs">${tabs}</nav>
    ${locked}
    <div class="dungeon-columns">
      <div class="dlist">${EXPEDITIONS.filter((e) => e.mode === mode).map((e) => rowHtml(game, e)).join('')}</div>
      <div class="ddetail">${detailHtml(game, EXPEDITION_BY_ID[selected], { piece, state: expeditionState(game, selected) })}</div>
    </div>`;
}

export function renderDungeonPanel(game) {
  const el = $('dungeon-panel');
  const open = game.panel === 'dungeon';
  show(el, open);
  if (!open) {
    selected = null;
    piece = null;
    return;
  }
  if (game.dungeonPick) {
    ({ id: selected, mode } = EXPEDITION_BY_ID[game.dungeonPick]);
    piece = null;
    game.dungeonPick = null;
  }
  selected ??= defaultSelection(game);

  const owned = [...game.inventory, ...Object.values(game.equipped)]
    .filter((i) => i?.setId).map((i) => `${i.setId}:${i.slot}:${i.level}`).join();
  const sig = JSON.stringify([
    mode, selected, piece, game.hero.level, game.dungeonClears, game.dungeonRepeat,
    Boolean(game.dungeon), canEnterDungeon(game, selected), owned, game.hero.stats.cp,
  ]);
  // Il ridisegno non deve riportare le colonne in cima
  const scrolls = ['.dlist', '.ddetail-body'].map((s) => [s, el.querySelector(s)?.scrollTop || 0]);
  setHtml(el, sig, () => panelHtml(game));
  for (const [s, top] of scrolls) {
    const node = el.querySelector(s);
    if (node && node.scrollTop !== top) node.scrollTop = top;
  }
  drawBossPreview(el.querySelector('.boss-preview'), selected);
}
