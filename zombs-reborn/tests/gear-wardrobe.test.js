// Guardaroba: sblocchi d'account, scelta per eroe, salvataggi e import, nessun effetto sulle statistiche
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, sound, resetWorld, restoreRandom, createItem, Game, saveGame } from './helpers3b.js';

const { CAMP_KEY, readAccount, updateAccount, sanitizeAccount, isValidAccount, emptyAccount } = await import('../src/game/AccountStore.js');
const { setTransmog, resetTransmog, toggleHelm } = await import('../src/game/WardrobeSystem.js');
const { addItem } = await import('../src/game/InventorySystem.js');
const { pushItem } = await import('../src/game/LootFeedSystem.js');
const { storeInStash } = await import('../src/game/StashSystem.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { computeHeroStats } = await import('../src/game/HeroStats.js');
const { restoreTrash } = await import('../src/game/SlotStore.js');
const { Save } = await import('../src/core/Save.js');

const quiet = [console.error, console.warn];
beforeEach(() => { resetWorld(); console.error = () => {}; console.warn = () => {}; });
afterEach(() => { restoreRandom(); [console.error, console.warn] = quiet; });

function withHero(slot = 1, classId = 'warrior') {
  const game = new Game({ sound });
  assert.ok(game.createHero(slot, { classId, name: 'Brom' }));
  return game;
}
const owned = (slot) => readAccount().wardrobe[slot];
const piece = (game, slot, rarity, level, setId) => createItem(game, { slot, rarity, level, setId });

test('retroattivo: equip, zaino e Baule già posseduti entrano all’avvio', () => {
  const game = withHero(1);
  game.equipped.helm = piece(game, 'helm', 'epic', 30);
  game.inventory = [piece(game, 'armor', 'legendary', 60, 'void')];
  saveGame(game);
  storeInStash(piece(game, 'weapon', 'rare', 12));
  // Salvataggio di prima del Guardaroba: l'account non ha ancora nulla
  updateAccount((a) => { a.wardrobe = emptyAccount().wardrobe; });
  const reopened = new Game({ sound });
  assert.ok(owned('helm').includes('epic.2'));
  assert.ok(owned('armor').includes('set.void'));
  assert.ok(owned('weapon').includes('rare.1'));
  assert.ok(reopened.camp.wardrobe.helm.includes('epic.2'));
});

test('ogni oggetto ottenuto resta, anche se riciclato subito o poi venduto', () => {
  const game = withHero(1);
  pushItem(game, piece(game, 'helm', 'epic', 45), { salvaged: true });
  addItem(game, piece(game, 'armor', 'uncommon', 26));
  game.inventory = [];
  saveGame(game);
  assert.ok(owned('helm').includes('epic.3'));
  assert.ok(owned('armor').includes('uncommon.2'));
});

test('zaino pieno: il Comune riciclato al volo sblocca comunque il suo aspetto', () => {
  const game = withHero(1);
  game.inventory = Array.from({ length: 40 }, () => piece(game, 'ring', 'legendary', 5));
  assert.ok(addItem(game, piece(game, 'helm', 'common', 60)));
  saveGame(game);
  assert.ok(owned('helm').includes('common.4'));
});

test('due schede: gli sblocchi si uniscono', () => {
  withHero(1);
  withHero(2, 'mage');
  const a = new Game({ sound });
  const b = new Game({ sound });
  assert.ok(a.selectHero(1));
  assert.ok(b.selectHero(2));
  addItem(a, piece(a, 'helm', 'legendary', 60));
  saveGame(a);
  addItem(b, piece(b, 'armor', 'legendary', 60));
  saveGame(b);
  assert.ok(owned('helm').includes('legendary.4') && owned('armor').includes('legendary.4'));
});

test('account illeggibile: non si sovrascrive, e le annotazioni restano in memoria', () => {
  const game = withHero(1);
  store.set(CAMP_KEY, '{rotto');
  addItem(game, piece(game, 'helm', 'epic', 80));
  game.inventory = [];
  saveGame(game);
  assert.equal(store.get(CAMP_KEY), '{rotto');
  store.delete(CAMP_KEY);
  saveGame(game);
  assert.ok(owned('helm').includes('epic.4'));
});

test('account vecchio o manomesso: il campo mancante è vuoto, gli id ignoti spariscono', () => {
  const old = emptyAccount();
  delete old.wardrobe;
  assert.ok(isValidAccount(old));
  assert.deepEqual(sanitizeAccount(old).wardrobe, { weapon: [], helm: [], armor: [] });
  const bad = { ...emptyAccount(), wardrobe: { weapon: ['set.void', 'epic.1', 'epic.1', 7], helm: 'x' } };
  assert.ok(!isValidAccount(bad));
  assert.deepEqual(sanitizeAccount(bad).wardrobe.weapon, ['epic.1']);
});

test('si sceglie solo ciò che è sbloccato, non in Spedizione, e resta nel salvataggio', () => {
  const game = withHero(1);
  addItem(game, piece(game, 'helm', 'epic', 30));
  saveGame(game);
  assert.equal(setTransmog(game, 'helm', 'legendary.4'), false);
  assert.equal(setTransmog(game, 'boots', 'epic.2'), false);
  assert.ok(toggleHelm(game));
  assert.equal(game.transmog.hideHelm, true);
  assert.ok(setTransmog(game, 'helm', 'epic.2'));
  assert.deepEqual([game.transmog.helm, game.transmog.hideHelm], ['epic.2', false]);
  assert.equal(Save.load(1).transmog.helm, 'epic.2');
  game.dungeon = { world: null };
  assert.equal(setTransmog(game, 'helm', 'epic.2'), false);
  assert.equal(resetTransmog(game), false);
  assert.equal(toggleHelm(game), false);
  game.dungeon = null;
  assert.ok(resetTransmog(game, 'helm'));
  assert.equal(game.transmog.helm, null);
  const again = new Game({ sound });
  assert.ok(again.selectHero(1));
  assert.equal(again.transmog.helm, null);
});

test('il Trasmog non tocca statistiche né CP', () => {
  const game = withHero(1);
  game.equipped.helm = piece(game, 'helm', 'common', 5);
  addItem(game, piece(game, 'helm', 'legendary', 80, 'void'));
  game.inventory = [];
  saveGame(game);
  const before = computeHeroStats(game);
  assert.ok(setTransmog(game, 'helm', 'set.void'));
  assert.deepEqual(computeHeroStats(game), before);
});

test('export e import: Guardaroba e scelte viaggiano; un file vecchio lascia il Campo Base com’è', () => {
  const game = withHero(1);
  addItem(game, piece(game, 'armor', 'legendary', 60, 'sage'));
  saveGame(game);
  assert.ok(setTransmog(game, 'armor', 'set.sage'));
  const { json } = exportSave(game);
  store.clear();
  assert.ok(importSave(json).ok);
  assert.ok(owned('armor').includes('set.sage'));
  assert.equal(Save.load(1).transmog.armor, 'set.sage');

  const old = JSON.parse(json);
  delete old.camp;
  delete old.slots[1].transmog;
  assert.ok(importSave(JSON.stringify(old)).ok);
  assert.ok(owned('armor').includes('set.sage'));
  assert.ok(new Game({ sound }).selectHero(1));
});

test('eroe eliminato e ripristinato: la scelta lo segue', () => {
  const game = withHero(1);
  assert.ok(toggleHelm(game));
  game.deleteHero(1);
  assert.ok(restoreTrash(2));
  assert.ok(game.selectHero(2));
  assert.equal(game.transmog.hideHelm, true);
});
