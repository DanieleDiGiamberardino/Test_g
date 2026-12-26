// Prima di entrare: chi c'è, cosa si gioca e con quale eroe
import { formatCode } from '../../net/protocol.js';
import { ROOM_SIZE } from '../../data/config.js';
import { activityText, playersHtml, STATES } from './roomSummary.js';

export function previewHtml(coop, choices) {
  const { room } = coop.session;
  const leader = room.players.find((p) => p.id === room.leader);
  const blocked = room.expedition ? 'Spedizione in corso: si entra quando tornano in Campagna.' : room.players.length >= ROOM_SIZE ? 'La stanza è piena (3/3).' : '';
  return `
    <p class="coop-code">${formatCode(room.code)}</p>
    <p>Leader <b>${leader?.name || '—'}</b> • ${activityText(room.settings)} • ${room.players.length}/${ROOM_SIZE} • ${STATES[room.state]}</p>
    ${playersHtml(room, null)}
    ${blocked ? `<p class="coop-error">${blocked}</p>` : `${choices}
    <button class="game-btn btn-green" data-action="cjoin" ${coop.ui.slot === null ? 'disabled' : ''}>ENTRA NELLA STANZA</button>`}`;
}
