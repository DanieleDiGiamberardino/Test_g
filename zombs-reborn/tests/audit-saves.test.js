// Audit A: slot riusati, due schede sullo stesso eroe, import parziale
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, sound, resetWorld, restoreRandom, createItem, Game, saveGame } from './helpers3b.js';

const { Save, slotKeys, preKeys } = await import('../src/core/Save.js');
const { readTrash, restoreTrash } = await import('../src/game/SlotStore.js');
const { readAccount, updateAccount } = await import('../src/game/AccountStore.js');
const { lendItem, readEscrow, returnEscrow } = await import('../src/game/TeamEscrow.js');
const { readStash, storeInStash } = await import('../src/game/StashSystem.js');
const {
  exportSave, importSave, validateImport, restoreBackup, readBackup,
} = await import('../src/game/SaveTransfer.js');

const quiet = console.error;
beforeEach(() => { resetWorld(); console.error = () => {}; });
afterEach(() => { restoreRandom(); console.error = quiet; });

function withHero(slot = 1, classId = 'warrior') {
  const game = new Game({ sound });
  assert.ok(game.createHero(slot, { classId, name: 'Brom' }));
  return game;
}

test('Slot riusato: destriero, benedizione e copie di migrazione non passano al nuovo eroe', () => {
  const game = withHero(2);
  updateAccount((a) => { a.mounts = { owned: ['dune'], selected: { 1: 'dune', 2: 'dune' } }; a.blessings = { 1: 'x', 2: 'y' }; });
  for (const slot of [1, 2, 3]) for (const key of preKeys(slot)) store.set(key, '{}');
  game.deleteHero(2);
  const account = readAccount();
  assert.deepEqual(account.mounts, { owned: ['dune'], selected: { 1: 'dune' } });
  assert.deepEqual(account.blessings, { 1: 'x' });
  assert.ok(preKeys(2).every((k) => !store.has(k)));
  assert.ok([...preKeys(1), ...preKeys(3)].every((k) => store.has(k)), 'gli altri slot restano');
  game.createHero(1, { classId: 'warrior', name: 'A' });
  game.deleteHero(1);
  assert.ok(preKeys(1).every((k) => !store.has(k)));
  assert.ok(preKeys(3).every((k) => store.has(k)), 'lo slot 1 non trascina gli altri');
});

for (const legacy of [false, true]) {
  test(`Prestito di un eroe eliminato: va nel Baule, mai al nuovo eroe${legacy ? ' (voce senza uid)' : ''}`, () => {
    const game = withHero(1);
    const item = createItem(game, { slot: 'ring', rarity: 'epic', level: 5 });
    game.inventory = [item];
    const { eid } = lendItem(game, item.uid, 'stanza');
    if (legacy) store.set('idle_rpg_teamstash_v1', JSON.stringify({ entries: readEscrow().map(({ uid, ...e }) => e) }));
    game.deleteHero(1);
    game.createHero(1, { classId: 'mage', name: 'Lyra' });
    const bag = game.inventory.length;
    assert.ok(returnEscrow(game, eid));
    assert.equal(game.inventory.length, bag);
    assert.equal(readStash().items.at(-1).name, item.name);
    assert.equal(readEscrow().length, 0);
  });
}

test('Il prestito torna nello zaino dell’eroe che l’aveva', () => {
  const game = withHero(1);
  const item = createItem(game, { slot: 'ring', rarity: 'epic', level: 5 });
  game.inventory = [item];
  const { eid } = lendItem(game, item.uid, 'stanza');
  assert.ok(returnEscrow(game, eid));
  assert.equal(game.inventory.at(-1).name, item.name);
});

test('Due schede: un eroe eliminato non viene ricreato dall’altra', () => {
  withHero(1);
  const [a, b] = [new Game({ sound }), new Game({ sound })];
  a.startFromMenu(true);
  b.selectHero(1);
  a.selectHero(1);
  a.deleteHero(1);
  assert.equal(saveGame(b), false);
  assert.equal(Save.has(1), false);
  assert.match(b.toasts.at(-1).sub, /altra scheda/);
});

test('Due schede: lo stato vecchio non sovrascrive quello nuovo, e rientrando si rilegge', () => {
  withHero(1);
  const [a, b] = [new Game({ sound }), new Game({ sound })];
  b.gold = 999;
  assert.ok(saveGame(b));
  a.gold = 5;
  assert.equal(saveGame(a), false);
  assert.equal(saveGame(a), false);
  assert.equal(a.toasts.filter((t) => /altra scheda/.test(t.sub)).length, 1, 'un avviso solo');
  assert.equal(Save.load(1).gold, 999);
  assert.ok(a.selectHero(1));
  assert.equal(a.gold, 999);
  assert.ok(saveGame(a));
  assert.equal(saveGame(b), false, 'ora è vecchia l’altra');
});

test('Una scheda ferma nella Pre-Home non toglie la mano a quella che gioca', () => {
  withHero(1);
  withHero(2, 'mage');
  const playing = new Game({ sound });
  assert.ok(playing.selectHero(1));
  const menu = new Game({ sound });
  assert.ok(menu.selectHero(2));
  assert.ok(saveGame(playing));
  assert.ok(saveGame(menu));
});

test('Ultimo eroe eliminato: si ripristina solo in uno slot vuoto', () => {
  const game = withHero(1);
  game.gold = 321;
  saveGame(game);
  game.deleteHero(1);
  assert.equal(readTrash().level, 1);
  game.createHero(1, { classId: 'mage', name: 'Lyra' });
  assert.equal(restoreTrash(1), false);
  assert.ok(restoreTrash(2));
  assert.equal(readTrash(), null);
  assert.ok(game.selectHero(2));
  assert.equal(game.gold, 321);
});

test('Import senza Campo Base o Baule: restano quelli attuali', () => {
  const game = withHero(1);
  updateAccount((a) => { a.sigils = 42; });
  storeInStash(createItem(game, { slot: 'ring', rarity: 'epic', level: 5 }));
  const file = JSON.parse(exportSave(game).json);
  for (const missing of [null, undefined]) {
    const text = JSON.stringify({ ...file, camp: missing, stash: missing });
    const checked = validateImport(text);
    assert.deepEqual([checked.ok, checked.camp, checked.stash], [true, false, false]);
    assert.ok(importSave(text).ok);
    assert.equal(readAccount().sigils, 42);
    assert.equal(readStash().items.length, 1);
  }
});

test('Import: la copia precedente si ripristina, e si può tornare indietro', () => {
  const game = withHero(1);
  game.gold = 100;
  const text = exportSave(game).json;
  game.gold = 777;
  saveGame(game);
  assert.equal(readBackup(), null);
  assert.ok(importSave(text).ok);
  assert.equal(saveGame(game), false, 'la partita in memoria non scrive sopra i dati importati');
  assert.equal(Save.load(1).gold, 100);
  assert.equal(readBackup().heroes.length, 1);
  assert.ok(restoreBackup().ok);
  assert.equal(Save.load(1).gold, 777);
  assert.ok(restoreBackup().ok);
  assert.equal(Save.load(1).gold, 100);
  assert.ok(slotKeys(1).length);
});
