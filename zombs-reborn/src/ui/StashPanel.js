import { $, setHtml, show } from './dom.js';
import { INVENTORY_SIZE, STASH_SIZE, TEAM_STASH_SIZE } from '../data/config.js';
import { readStash, meetsLevel } from '../game/StashSystem.js';
import { slotButton } from './role/shared.js';
import { itemCardHtml } from './role/ItemCard.js';

// Oggetto selezionato: { from: 'bag' | 'stash' | 'team', id }
let picked = null;
// Scheda aperta in squadra: 'personal' | 'team'
let tab = 'personal';

export function resetStashUi() {
  picked = null;
  tab = 'personal';
}

export function selectStashItem(arg) {
  const [from, id] = arg.split(/:(.*)/);
  picked = { from, id };
}

export function selectStashTab(next) {
  tab = next === 'team' ? 'team' : 'personal';
  picked = null;
}

// Ciò che il Baule mostra adesso, per il tooltip
let drawn = { stash: [], team: [] };
export const stashEntry = (from, id) => drawn[from]?.find((i) => keyOf(from, i) === id) || null;

const keyOf = (from, item) => String(from === 'bag' ? item.uid : from === 'team' ? item.eid : item.stashId);

function grid(items, size, from, classId) {
  const cells = Array.from({ length: size }, (_, i) => {
    const item = items[i];
    if (!item) return slotButton(null, null);
    const id = keyOf(from, item);
    const on = picked?.from === from && picked.id === id;
    return slotButton(item, null, { classId, selected: on ? item.uid : null, drag: `${from}:${id}` })
      .replace(/data-action="select" data-arg="[^"]*" data-tip="[^"]*"/, `data-action="stsel" data-arg="${from}:${id}" data-tip="item:${from === 'bag' ? id : `${from}:${id}`}"`);
  }).join('');
  return `<div class="inv-grid stash-grid inset" data-drop="${from}">${cells}</div>`;
}

const button = (action, arg, label, note) => `<button class="game-btn btn-green" data-action="${action}" data-arg="${arg}" ${note ? 'disabled' : ''}>${note || label}</button>`;

function preview(game, item, team) {
  if (!item) return '<p class="hint">Scegli un oggetto per vedere l’anteprima.</p>';
  const bag = picked.from === 'bag';
  const bagFull = game.inventory.length >= INVENTORY_SIZE;
  let act;
  if (bag && team) act = button('tput', picked.id, 'METTI IN SQUADRA', game.net.stash.length >= TEAM_STASH_SIZE ? 'Baule pieno' : '');
  else if (bag) act = button('stput', picked.id, 'DEPOSITA', (readStash()?.items.length || 0) >= STASH_SIZE ? 'Baule pieno' : '');
  else if (team) {
    const mine = item.owner === game.net.you;
    act = button('ttake', picked.id, mine ? 'RIPRENDI' : 'PRENDI', bagFull ? 'Zaino pieno' : item.locked && !mine ? 'Proprietario scollegato' : '')
      + `<p class="hint">Messo da ${mine ? 'te' : item.ownerName}</p>`;
  } else act = button('sttake', picked.id, 'RITIRA', bagFull ? 'Zaino pieno' : '');
  const shown = bag || (team && item.owner === game.net.you) ? item : { ...item, fromStash: true };
  return `
    ${act}
    ${!bag && !meetsLevel(game, shown) ? '<p class="stash-warning">Puoi ritirarlo, ma il livello non basta per indossarlo.</p>' : ''}
    ${itemCardHtml(game, shown, { interactive: false, other: game.equipped[item.slot] })}`;
}

const tabs = (team) => `<nav class="stash-tabs">${[['personal', 'PERSONALE'], ['team', 'SQUADRA']].map(([id, label]) => (
  `<button class="role-tab ${(id === 'team') === team ? 'active' : ''}" data-action="sttab" data-arg="${id}">${label}</button>`)).join('')}</nav>`;

export function renderStashPanel(game) {
  const el = $('stash-panel');
  const open = game.panel === 'stash';
  show(el, open);
  if (!open) return;
  const team = Boolean(game.net) && tab === 'team';
  const stash = team ? null : readStash();
  // La griglia vuole un numero proprio per ogni casella
  const stored = team ? game.net.stash.map((e) => ({ ...e.item, uid: `t:${e.eid}`, eid: e.eid, owner: e.owner, ownerName: e.ownerName, locked: e.locked }))
    : stash?.items || [];
  drawn = { stash: team ? [] : stored, team: team ? stored : [] };
  const list = picked?.from === 'bag' ? game.inventory : stored;
  const item = picked && list.find((i) => keyOf(picked.from, i) === picked.id);
  const size = team ? TEAM_STASH_SIZE : STASH_SIZE;
  const source = team ? 'team' : 'stash';
  const sig = JSON.stringify([picked, tab, Boolean(game.net), game.inventory, stored, game.equipped, game.hero.level, Boolean(stash)]);
  setHtml(el, sig, () => `
    <header><h2>${team ? 'BAULE DI SQUADRA' : 'BAULE CONDIVISO'}</h2><span>${team ? 'Visibile a tutta la stanza' : 'Condiviso tra gli eroi'}</span>${game.net ? tabs(team) : ''}<button class="close-btn" data-action="battle">✕</button></header>
    <div class="stash-columns">
      <section><h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>${grid(game.inventory, INVENTORY_SIZE, 'bag', game.hero.classId)}</section>
      <section><h3>${team ? 'SQUADRA' : 'BAULE'} ${stored.length}/${size}</h3>${team || stash ? grid(stored, size, source, game.hero.classId) : '<p class="stash-warning">Il Baule è illeggibile e non verrà modificato.</p>'}</section>
      <section class="stash-preview inset">${preview(game, item, team)}</section>
    </div>`);
}
