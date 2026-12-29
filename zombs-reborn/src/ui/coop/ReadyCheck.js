// La stanza: codice, squadra, scelte del Leader, pronto e countdown
import { formatCode } from '../../net/protocol.js';
import { EXPEDITIONS, DIFFICULTIES, ZONES } from '../../data/config.js';
import { activityText, playersHtml, synergyText } from './roomSummary.js';

const chip = (on, action, arg, label, enabled = true) => `
  <button class="coop-chip forge-tab ${on ? 'on' : ''}" data-action="${action}" data-arg="${arg}" ${enabled ? '' : 'disabled'} aria-pressed="${on}">${label}</button>`;

function leaderHtml({ settings, unlocked }) {
  const dungeon = settings.activity === 'dungeon';
  const targets = dungeon
    ? EXPEDITIONS.map((e) => chip(settings.expedition === e.id, 'cexp', e.id, `${e.name} <small>Lv.${e.level}</small>`, unlocked.expeditions.includes(e.id)))
    : Object.values(ZONES).map((z) => chip(settings.zone === z.id, 'czone', z.id, z.name, (unlocked.zones || []).includes(z.id)));
  return `
    <div class="coop-row acts">${chip(!dungeon, 'cactivity', 'campaign', 'Campagna')}${chip(dungeon, 'cactivity', 'dungeon', 'Spedizione')}</div>
    <div class="coop-row targets">${targets.join('')}</div>
    <h3>DIFFICOLTÀ</h3>
    <div class="coop-row diffs">${DIFFICULTIES.map((d) => chip(settings.difficulty === d.id, 'cdiff', d.id, d.name, unlocked.difficulties.includes(d.id))).join('')}</div>`;
}

export function roomHtml(session, status) {
  const { room, you } = session;
  const me = room.players.find((p) => p.id === you);
  const leader = you === room.leader;
  const alone = room.players.length < 2;
  return `
    <div class="coop-plaque forge-iron">
      <p class="coop-code" aria-label="Codice stanza">${formatCode(room.code)}</p>
      <button class="game-btn btn-gold" data-action="ccopy">Copia Link</button>
      ${leader ? '<button class="game-btn" data-action="cregen">Rigenera Codice</button>' : ''}
      <button class="game-btn" data-action="role" title="Equip, talenti, skill e preset [C]">PERSONAGGIO [C]</button>
    </div>
    ${playersHtml(room, you)}
    <section class="hero-slab forge-plate coop-goal">
      <h3>META DELLA SQUADRA</h3>
      ${leader ? leaderHtml(room) : `<p class="coop-activity forge-parch">${activityText(room.settings)}</p><p class="hint">Sceglie il Leader.</p>`}
      <div class="forge-divider"></div>
      <p class="hint">${alone ? 'Servono almeno 2 giocatori: condividi il link.' : synergyText(room.players)}</p>
      ${status}
    </section>
    ${room.state === 'countdown' ? `<p class="coop-countdown forge-seal" aria-live="assertive">${room.countdown}</p>` : ''}
    <button class="game-btn play-btn ${me?.ready ? '' : 'btn-green'}" data-action="cready">${me?.ready ? 'NON PRONTO' : 'PRONTO'}</button>`;
}
