// Zaino: azioni, riepilogo Auto-Equip, barra di selezione e griglia
import { INVENTORY_SIZE, RARITIES, AUTO_SALVAGE_RARITIES } from '../../data/config.js';
import { isUpgrade, getSellableCommons, getSellValue } from '../../game/InventorySystem.js';
import { planAutoEquip, canUndoAutoEquip } from '../../game/AutoEquipSystem.js';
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
  const upgrades = planAutoEquip(game, { preserveSets: game.autoEquipKeepSets }).changes.length;
  return `
    <div class="bag-tools">
      <button class="game-btn btn-green" data-action="autoequip" ${upgrades ? '' : 'disabled title="Nessun miglioramento nello zaino"'}>Auto-Equip</button>
      ${toggle('aesets', game.autoEquipKeepSets, 'Mantieni Set', 'Non rompe i bonus Set attivi (2/4 e 4/4)')}
      <button class="game-btn bag-select" data-action="bstart" ${game.batch || !game.inventory.length ? 'disabled' : ''}>Seleziona Inferiori</button>
    </div>`;
}

function undoHtml(game) {
  if (!canUndoAutoEquip(game)) return '';
  const { changes, cpBefore, cpAfter } = game.lastAutoEquipUndo;
  const diff = cpAfter - cpBefore;
  return `
    <div class="ae-banner">
      <span>Auto-Equip: <b>${changes.length} slot</b> · CP ${formatNumber(cpBefore)} → <b>${formatNumber(cpAfter)}</b> <em>(+${formatNumber(diff)})</em></span>
      <button class="game-btn" data-action="aeundo">Annulla</button>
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
        <button class="game-btn btn-gold" data-action="bsell" ${off}>${confirm === 'sell' ? 'Conferma Vendita (include pezzi rari)?' : `Vendi ${count} (+${formatNumber(gold)}G)`}</button>
        <button class="game-btn btn-red" data-action="bsalvage" ${off}>${confirm === 'salvage' ? 'Conferma Smonta (include pezzi rari)?' : `Smonta ${count} (+${formatNumber(fragments)}♦)`}</button>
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
    });
  }).join('');
  const commons = getSellableCommons(game);
  const value = commons.reduce((sum, i) => sum + getSellValue(i), 0);

  return `
    <div class="bag-head">
      <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
      <div class="salvage-bar">
        <span title="Set, Leggendari e oggetti bloccati sono sempre protetti">Auto-Smonta:</span>${salvageFilters(game)}
        <button class="game-btn btn-gold" data-action="sellcommons" ${commons.length ? '' : 'disabled'}>Vendi Comuni${commons.length ? ` (${value}G)` : ''}</button>
      </div>
    </div>
    ${toolsHtml(game)}
    ${undoHtml(game)}
    ${batchHtml(game, uids)}
    <div class="inv-grid ${game.batch ? 'selecting' : ''}">${grid}</div>`;
}
