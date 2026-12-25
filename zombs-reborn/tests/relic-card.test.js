// Card di dettaglio delle Reliquie: Zaino, slot del Paperdoll, Baule e salvataggi malconci
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, saveGame, loadGame, config, Game, sound } from './helpers3b.js';

// DOM minimo: agli overlay bastano innerHTML e la classe `hidden`
const elements = new Map();
function fakeElement() {
  const classes = new Set();
  return {
    innerHTML: '',
    classes,
    classList: { toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) },
  };
}
globalThis.document = {
  getElementById: (id) => elements.get(id) || elements.set(id, fakeElement()).get(id),
};

const { createRelic } = await import('../src/game/RelicSystem.js');
const { STASH_KEY, readStash } = await import('../src/game/StashSystem.js');
const { findOwnedItem } = await import('../src/game/InventorySystem.js');
const { bagActions } = await import('../src/ui/bagActions.js');
const { slotButton } = await import('../src/ui/role/shared.js');
const { renderItemCompare } = await import('../src/ui/ItemCompare.js');
const { renderStashPanel, selectStashItem } = await import('../src/ui/StashPanel.js');
const { setHtml, resetSignatures } = await import('../src/ui/dom.js');
const { RELICS, RELIC_GRADES } = config;

beforeEach(() => {
  resetWorld();
  elements.clear();
  resetSignatures();
});
afterEach(restoreRandom);

const el = (id) => document.getElementById(id);

function roleGame() {
  const game = newGame();
  game.panel = 'role';
  return game;
}

// Come il clic vero: il `data-arg` del pulsante passa all'azione, poi l'overlay si disegna
function click(game, item) {
  const html = slotButton(item, null, { classId: game.hero.classId });
  const [, arg] = html.match(/data-action="select" data-arg="([^"]*)"/);
  bagActions(game).select(arg);
  renderItemCompare(game);
  assert.ok(!el('item-overlay').classes.has('hidden'), 'overlay visibile');
  return el('item-modal').innerHTML;
}

const has = (html, action) => html.includes(`data-action="${action}"`);

test('clic nello Zaino: card con Equipaggia, Lucchetto e Ricicla, per ogni Reliquia e Grado', () => {
  for (const id of Object.keys(RELICS)) {
    for (const grade of [1, RELIC_GRADES.max]) {
      const game = roleGame();
      const relic = createRelic(game, id, grade);
      game.inventory = [relic];
      const html = click(game, relic);
      assert.ok(html.includes(relic.name), `${id} ${grade}`);
      for (const action of ['equip', 'lock', 'recycle']) assert.ok(has(html, action), `${id}: manca ${action}`);
    }
  }
});

test('clic sullo slot del Paperdoll: card con Rimuovi', () => {
  const game = roleGame();
  game.equipped.relic = createRelic(game, 'midas');
  const html = click(game, game.equipped.relic);
  assert.ok(html.includes('Tocco di Mida'));
  assert.ok(has(html, 'unequip'));
  assert.ok(!has(html, 'equip'));
});

test('Reliquia nello Zaino accanto a quella indossata: confronto a due card', () => {
  const game = roleGame();
  game.equipped.relic = createRelic(game, 'midas');
  const other = createRelic(game, 'iron_heart');
  game.inventory = [other];
  const html = click(game, other);
  assert.equal(html.match(/<article/g).length, 2);
  assert.ok(html.includes('Ora indossi: Tocco di Mida'));
});

test('Baule Condiviso: anteprima della Reliquia dallo Zaino e dal Baule', () => {
  const game = roleGame();
  game.panel = 'stash';
  const bag = createRelic(game, 'vampirism');
  game.inventory = [bag];
  store.set(STASH_KEY, JSON.stringify({ seq: 1, items: [{ ...createRelic(game, 'tesla_coil'), stashId: 'a-1' }] }));

  selectStashItem(`bag:${bag.uid}`);
  renderStashPanel(game);
  assert.ok(el('stash-panel').innerHTML.includes('Calice Ematico'));
  assert.ok(has(el('stash-panel').innerHTML, 'stput'));

  selectStashItem('stash:a-1');
  renderStashPanel(game);
  assert.ok(el('stash-panel').innerHTML.includes('Bobina di Tesla'));
  assert.ok(has(el('stash-panel').innerHTML, 'sttake'));
});

test('un disegno fallito non blocca la firma: il successivo ritenta', () => {
  const target = fakeElement();
  assert.throws(() => setHtml(target, 'sig', () => { throw new Error('boom'); }));
  assert.equal(setHtml(target, 'sig', () => 'ok'), true);
  assert.equal(target.innerHTML, 'ok');
});

test('salvataggio con Reliquie senza uid, doppie o incomplete: restano, uniche e cliccabili', () => {
  const game = newGame();
  const worn = createRelic(game, 'midas');
  game.equipped.relic = worn;
  const noUid = createRelic(game, 'iron_heart');
  delete noUid.uid;
  const twin = { ...createRelic(game, 'vampirism'), uid: worn.uid };
  const textUid = createRelic(game, 'd6_dice');
  textUid.uid = String(textUid.uid);
  const bare = createRelic(game, 'tesla_coil', 3);
  for (const key of ['grade', 'rarity', 'stats', 'affixes', 'name']) delete bare[key];
  game.inventory = [noUid, twin, textUid, bare];
  saveGame(game);

  const loaded = new Game({ sound });
  assert.ok(loadGame(loaded));
  loaded.inMenu = false;
  loaded.panel = 'role';
  const relics = [loaded.equipped.relic, ...loaded.inventory];
  assert.deepEqual(relics.map((r) => r.relicId), ['midas', 'iron_heart', 'vampirism', 'd6_dice', 'tesla_coil']);
  assert.equal(loaded.equipped.relic.uid, worn.uid, 'il pezzo indossato conserva il suo uid');
  assert.ok(relics.every((r) => Number.isInteger(r.uid)));
  assert.equal(new Set(relics.map((r) => r.uid)).size, relics.length);
  assert.ok(loaded.nextUid > Math.max(...relics.map((r) => r.uid)));
  for (const relic of relics) {
    assert.equal(findOwnedItem(loaded, relic.uid), relic);
    assert.ok(click(loaded, relic).includes(RELICS[relic.relicId].name));
  }
});

test('Baule con una Reliquia incompleta: si legge ancora', () => {
  store.set(STASH_KEY, JSON.stringify({ seq: 1, items: [{ uid: 1, slot: 'relic', relicId: 'midas', stashId: 'a-1' }] }));
  const [item] = readStash().items;
  assert.equal(item.name, 'Tocco di Mida');
  assert.equal(item.rarity, 'common');
  assert.equal(item.grade, 1);
});
