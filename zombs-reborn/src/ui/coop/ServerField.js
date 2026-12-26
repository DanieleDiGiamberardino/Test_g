// Indirizzo del server personalizzato, chiuso di default (test da PC o tunnel)
import { escapeHtml } from '../lobby/lobbyState.js';

export const serverHtml = (ui) => `
  <details class="coop-server" ${ui.custom ? 'open' : ''}>
    <summary>Server avanzato${ui.custom ? ' (personalizzato)' : ''}</summary>
    <div>
      <input id="coop-server" value="${escapeHtml(ui.server)}" spellcheck="false" autocomplete="off" aria-label="Indirizzo del server">
      <button class="game-btn" data-action="cserver">Usa</button>
      <button class="link-btn" data-action="cserverreset">Predefinito</button>
    </div>
  </details>`;
