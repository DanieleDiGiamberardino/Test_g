import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { store, sound, resetWorld, restoreRandom, createItem, saveGame, loadGame, config, Game } from './helpers3b.js';

const {
  depositItem, withdrawItem, readStash, canOpenStash, requiredLevel, STASH_KEY,
} = await import('../src/game/StashSystem.js');
const { equipItem } = await import('../src/game/InventorySystem.js');
const { savePreset, applyPreset } = await import('../src/game/PresetSystem.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { STASH_SIZE, INVENTORY_SIZE, ZONES } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function twoHeroes() {
  const game = new Game({ sound });
  game.createHero(1, { classId: 'warrior', name: 'Brom' });
  game.createHero(2, { classId: 'mage', name: 'Lyra' });
  game.selectHero(1);
  game.relicDraft = null;
  game.inventory = [];
  return game;
}

const switchTo = (game, slot) => { assert.ok(game.selectHero(slot)); game.relicDraft = null; };
const uids = (game) => [...game.inventory, ...Object.values(game.equipped).filter(Boolean)].map((i) => i.uid);

test('deposito dallo Slot 1, ritiro nello Slot 2: niente doppioni né perdite', () => {
  const game = twoHeroes();
  const sword = createItem(game, { slot: 'weapon', rarity: 'epic', level: 3 });
  game.inventory.push(sword);
  assert.ok(depositItem(game, sword.uid));
  assert.equal(game.inventory.length, 0);
  assert.equal(readStash().items.length, 1);

  switchTo(game, 2);
  const { stashId } = readStash().items[0];
  assert.ok(withdrawItem(game, stashId));
  assert.equal(readStash().items.length, 0);
  assert.equal(game.inventory.filter((i) => i.name === sword.name).length, 1);
  assert.equal(new Set(uids(game)).size, uids(game).length, 'uid riassegnato');
  assert.equal(withdrawItem(game, stashId), false);

  switchTo(game, 1);
  assert.equal(game.inventory.length, 0);
  switchTo(game, 2);
  assert.equal(game.inventory.filter((i) => i.stashId === stashId).length, 1);
});

test('il Baule si apre solo nell’area sicura e mai nel Dungeon', () => {
  const game = twoHeroes();
  const item = createItem(game, { rarity: 'rare' });
  game.inventory.push(item);
  assert.ok(canOpenStash(game));
  game.hero.x = 200;
  assert.equal(depositItem(game, item.uid), false);
  game.hero.x = ZONES.lightshire.village.x;
  game.hero.level = 30;
  assert.ok(enterDungeon(game, 'crypt'));
  assert.equal(canOpenStash(game), false);
  assert.equal(depositItem(game, item.uid), false);
  assert.equal(game.inventory.length, 1);
  for (const zone of Object.values(ZONES)) {
    assert.ok(Math.hypot(zone.stash.x - zone.village.x, zone.stash.y - zone.village.y) < zone.village.radius, zone.id);
  }
});

test('Baule o zaino pieno: blocco senza perdite', () => {
  const game = twoHeroes();
  game.inventory = Array.from({ length: STASH_SIZE + 1 }, () => createItem(game, { rarity: 'common' }));
  for (const item of [...game.inventory].slice(0, STASH_SIZE)) assert.ok(depositItem(game, item.uid));
  assert.equal(depositItem(game, game.inventory[0].uid), false);
  assert.equal(game.inventory.length, 1);
  game.inventory = Array.from({ length: INVENTORY_SIZE }, () => createItem(game, { rarity: 'common' }));
  assert.equal(withdrawItem(game, readStash().items[0].stashId), false);
  assert.equal(readStash().items.length, STASH_SIZE);
});

test('trasferimento interrotto a metà: al caricamento vince il Baule', () => {
  const game = twoHeroes();
  const item = createItem(game, { rarity: 'epic' });
  game.inventory.push(item);
  saveGame(game);
  const setItem = globalThis.localStorage.setItem;
  // Deposito: il Baule è scritto, poi la scheda si chiude prima di salvare l'eroe senza l'oggetto
  let writes = 0;
  globalThis.localStorage.setItem = (k, v) => {
    if (writes) return;
    setItem(k, v);
    if (k === STASH_KEY) writes += 1;
  };
  depositItem(game, item.uid);
  globalThis.localStorage.setItem = setItem;
  assert.ok(loadGame(game));
  assert.equal(readStash().items.length, 1);
  assert.equal(game.inventory.length, 0);
});

test('scrittura del Baule fallita o Baule illeggibile: l’oggetto resta nello zaino', () => {
  const game = twoHeroes();
  const item = createItem(game, { rarity: 'epic' });
  game.inventory.push(item);
  const setItem = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (k, v) => { if (k === STASH_KEY) throw new Error('pieno'); setItem(k, v); };
  assert.equal(depositItem(game, item.uid), false);
  globalThis.localStorage.setItem = setItem;
  assert.equal(game.inventory.length, 1);

  store.set(STASH_KEY, '{rotto');
  assert.equal(depositItem(game, item.uid), false);
  assert.equal(store.get(STASH_KEY), '{rotto');
  assert.ok(loadGame(game));
  assert.equal(game.inventory.length, 1);
});

test('requisito di livello solo per i pezzi passati dal Baule, anche nei preset', () => {
  const game = twoHeroes();
  const strong = createItem(game, { slot: 'helm', rarity: 'epic', level: 40 });
  game.inventory.push(strong);
  equipItem(game, strong.uid);
  assert.equal(game.equipped.helm.uid, strong.uid, 'il bottino proprio si indossa sempre');

  const set = createItem(game, { slot: 'armor', setId: 'ashen', level: 40 });
  game.inventory.push(set);
  assert.ok(depositItem(game, set.uid));
  switchTo(game, 2);
  assert.ok(withdrawItem(game, readStash().items[0].stashId));
  const got = game.inventory.at(-1);
  assert.equal(requiredLevel(got), 35);
  equipItem(game, got.uid);
  assert.equal(game.equipped.armor, null);
  savePreset(game, 0);
  game.presets[0].armor = got.uid;
  applyPreset(game, 0);
  assert.equal(game.equipped.armor, null);
  game.hero.level = 35;
  equipItem(game, got.uid);
  assert.equal(game.equipped.armor?.uid, got.uid);
});

test('il +Skill ricorda la classe che ha trovato il pezzo', () => {
  const game = twoHeroes();
  let item;
  for (let i = 0; i < 400 && !item?.originClass; i++) item = createItem(game, { rarity: 'legendary' });
  assert.equal(item.originClass, 'warrior');
  assert.equal(createItem(game, { rarity: 'common' }).originClass, undefined);
});

test('migrazione 7A → 7B: copia per slot, difficoltà Normale, filtri nuovi spenti', () => {
  const raw = JSON.parse(fs.readFileSync(new URL('./fixtures/save-3.json', import.meta.url), 'utf8'));
  store.set('idle_rpg_save_v1', JSON.stringify(raw));
  store.set('idle_rpg_save_v1_s2', JSON.stringify(raw));
  const game = new Game({ sound });
  assert.ok(store.has('idle_rpg_save_v1_pre7b'));
  assert.equal(game.difficulty, 'normal');
  assert.equal(game.autoSalvage.rare, false);
  assert.equal(game.autoSalvage.epic, false);
  assert.deepEqual(readStash(), { seq: 0, items: [] });
  switchTo(game, 2);
  assert.ok(store.has('idle_rpg_save_v1_s2_pre7b'));
  const copy = store.get('idle_rpg_save_v1_pre7b');
  saveGame(game);
  new Game({ sound });
  assert.equal(store.get('idle_rpg_save_v1_pre7b'), copy);
});

test('una difficoltà non più sbloccata torna Normale', () => {
  const game = twoHeroes();
  saveGame(game);
  const data = JSON.parse(store.get('idle_rpg_save_v1'));
  store.set('idle_rpg_save_v1', JSON.stringify({ ...data, difficulty: 'torment' }));
  assert.ok(loadGame(game));
  assert.equal(game.difficulty, 'normal');
  assert.ok(travelTo(game, 'valscura') === false);
});
