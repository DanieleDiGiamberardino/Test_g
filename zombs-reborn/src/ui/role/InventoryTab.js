import {
  ITEM_SLOTS, INVENTORY_SIZE, RARITIES, AUTO_SALVAGE_RARITIES, GEAR_PRESETS,
} from '../../data/config.js';
import { isUpgrade, getSellableCommons, getSellValue } from '../../game/InventorySystem.js';
import { slotButton } from './shared.js';
import { formatNumber } from '../../core/format.js';

// Disposizione del paperdoll: tre slot per lato
const LEFT_SLOTS = ['helm', 'armor', 'pants'];
const RIGHT_SLOTS = ['weapon', 'ring', 'boots'];

function dollColumn(game, ids) {
  const cells = ids.map((id) => {
    const name = ITEM_SLOTS.find((s) => s.id === id).name;
    const button = slotButton(game.equipped[id], id, { classId: game.hero.classId, selected: game.overlay?.uid, enhanceLevel: game.enhance[id] });
    return `<div class="equip-cell">${button}<span>${name}</span></div>`;
  }).join('');
  return `<div class="doll-column">${cells}</div>`;
}

// La Reliquia sta al centro, sotto l'eroe: lo stesso spazio da entrambi i lati
function relicCell(game) {
  const button = slotButton(game.equipped.relic, 'relic', { classId: game.hero.classId, selected: game.overlay?.uid });
  return `<div class="equip-cell relic-cell">${button}<span>Reliquia</span></div>`;
}

function presetsHtml(game) {
  return GEAR_PRESETS.map((name, i) => `
    <div class="preset">
      <button class="game-btn" data-action="papply" data-arg="${i}" ${game.presets[i] ? '' : 'disabled'} title="Indossa il preset">${name}</button>
      <button class="preset-save" data-action="psave" data-arg="${i}" title="Salva l’equipaggiamento attuale in ${name}">Salva</button>
    </div>`).join('');
}

function salvageFilters(game) {
  return AUTO_SALVAGE_RARITIES.map((id) => `
    <button class="filter-btn ${game.autoSalvage[id] ? 'on' : ''}" style="--rar:${RARITIES[id].color}" data-action="autosalvage" data-arg="${id}">
      ${game.autoSalvage[id] ? '☑' : '☐'} ${RARITIES[id].name}
    </button>`).join('');
}

export function inventoryTabHtml(game) {
  const grid = Array.from({ length: INVENTORY_SIZE }, (_, i) => {
    const item = game.inventory[i];
    return slotButton(item, null, { classId: game.hero.classId, selected: game.overlay?.uid, upgrade: Boolean(item) && isUpgrade(game, item) });
  }).join('');
  const commons = getSellableCommons(game);
  const value = commons.reduce((sum, i) => sum + getSellValue(i), 0);

  return `
    <div class="paperdoll">
      ${dollColumn(game, LEFT_SLOTS)}
      <div class="doll-center">
        <button class="game-btn" data-action="stats">STATS</button>
        <canvas class="hero-preview" width="170" height="170"></canvas>
        <span class="cp">CP <b>${formatNumber(game.hero.stats.cp)}</b></span>
        ${relicCell(game)}
      </div>
      ${dollColumn(game, RIGHT_SLOTS)}
    </div>
    <div class="preset-bar">${presetsHtml(game)}</div>
    <div class="bag-head">
      <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
      <div class="salvage-bar">
        <span title="Set, Leggendari e oggetti bloccati sono sempre protetti">Auto-Smonta:</span>${salvageFilters(game)}
        <button class="game-btn btn-gold" data-action="sellcommons" ${commons.length ? '' : 'disabled'}>Vendi Comuni${commons.length ? ` (${value}G)` : ''}</button>
      </div>
    </div>
    <div class="inv-grid">${grid}</div>`;
}
