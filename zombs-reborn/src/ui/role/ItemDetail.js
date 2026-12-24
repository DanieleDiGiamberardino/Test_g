import { RARITIES, ITEM_SETS, INVENTORY_SIZE, AFFIXES } from '../../data/config.js';
import { getSellValue, getItemPower } from '../../game/InventorySystem.js';
import { isReforgeable, getReforgeCost, canReforge } from '../../game/ReforgeSystem.js';
import { scaledStats, getSetCounts } from '../../game/BonusSystem.js';
import { STAT_LABELS, formatStat, formatAffix, itemColor } from './shared.js';

function row(label, shown, diff, shownDiff) {
  const delta = Math.abs(diff) > 0.0001
    ? `<em class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : '−'}${shownDiff}</em>`
    : '';
  return `<li><span>${label}</span><b>${shown}</b>${delta}</li>`;
}

// Stat base, già potenziate dallo slot, con differenza rispetto all'equipaggiato
function statRows(game, item, current) {
  const level = game.enhance[item.slot];
  const mine = scaledStats(item, level);
  const theirs = current ? scaledStats(current, level) : {};
  return [...new Set([...Object.keys(mine), ...Object.keys(theirs)])].map((k) => {
    const value = mine[k] || 0;
    const diff = current === null ? 0 : value - (theirs[k] || 0);
    return row(STAT_LABELS[k], formatStat(k, value), diff, formatStat(k, Math.abs(diff)));
  }).join('');
}

function affixRows(item, current) {
  const toMap = (i) => Object.fromEntries((i?.affixes || []).map((a) => [a.key, a.value]));
  const mine = toMap(item);
  const theirs = toMap(current);
  return Object.keys(AFFIXES).filter((k) => mine[k] || theirs[k]).map((k) => {
    const value = mine[k] || 0;
    const diff = current === null ? 0 : value - (theirs[k] || 0);
    return row(AFFIXES[k].name, value ? formatAffix(k, value) : '—', diff, formatAffix(k, Math.abs(diff)));
  }).join('');
}

function setHtmlBlock(game, item, equipped) {
  const set = ITEM_SETS[item.setId];
  if (!set) return '';
  const total = Object.keys(set.pieces).length;
  const count = getSetCounts(game.equipped)[set.id] || 0;
  const after = equipped ? count : getSetCounts({ ...game.equipped, [item.slot]: item })[set.id] || 0;
  const preview = after !== count ? ` → ${after}/${total} se equipaggiato` : '';
  const bonuses = set.bonuses.map((b) => `<li class="${count >= b.count ? 'on' : ''}">(${b.count} pezzi) ${b.desc}</li>`).join('');
  return `<div class="set-box"><strong>${set.name} — ${count}/${total} attivo${preview}</strong><ul>${bonuses}</ul></div>`;
}

const affixText = (a) => `${AFFIXES[a.key].name} ${formatAffix(a.key, a.value)}`;

function reforgeHtml(game, item) {
  if (!isReforgeable(item)) return '';
  const cost = getReforgeCost(item);
  const state = item.reforge;
  const rows = item.affixes.map((a, i) => {
    const locked = state && state.index !== i;
    const button = locked
      ? '<small>🔒 bloccato</small>'
      : `<button class="game-btn btn-gold" data-action="reforge" data-arg="${item.uid}:${i}" ${canReforge(game, item, i) ? '' : 'disabled'}>${cost.gold}G + ${cost.fragments}◆</button>`;
    return `<li class="${locked ? 'locked' : ''}"><span>${affixText(a)}</span>${button}</li>`;
  }).join('');
  const choice = state?.pending
    ? `<div class="reforge-choice">
         <span>Nuovo affisso: <b>${affixText(state.pending)}</b></span>
         <button class="game-btn btn-green" data-action="rkeep" data-arg="${item.uid}">TIENI NUOVO</button>
         <button class="game-btn" data-action="rdiscard" data-arg="${item.uid}">TIENI VECCHIO</button>
       </div>`
    : '';
  const hint = state ? 'Solo questo affisso resta riforgiabile.' : 'La prima riforgia blocca gli altri affissi.';
  return `<div class="reforge-box"><strong>RIFORGIA</strong><small class="hint">${hint}</small><ul>${rows}</ul>${choice}</div>`;
}

export function detailHtml(game, selected) {
  const equippedItem = Object.values(game.equipped).find((i) => i?.uid === selected);
  const item = equippedItem || game.inventory.find((i) => i.uid === selected);
  if (!item) return '<p class="hint">Seleziona un oggetto.</p>';

  const rar = RARITIES[item.rarity];
  // `null` = nessun confronto (oggetto già equipaggiato)
  const current = equippedItem ? null : game.equipped[item.slot] || { stats: {}, affixes: [] };
  const plus = game.enhance[item.slot] ? ` • Slot +${game.enhance[item.slot]}` : '';
  const affixes = affixRows(item, current);

  const actions = equippedItem
    ? `<button class="game-btn" data-action="unequip" data-arg="${item.slot}" ${game.inventory.length >= INVENTORY_SIZE ? 'disabled title="Zaino pieno"' : ''}>RIMUOVI</button>`
    : `<button class="game-btn btn-green" data-action="equip" data-arg="${item.uid}">EQUIPAGGIA</button>
       <button class="game-btn btn-gold" data-action="sell" data-arg="${item.uid}">VENDI ${getSellValue(item)}G</button>
       <button class="game-btn" data-action="salvage" data-arg="${item.uid}">SMONTA ${rar.fragments}◆</button>`;

  return `
    <strong style="color:${itemColor(item)}">${item.name}</strong>
    <span class="hint">${rar.name} • Lv.${item.level} • Potenza ${getItemPower(item)}${plus}${equippedItem ? ' • Equipaggiato' : ''}</span>
    <ul class="stat-list">${statRows(game, item, current)}</ul>
    ${affixes ? `<ul class="stat-list affix-list">${affixes}</ul>` : ''}
    ${setHtmlBlock(game, item, Boolean(equippedItem))}
    ${reforgeHtml(game, item)}
    <div class="detail-actions">${actions}</div>`;
}
