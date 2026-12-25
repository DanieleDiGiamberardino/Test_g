import { $, setHtml, show } from './dom.js';
import { INVENTORY_SIZE, STASH_SIZE } from '../data/config.js';
import { readStash, meetsLevel } from '../game/StashSystem.js';
import { slotButton } from './role/shared.js';
import { itemCardHtml } from './role/ItemCard.js';

// Oggetto selezionato: { from: 'bag' | 'stash', id }
let picked = null;

export function selectStashItem(arg) {
  const [from, id] = arg.split(':');
  picked = { from, id };
}

const keyOf = (from, item) => String(from === 'bag' ? item.uid : item.stashId);

function grid(items, size, from, classId) {
  const cells = Array.from({ length: size }, (_, i) => {
    const item = items[i];
    if (!item) return slotButton(null, null);
    const id = keyOf(from, item);
    const on = picked?.from === from && picked.id === id;
    return slotButton(item, null, { classId, selected: on ? item.uid : null })
      .replace(/data-action="select" data-arg="[^"]*"/, `data-action="stsel" data-arg="${from}:${id}"`);
  }).join('');
  return `<div class="inv-grid stash-grid">${cells}</div>`;
}

function preview(game, item) {
  if (!item) return '<p class="hint">Scegli un oggetto per vedere l’anteprima.</p>';
  const bag = picked.from === 'bag';
  const full = bag ? (readStash()?.items.length || 0) >= STASH_SIZE : game.inventory.length >= INVENTORY_SIZE;
  const label = bag ? 'DEPOSITA' : 'RITIRA';
  const note = full ? (bag ? 'Baule pieno' : 'Zaino pieno') : '';
  return `
    <button class="game-btn btn-green" data-action="${bag ? 'stput' : 'sttake'}" data-arg="${picked.id}" ${full ? 'disabled' : ''}>${note || label}</button>
    ${!bag && !meetsLevel(game, item) ? '<p class="stash-warning">Puoi ritirarlo, ma il livello non basta per indossarlo.</p>' : ''}
    ${itemCardHtml(game, bag ? item : { ...item, fromStash: true }, { interactive: false, other: game.equipped[item.slot] })}`;
}

export function renderStashPanel(game) {
  const el = $('stash-panel');
  const open = game.panel === 'stash';
  show(el, open);
  if (!open) return;
  const stash = readStash();
  const stored = stash?.items || [];
  const list = picked?.from === 'bag' ? game.inventory : stored;
  const item = picked && list.find((i) => keyOf(picked.from, i) === picked.id);
  const sig = JSON.stringify([picked, game.inventory, stored, game.equipped, game.hero.level, Boolean(stash)]);
  setHtml(el, sig, () => `
    <header><h2>BAULE CONDIVISO</h2><span>Comune a tutti i tuoi eroi</span><button class="close-btn" data-action="battle">✕</button></header>
    <div class="stash-columns">
      <section><h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>${grid(game.inventory, INVENTORY_SIZE, 'bag', game.hero.classId)}</section>
      <section><h3>BAULE ${stored.length}/${STASH_SIZE}</h3>${stash ? grid(stored, STASH_SIZE, 'stash', game.hero.classId) : '<p class="stash-warning">Il Baule è illeggibile e non verrà modificato.</p>'}</section>
      <section class="stash-preview">${preview(game, item)}</section>
    </div>`);
}
