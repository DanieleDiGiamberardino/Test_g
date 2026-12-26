// Riepilogo di fine spedizione: il loot è già accreditato e salvato quando compare
import { $, setHtml, setText, show } from './dom.js';
import { itemIcon } from './icons.js';
import { RARITIES, RARITY_ORDER, MASTERY } from '../data/config.js';
import { formatNumber } from '../core/format.js';
import { STAT_LABELS, formatStat, affixText } from './role/shared.js';
import { findInferiorItems } from '../game/BatchInventorySystem.js';
import { findOwnedItem } from '../game/InventorySystem.js';
import { sendButtons, sendSignature } from './coop/SendButtons.js';

let selected = null;

export function selectDrop(uid) {
  selected = selected === uid ? null : uid;
}

export function inferiorDrops(game) {
  const run = new Set(game.dungeonSummary?.drops.map((d) => d.item.uid));
  return findInferiorItems(game).filter((uid) => run.has(uid));
}

// Set, Leggendario, Epico, Raro
const rank = ({ item }) => (item.setId ? 100 : 0) + RARITY_ORDER.indexOf(item.rarity);

function status(game, drop) {
  if (drop.salvaged) return 'Auto-Riciclato';
  const item = findOwnedItem(game, drop.item.uid);
  if (!item) return game.drops.some((d) => d.item?.uid === drop.item.uid) ? 'A terra' : 'Ceduto';
  if (!game.inventory.includes(item)) return 'Equipaggiato';
  return item.locked ? '🔒 Nello zaino' : 'Nello zaino';
}

function cardHtml(game, drop) {
  const { item } = drop;
  const live = drop.salvaged ? null : findOwnedItem(game, item.uid);
  const bag = live && game.inventory.includes(live);
  const open = selected === item.uid;
  const stats = Object.entries(item.stats).map(([k, v]) => `${STAT_LABELS[k]} ${formatStat(k, v)}`);
  const affixes = item.affixes.map((a) => affixText(a));
  const actions = open && live ? `
    <span class="sum-actions">
      ${bag ? `<button class="game-btn" data-action="sumequip" data-arg="${item.uid}">Equipaggia</button>` : ''}
      <button class="game-btn" data-action="sumlock" data-arg="${item.uid}">${live.locked ? 'Sblocca' : 'Lucchetto'}</button>
      ${bag && !live.locked ? `<button class="game-btn btn-red" data-action="sumrecycle" data-arg="${item.uid}">Ricicla</button>` : ''}
      ${bag ? sendButtons(game, live) : ''}
    </span>` : '';
  return `
    <div class="sum-card ${open ? 'open' : ''} ${drop.salvaged ? 'salvaged' : ''}" style="--color:${RARITIES[item.rarity].color}">
      <button class="sum-head" data-action="sumsel" data-arg="${item.uid}">
        <span class="sum-ico">${itemIcon(item, game.hero.classId)}</span>
        <span class="sum-name"><strong>${item.name}</strong><small>${RARITIES[item.rarity].name} • ${status(game, drop)}</small></span>
        ${drop.upgrade ? '<span class="sum-up">▲ Upgrade</span>' : ''}
      </button>
      ${open ? `<p class="sum-stats">${[...stats, ...affixes].join(' • ') || 'Reliquia'}</p>` : ''}
      ${actions}
    </div>`;
}

function causeText({ cause }) {
  const reason = cause.reason === 'TEMPO SCADUTO' ? 'Tempo scaduto'
    : cause.hit ? `Colpo letale: ${cause.hit.label} (${formatNumber(cause.hit.damage)})` : 'Sei caduto';
  const cp = `CP ${formatNumber(cause.cp)} / soglia AFK sicura ${formatNumber(cause.safeCp)}`;
  return `${reason} • ${cp}${cause.wasAfk ? ' • in AFK: Ripeti fermato' : ''}`;
}

function html(game, s) {
  const { stats, totals } = s;
  const badge = s.won
    ? (s.mastery ? `<span class="sum-badge on">★ Maestria Attiva +${MASTERY.bonus * 100}%</span>` : '<span class="sum-badge">Maestria non ottenuta</span>')
    : `<span class="sum-badge lost">${causeText(s)}</span>`;
  const kpi = [
    ['Tempo', `${Math.floor(stats.time)}s`], ['Attivo', `${Math.round(stats.ratio * 100)}%`],
    ['Perfette / Parate', `${stats.perfectDodges} / ${stats.parries}`], ['Stagger / Interr.', `${stats.breaks} / ${stats.interrupts}`],
    ['Danno evitato', formatNumber(stats.avoided)], ['Oro', formatNumber(totals.gold)],
    ['XP', formatNumber(totals.xp)], ['◆', formatNumber(totals.fragments)],
    ...(totals.sigils ? [['Sigilli', `+${totals.sigils}`]] : []),
  ].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('');
  const drops = [...s.drops].sort((a, b) => rank(b) - rank(a)).map((d) => cardHtml(game, d)).join('');
  const inferior = inferiorDrops(game).length;
  const repeat = game.rerun
    ? '<button class="game-btn btn-gold" data-action="sumstop">Annulla (<span class="sum-count"></span>s)</button>'
    : '<button class="game-btn btn-green" data-action="sumrepeat">Ripeti Dungeon</button>';
  return `
    <header class="sum-header ${s.won ? 'won' : 'lost'}"><h2>${s.won ? 'VITTORIA' : 'SCONFITTA'}</h2><div><strong>${s.name}</strong>${badge}</div></header>
    <section class="sum-kpi">${kpi}</section>
    <section class="sum-loot">${drops || `<p class="hint">${s.cause?.sack ? 'Il bottino nel sacco è andato perduto.' : 'Nessun bottino.'} Nessuna perdita di equipaggiamento o XP.</p>`}</section>
    <footer class="sum-foot">
      <button class="game-btn" data-action="sumclean" ${inferior ? '' : 'disabled'}>Ricicla Inferiori (${inferior})</button>
      <button class="game-btn" data-action="sumauto">Auto-Equip</button>
      ${repeat}
      <button class="game-btn" data-action="sumclose">Torna al Villaggio</button>
    </footer>`;
}

export function renderDungeonSummary(game) {
  const summary = game.inMenu || game.dungeon ? null : game.dungeonSummary;
  show($('summary-overlay'), Boolean(summary));
  if (!summary) {
    selected = null;
    return;
  }
  const el = $('summary-modal');
  const owned = [...game.inventory, ...Object.values(game.equipped)].map((i) => (i ? `${i.uid}${i.locked ? 'L' : ''}` : '')).join();
  const scroll = el.querySelector('.sum-loot')?.scrollTop || 0;
  if (setHtml(el, `${game.hero.classId}|${summary.seq}|${selected}|${Boolean(game.rerun)}|${owned}|${sendSignature(game)}`, () => html(game, summary))) {
    el.querySelector('.sum-loot').scrollTop = scroll;
  }
  const count = el.querySelector('.sum-count');
  if (count && game.rerun) setText(count, Math.ceil(game.rerun.timer));
}
