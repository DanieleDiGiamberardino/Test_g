// Finestra del Campo Base: una scheda per stazione, con il suo potenziamento in testa
import { $, setHtml, show, scopeTag } from '../dom.js';
import { STATIONS, FACILITIES, WARMTH } from '../../data/camp.js';
import { STATION_MAX } from '../../game/AccountStore.js';
import { stationLevel, upgradeCost, canUpgradeStation, warmthBonus } from '../../game/CampSystem.js';
import { formatNumber } from '../../core/format.js';
import { forgeHtml } from './ForgePanel.js';
import { altarHtml } from './AltarPanel.js';
import { boardHtml } from './BoardPanel.js';
import { bountySig } from '../BountyList.js';
import { stableHtml } from './StablePanel.js';

const pc = (v) => `${Math.round(v * 1000) / 10}%`;
const bonusText = (level) => `+${pc(warmthBonus(level).xpPct)} XP • +${pc(warmthBonus(level).goldPct)} Oro`;

const NEXT = {
  fire: (level) => `Lv. ${level + 1}: ${bonusText(level + 1)}`,
  forge: () => 'Più probabilità di Epico, Leggendario e Set',
  board: () => 'Più Sigilli e casse migliori',
  altar: (level) => (level === 1 ? 'Sblocca le Benedizioni del Campo' : 'Benedizioni più forti'),
};

// Cosa vale per tutti gli eroi e cosa solo per quello in gioco: [account, eroe]
const SHARED = {
  fire: ['livello e Sigilli', 'Calore'],
  forge: ['livello e Sigilli', 'Enhance, oggetti e Oro'],
  board: ['livello e Sigilli', 'Taglie e Forziere'],
  altar: ['livello e Sigilli', 'Benedizione e Reliquie'],
  stable: ['cavalcature e Sigilli', 'requisito per comprare, Oro e destriero scelto'],
};
const scopeHtml = (id) => `<p class="station-scope">${scopeTag('account')} ${SHARED[id][0]} ${scopeTag('hero')} ${SHARED[id][1]}</p>`;

function upgradeHtml(game, id) {
  const level = stationLevel(game, id);
  const cost = upgradeCost(game, id);
  const action = cost ? `
    <button class="game-btn btn-gold" data-action="campup" data-arg="${id}" ${canUpgradeStation(game, id) ? '' : 'disabled'}>
      <strong>POTENZIA</strong><small>${formatNumber(cost.gold)} Oro + ${cost.sigils} Sigilli</small>
    </button>` : '<button class="game-btn" disabled>MAX</button>';
  return `
    <div class="station-head">
      <div><strong>${STATIONS[id].name} • Lv. ${level}/${STATION_MAX}</strong>
      <span>${cost ? NEXT[id](level) : 'Stazione al massimo'}</span></div>
      ${action}
    </div>`;
}

const fireHtml = (game) => `
  <p>Calore del Falò: <b>${bonusText(stationLevel(game, 'fire'))}</b> per ${WARMTH.duration / 60} minuti.</p>
  <p class="hint">Il tempo scorre solo fuori dal villaggio. Basta fermarsi accanto al fuoco, cliccarlo o premere E.</p>`;

const BODIES = { fire: fireHtml, forge: forgeHtml, board: boardHtml, altar: altarHtml, stable: stableHtml };

export function renderCampPanel(game) {
  const el = $('camp-panel');
  const open = game.panel === 'camp' && !game.inMenu;
  show(el, open);
  if (!open) return;
  const id = BODIES[game.campTab] ? game.campTab : 'fire';
  const sig = JSON.stringify([
    id, game.forgeTab, game.camp, id === 'stable' && game.bestiary, game.gold, game.fragments, game.hero.level, game.hero.stats.cp,
    game.inventory.map((i) => `${i.uid}:${i.grade || 0}`), game.equipped, game.enhance, id === 'board' && bountySig(game),
  ]);
  const scroll = el.dataset.tab === id ? el.querySelector('.camp-body')?.scrollTop || 0 : 0;
  const redrawn = setHtml(el, sig, () => `
    <header><h2>CAMPO BASE</h2><span class="camp-wallet">${formatNumber(game.gold)} Oro • ${formatNumber(game.fragments)} ◆ • ${game.camp.sigils} Sigilli</span><button class="close-btn" data-action="battle">✕</button></header>
    <nav class="role-tabs">${Object.entries({ ...STATIONS, ...FACILITIES }).map(([key, s]) => `<button class="role-tab ${key === id ? 'active' : ''}" data-action="campopen" data-arg="${key}">${s.short}</button>`).join('')}</nav>
    <div class="camp-body">${STATIONS[id] ? upgradeHtml(game, id) : ''}${scopeHtml(id)}${BODIES[id](game)}</div>`);
  el.dataset.tab = id;
  if (redrawn) el.querySelector('.camp-body').scrollTop = scroll;
}
