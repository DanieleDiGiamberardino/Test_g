// Prima di entrare: chi c'è, cosa si gioca e con quale eroe
import { formatCode } from '../../net/protocol.js';
import { ROOM_SIZE } from '../../data/config.js';
import { activityText, playersHtml, STATES } from './roomSummary.js';

export function previewHtml(coop, choices, status) {
  const { room } = coop.session;
  const leader = room.players.find((p) => p.id === room.leader);
  const blocked = room.expedition ? 'Spedizione in corso: si entra quando tornano in Campagna.' : room.players.length >= ROOM_SIZE ? 'La stanza è piena (3/3).' : '';
  return `
    <div class="coop-plaque forge-iron">
      <p class="coop-code" aria-label="Codice stanza">${formatCode(room.code)}</p>
      <p>Leader <b>${leader?.name || '—'}</b> • ${room.players.length}/${ROOM_SIZE} • ${STATES[room.state]}</p>
    </div>
    ${playersHtml(room, null)}
    <section class="hero-slab forge-plate coop-pick">
      <p class="coop-activity forge-parch">${activityText(room.settings)}</p>
      ${blocked ? `<p class="coop-error">${blocked}</p>` : `<h3>CON QUALE EROE?</h3>${choices}`}
      ${status}
    </section>
    ${blocked ? '' : `<button class="game-btn btn-green play-btn" data-action="cjoin" ${coop.ui.slot === null ? 'disabled' : ''}>ENTRA NELLA STANZA</button>`}`;
}
