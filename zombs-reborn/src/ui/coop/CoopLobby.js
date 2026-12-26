// Lobby Duo / Trio: scelta dell'eroe, crea o entra, stato del server. La stanza è in ReadyCheck.js
import { $, setHtml, show } from '../dom.js';
import { getClass } from '../../data/config.js';
import { listSlots } from '../../game/SlotStore.js';
import { formatCode } from '../../net/protocol.js';
import { escapeHtml } from '../lobby/lobbyState.js';
import { previewHtml } from './RoomPreview.js';
import { roomHtml } from './ReadyCheck.js';
import { serverHtml } from './ServerField.js';

export function heroChoices(coop, slots) {
  const playable = slots.filter((s) => !s.empty && !s.corrupted);
  if (!playable.length) return '<p class="coop-error">Crea prima un eroe in modalità Solo.</p>';
  return `<div class="coop-heroes">${playable.map((h) => `
    <button class="coop-hero ${coop.ui.slot === h.slot ? 'on' : ''}" style="--cls:${getClass(h.classId).color}" data-action="cslot" data-arg="${h.slot}" aria-pressed="${coop.ui.slot === h.slot}">
      <strong>${escapeHtml(h.name)}</strong><span>${getClass(h.classId).name} • Lv.${h.level}</span>
    </button>`).join('')}</div>`;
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
  const none = coop.ui.slot === null;
  return `
    ${heroChoices(coop, slots)}
    <div class="coop-actions">
      <button class="game-btn btn-green" data-action="ccreate" ${none ? 'disabled' : ''}>CREA STANZA</button>
      <span>oppure</span>
      <input id="coop-code" maxlength="7" autocomplete="off" spellcheck="false" placeholder="K7M-4R9" value="${coop.ui.code ? formatCode(coop.ui.code) : ''}" aria-label="Codice stanza">
      <button class="game-btn" data-action="cpreview">ANTEPRIMA</button>
    </div>`;
}

export function renderCoopLobby(coop) {
  const overlay = $('coop-overlay');
  const visible = coop.ui.open && !coop.playing();
  show(overlay, visible);
  if (!visible) return;
  const { ui, session } = coop;
  const slots = listSlots();
  const status = session?.status;
  const sig = JSON.stringify([ui.slot, ui.wake, ui.server, status, session?.error, session?.room, session?.you, slots.map((s) => [s.slot, s.level, s.name])]);
  setHtml($('coop-lobby'), sig, () => {
    let body = menuHtml(coop, slots);
    if (status === 'joined') body = roomHtml(session);
    else if (status === 'preview') body = previewHtml(coop, heroChoices(coop, slots));
    return `
      <h2>DUO / TRIO ONLINE</h2>
      ${body}
      ${statusHtml(coop)}
      ${status === 'joined' ? '' : serverHtml(ui)}
      <button class="game-btn" data-action="${status === 'joined' || status === 'preview' ? 'cexit' : 'cclose'}">${status === 'joined' ? 'ESCI DALLA STANZA' : 'INDIETRO'}</button>`;
  });
}
