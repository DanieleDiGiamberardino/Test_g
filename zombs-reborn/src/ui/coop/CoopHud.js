// HUD di squadra sopra quello normale: pillola stanza, card, cariche Revive, bersaglio del Boss, a terra
import { $, setHtml, setText, show } from '../dom.js';
import { REVIVE } from '../../data/config.js';
import { formatCode } from '../../net/protocol.js';
import { renderAllyCards } from './AllyCards.js';

const SYNC = { mentor: 'Mentore', sidekick: 'Sidekick' };

const quality = (ms) => (ms < 90 ? 'good' : ms < 170 ? 'fair' : 'bad');

// Una sola riga: codice, ping, badge solo se il Level Sync è attivo, Esci
function renderPill(game) {
  const { net } = game;
  const rtt = Math.round(net.rtt / 10) * 10;
  const lost = net.status !== 'joined';
  const el = $('coop-pill');
  show(el, true);
  setHtml(el, [net.room.code, rtt, lost, game.sync].join('|'), () => `
    <button class="pill-code" data-action="ccopy" title="Copia il link">${formatCode(net.room.code)}</button>
    <span class="pill-ping ${lost ? 'bad' : quality(rtt)}" title="Ping">● ${lost ? '…' : `${rtt}ms`}</span>
    ${SYNC[game.sync] ? `<span class="pill-sync ${game.sync}" title="Level Sync">${SYNC[game.sync]}</span>` : ''}
    <button class="pill-btn" data-action="cexit" title="Esci dalla stanza">Esci</button>`);
}

function renderRevive(game) {
  const el = $('coop-revive');
  show(el, Boolean(game.dungeon));
  if (game.dungeon) setText(el, `✚ ${game.squad.charges} rianimazion${game.squad.charges === 1 ? 'e' : 'i'}`);
}

function renderBossTarget(game) {
  const el = $('boss-target');
  const id = game.boss?.targetId;
  const name = id === game.youId ? 'TE' : game.allies.get(id)?.name;
  show(el, Boolean(game.boss && name));
  if (name) setText(el, `⌖ Bersaglio: ${name}`);
}

function renderDown(game) {
  const { down } = game;
  if (!down) return;
  const el = $('death-note');
  show(el, true);
  const camp = !game.dungeon ? ` • [R] torna al Campo` : '';
  setText(el, down.progress > 0 ? `Ti stanno rianimando… ${Math.round(down.progress * 100)}%`
    : down.out ? 'Fuori combattimento: aspetta la fine della spedizione' : `A TERRA${game.dungeon ? ` — ${down.bleed}s` : ` — Campo dopo ${REVIVE.campDelay}s`}${camp}`);
}

export function renderCoopHud(game) {
  const active = Boolean(game.net && game.allies);
  if (!active) {
    for (const id of ['coop-pill', 'coop-allies', 'coop-revive', 'boss-target']) show($(id), false);
    return;
  }
  renderPill(game);
  renderAllyCards(game);
  renderRevive(game);
  renderBossTarget(game);
  renderDown(game);
}
