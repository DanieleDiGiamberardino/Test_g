// Lobby Duo / Trio: scelta dell'eroe, crea o entra, stato del server. La stanza è in ReadyCheck.js
import { $, setHtml, show } from '../dom.js';
import { getClass } from '../../data/config.js';
import { listSlots } from '../../game/SlotStore.js';
import { formatCode } from '../../net/protocol.js';
import { decodeLook } from '../../game/Appearance.js';
import { classCrest } from '../icons/classCrests.js';
import { escapeHtml } from '../lobby/lobbyState.js';
import { drawMedal, drawStage, drawStation, nextFrame, stageHtml } from '../lobby/HeroStage.js';
import { previewHtml } from './RoomPreview.js';
import { roomHtml } from './ReadyCheck.js';
import { serverHtml } from './ServerField.js';

const playable = (slots) => slots.filter((s) => !s.empty && !s.corrupted);

export function heroChoices(coop, slots) {
  const heroes = playable(slots);
  if (!heroes.length) return '<p class="coop-error coop-none">Crea prima un eroe in modalità Solo.</p>';
  return `<ul class="hero-cards coop-heroes">${heroes.map((h) => {
    const cls = getClass(h.classId);
    const on = coop.ui.slot === h.slot;
    return `
    <li class="hero-card forge-iron ${on ? 'on' : ''}" style="--cls:${cls.color}">
      <button class="hero-pick coop-hero ${on ? 'on' : ''}" data-action="cslot" data-arg="${h.slot}" aria-pressed="${on}">
        <span class="forge-medal"><canvas class="lobby-hero" data-slot="${h.slot}" width="68" height="68"></canvas></span>
        <span class="hero-tag"><strong>${escapeHtml(h.name)}</strong><span>${cls.name} • Lv.${h.level}</span></span>
        ${classCrest(cls.id)}
      </button>
    </li>`;
  }).join('')}</ul>`;
}

const WAKE = {
  checking: 'Contatto il server…',
  waking: 'Avvio server in corso, attendi ~30–50 s…',
  ready: 'Server pronto.',
  offline: 'Server offline o irraggiungibile.',
};

function statusHtml(coop) {
  const { ui, session } = coop;
  const error = session?.error?.message;
  const link = session?.status === 'connecting' ? 'Connessione…' : session?.status === 'reconnecting' ? 'Riconnessione…' : '';
  return `
    <p class="coop-status ${ui.wake}">${ui.wake === 'waking' ? '<i class="coop-spin"></i>' : ''}${link || WAKE[ui.wake] || ''}
      ${ui.wake === 'offline' ? '<button class="link-btn" data-action="cretry">Riprova</button>' : ''}</p>
    ${error ? `<p class="coop-error">${error}</p>` : ''}`;
}

function menuHtml(coop, slots) {
  const hero = playable(slots).find((h) => h.slot === coop.ui.slot);
  return `
    ${stageHtml(hero ? '' : ' ', hero && getClass(hero.classId).color)}
    ${heroChoices(coop, slots)}
    <section class="hero-slab forge-plate coop-join">
      <h3>ENTRA CON UN CODICE</h3>
      <input id="coop-code" maxlength="7" autocomplete="off" spellcheck="false" placeholder="K7M-4R9" value="${coop.ui.code ? formatCode(coop.ui.code) : ''}" aria-label="Codice stanza">
      <button class="game-btn" data-action="cpreview">ANTEPRIMA</button>
      <div class="forge-divider"></div>
      <p>Oppure crea una stanza: riceverai un codice e un link da mandare a chi gioca con te.</p>
      ${statusHtml(coop)}
      ${serverHtml(coop.ui)}
    </section>
    <button class="game-btn btn-green play-btn" data-action="ccreate" ${coop.ui.slot === null ? 'disabled' : ''}>CREA STANZA</button>`;
}

let slots = [];

export function renderCoopLobby(coop) {
  const overlay = $('coop-overlay');
  const visible = coop.ui.open && !coop.playing();
  show(overlay, visible);
  if (!visible) return;
  const { ui, session } = coop;
  slots = listSlots();
  const status = session?.status;
  const sig = JSON.stringify([ui.slot, ui.wake, ui.server, status, session?.error, session?.room, session?.you, slots.map((s) => [s.slot, s.level, s.name])]);
  setHtml($('coop-lobby'), sig, () => {
    const inside = status === 'joined';
    let body = '';
    if (inside) body = roomHtml(session, statusHtml(coop));
    else if (status === 'preview') body = previewHtml(coop, heroChoices(coop, slots), statusHtml(coop));
    else body = menuHtml(coop, slots);
    return `
      ${inside || status === 'preview' ? '<div class="chamber"></div>' : ''}
      <header class="coop-title"><h2>DUO / TRIO ONLINE</h2></header>
      ${body}
      <button class="game-btn coop-back" data-action="${inside || status === 'preview' ? 'cexit' : 'cclose'}">${inside ? 'ESCI DALLA STANZA' : 'INDIETRO'}</button>`;
  });
}

// L'aspetto decodificato resta lo stesso oggetto finché non cambia: è la chiave degli sprite dell'eroe
const looks = new Map();
function lookOf({ id, classId, look }) {
  const sig = `${classId}:${JSON.stringify(look)}`;
  let entry = looks.get(id);
  if (entry?.sig !== sig) looks.set(id, entry = { sig, look: decodeLook(classId, look) });
  return entry.look;
}

// Ritratti della lobby: si disegnano anche in stanza, dove il gioco non è più nel menu
export function animateCoop(coop, now) {
  const root = $('coop-lobby');
  nextFrame();
  const bySlot = (slot) => slots.find((h) => h.slot === slot && h.classId);
  const hero = bySlot(coop.ui.slot);
  if (hero) drawStage(root.querySelector('canvas.stage-hero'), hero.classId, hero, now);
  for (const canvas of root.querySelectorAll('canvas.lobby-hero')) {
    const h = bySlot(Number(canvas.dataset.slot));
    if (h) drawMedal(canvas, h.classId, h, now, h.slot);
  }
  for (const canvas of root.querySelectorAll('canvas.coop-figure')) {
    const player = coop.session?.room?.players.find((p) => String(p.id) === canvas.dataset.player);
    if (player) drawStation(canvas, player.classId, lookOf(player), now);
  }
}
