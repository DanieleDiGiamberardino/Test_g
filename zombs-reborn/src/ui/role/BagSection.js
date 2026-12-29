// Zaino: azioni, barra di selezione e griglia
import { INVENTORY_SIZE, RARITIES, AUTO_SALVAGE_RARITIES } from '../../data/config.js';
import { isUpgrade } from '../../game/InventorySystem.js';
import { planAutoEquip } from '../../game/AutoEquipSystem.js';
import { getSelection, previewBatch } from '../../game/BatchInventorySystem.js';
import { slotButton } from './shared.js';
import { formatNumber } from '../../core/format.js';

function salvageFilters(game) {
  return AUTO_SALVAGE_RARITIES.map((id) => `
    <button class="filter-btn ${game.autoSalvage[id] ? 'on' : ''}" style="--rar:${RARITIES[id].color}" data-action="autosalvage" data-arg="${id}">
      ${game.autoSalvage[id] ? '☑' : '☐'} ${RARITIES[id].name}
    </button>`).join('');
}

const toggle = (action, on, label, title) => `
  <button class="check-btn ${on ? 'on' : ''}" data-action="${action}" aria-pressed="${on}" title="${title}">${on ? '☑' : '☐'} ${label}</button>`;

function toolsHtml(game) {
  const busy = game.batch || !game.inventory.length ? 'disabled' : '';
  const upgrades = planAutoEquip(game).changes.length;
  return `
    <div class="bag-tools">
      <button class="game-btn btn-green" data-action="autoequip" ${upgrades ? '' : 'disabled title="Nessun miglioramento nello zaino"'}>Auto-Equip</button>
      <button class="game-btn bag-select" data-action="bstart" ${busy}>Seleziona Inferiori</button>
      <button class="game-btn btn-red" data-action="ballstart" ${busy}>Ricicla Tutto</button>
    </div>`;
}

function batchHtml(game, uids) {
  if (!game.batch) return '';
  const { gold, fragments, count } = previewBatch(game, uids);
  const { confirm, protectSpecial } = game.batch;
  const off = count ? '' : 'disabled';
  return `
    <div class="batch-bar">
      <strong>Selezionati: ${count}</strong>
      ${toggle('bprotect', protectSpecial, 'Proteggi +XP/Oro/Skill', 'Non seleziona oggetti con questi affissi')}
      <div class="batch-actions">
        <button class="game-btn btn-red" data-action="brecycle" ${off}>${confirm ? 'Pezzi rari o di un preset: confermi?' : `Ricicla ${count} (+${formatNumber(gold)}G +${formatNumber(fragments)}◆)`}</button>
        <button class="game-btn" data-action="bcancel">Annulla</button>
      </div>
      <small class="hint">Clicca gli oggetti dello zaino per aggiungerli o toglierli.</small>
    </div>`;
}

export function bagHtml(game) {
  const uids = getSelection(game);
  const grid = Array.from({ length: INVENTORY_SIZE }, (_, i) => {
    const item = game.inventory[i];
    return slotButton(item, null, {
      classId: game.hero.classId, selected: game.overlay?.uid,
      upgrade: Boolean(item) && isUpgrade(game, item), pinned: Boolean(item) && uids.includes(item.uid),
      drag: item && !game.batch ? `bag:${item.uid}` : null,
    });
  }).join('');

  return `
    <div class="bag-head">
      <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
      <div class="salvage-bar">
        <span title="Set, Leggendari e oggetti bloccati sono sempre protetti">Auto-Ricicla:</span>${salvageFilters(game)}
      </div>
    </div>
    ${toolsHtml(game)}
    ${batchHtml(game, uids)}
    <div class="inv-grid inset ${game.batch ? 'selecting' : ''}" data-drop="bag">${grid}</div>`;
}
