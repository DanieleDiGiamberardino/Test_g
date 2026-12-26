// La stanza: codice, squadra, scelte del Leader, pronto e countdown
import { formatCode } from '../../net/protocol.js';
import { EXPEDITIONS, DIFFICULTIES, ZONES } from '../../data/config.js';
import { activityText, playersHtml, synergyText } from './roomSummary.js';

const chip = (on, action, arg, label, enabled = true) => `
  <button class="coop-chip ${on ? 'on' : ''}" data-action="${action}" data-arg="${arg}" ${enabled ? '' : 'disabled'} aria-pressed="${on}">${label}</button>`;

function leaderHtml({ settings, unlocked }) {
  const dungeon = settings.activity === 'dungeon';
  const targets = dungeon
    ? EXPEDITIONS.map((e) => chip(settings.expedition === e.id, 'cexp', e.id, `${e.name} <small>Lv.${e.level}</small>`, unlocked.expeditions.includes(e.id)))
    : Object.values(ZONES).map((z) => chip(settings.zone === z.id, 'czone', z.id, z.name, (unlocked.zones || []).includes(z.id)));
  return `
    <div class="coop-row">${chip(!dungeon, 'cactivity', 'campaign', 'Campagna')}${chip(dungeon, 'cactivity', 'dungeon', 'Spedizione')}
      <span></span>${DIFFICULTIES.map((d) => chip(settings.difficulty === d.id, 'cdiff', d.id, d.name, unlocked.difficulties.includes(d.id))).join('')}</div>
    <div class="coop-row targets">${targets.join('')}</div>`;
}

export function roomHtml(session) {
  const { room, you } = session;
  const me = room.players.find((p) => p.id === you);
  const leader = you === room.leader;
  return `
    <div class="coop-row">
      <p class="coop-code">${formatCode(room.code)}</p>
      <button class="game-btn" data-action="ccopy">Copia Link</button>
      <button class="game-btn" data-action="role" title="Equip, talenti, skill e preset [C]">PERSONAGGIO [C]</button>
      ${leader ? '<button class="game-btn" data-action="cregen">Rigenera Codice</button>' : ''}
    </div>
    ${leader ? leaderHtml(room) : `<p>${activityText(room.settings)}</p>`}
    ${playersHtml(room, you)}
    <p class="hint">${synergyText(room.players)}</p>
    ${room.state === 'countdown'
    ? `<p class="coop-countdown" aria-live="assertive">${room.countdown}</p>`
    : room.players.length < 2 ? '<p class="hint">Servono almeno 2 giocatori: condividi il link.</p>' : ''}
    <button class="game-btn ${me?.ready ? '' : 'btn-green'}" data-action="cready">${me?.ready ? 'NON PRONTO' : 'PRONTO'}</button>`;
}
