import {
  ITEM_SLOTS, INVENTORY_SIZE, RARITIES, AUTO_SALVAGE_RARITIES, AFFIXES,
} from '../../data/config.js';
import { slotButton, percent, formatAffix } from './shared.js';
import { detailHtml } from './ItemDetail.js';

function statsHtml(s) {
  const rows = [
    ['Potenza (CP)', s.cp], ['HP', s.maxHp], ['Mana', s.maxMana],
    ['Attacco', s.attack], ['Difesa', s.defense], ['Critico', percent(s.crit)],
    ...Object.keys(AFFIXES).filter((k) => s[k] > 0).map((k) => [AFFIXES[k].name, formatAffix(k, s[k])]),
  ];
  return rows.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
}

function salvageFilters(game) {
  return AUTO_SALVAGE_RARITIES.map((id) => `
    <button class="filter-btn ${game.autoSalvage[id] ? 'on' : ''}" style="--rar:${RARITIES[id].color}" data-action="autosalvage" data-arg="${id}">
      ${game.autoSalvage[id] ? '☑' : '☐'} ${RARITIES[id].name}
    </button>`).join('');
}

export function inventoryTabHtml(game, selected) {
  const equipment = ITEM_SLOTS.map((slot) => `
    <div class="equip-cell">${slotButton(game.equipped[slot.id], slot.id, selected, game.enhance[slot.id])}<span>${slot.name}</span></div>`).join('');
  const grid = Array.from({ length: INVENTORY_SIZE }, (_, i) => slotButton(game.inventory[i], null, selected)).join('');

  return `
    <div class="role-body">
      <section>
        <div class="equip-grid">${equipment}</div>
        <ul class="stat-list">${statsHtml(game.hero.stats)}</ul>
      </section>
      <section>
        <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
        <div class="inv-grid">${grid}</div>
        <div class="salvage-bar"><span title="Set, Epici e Leggendari sono sempre protetti">Auto-Smonta:</span>${salvageFilters(game)}</div>
        <div class="item-detail">${detailHtml(game, selected)}</div>
      </section>
    </div>`;
}
