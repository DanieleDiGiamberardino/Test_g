// Nebbia: griglia per regione, salvataggi vecchi o rovinati, sale delle spedizioni
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, newGame, resetWorld, restoreRandom, enterDungeon } from './helpers3b.js';

const E = await import('../src/game/ExploreSystem.js');
const { saveGame } = await import('../src/game/SaveSystem.js');
const { SAVE_SCHEMA } = await import('../src/game/MigrationTappa4.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { getTacticalMap } = await import('../src/game/MapModel.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { ZONES } = await import('../src/data/config.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const KEY = 'idle_rpg_save_v1';
const total = (cells) => cells.reduce((s, v) => s + v, 0);
const foggy = (level = 5) => {
  const game = Object.assign(newGame(level), { fogOn: true });
  Object.assign(game.hero, { x: ZONES.lightshire.village.x, y: ZONES.lightshire.village.y });
  return game;
};
const lit = (game, zone = game.currentZone) => total(game.explored[zone]);
const readSave = () => JSON.parse(store.get(KEY));

test('si svela camminando, senza Math.random, e solo la regione in cui si è', () => {
  const game = foggy();
  E.updateExplore(game);
  const start = lit(game);
  assert.ok(start > 40 && start < 200, `${start}`);
  const roll = Math.random;
  Math.random = () => { throw new Error('Math.random nella nebbia'); };
  Object.assign(game.hero, { x: 2130, y: 1130 });
  assert.ok(!E.isKnown(game, 2130, 1130));
  assert.ok(E.updateExplore(game));
  assert.ok(E.isKnown(game, 2130, 1130) && E.isKnown(game, 2130 + 300, 1130) && !E.isKnown(game, 2130, 1130 - 700));
  assert.ok(!E.updateExplore(game), 'da fermi non cambia nulla');
  Math.random = roll;
  assert.deepEqual(Object.keys(game.explored), ['lightshire']);
});

test('spenta nei Game headless: si vede tutto e non si scrive nulla', () => {
  const game = newGame(5);
  for (let i = 0; i < 30; i++) game.update(1 / 60);
  assert.deepEqual(game.explored, {});
  assert.ok(E.isKnown(game, 5, 5));
  assert.ok(getTacticalMap(game).areas.every((a) => !a.hidden));
});

test('salvataggio: andata e ritorno identici, sotto 1 KB, schema invariato', () => {
  const game = foggy(30);
  for (const id of ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana']) {
    if (id !== game.currentZone) assert.ok(travelTo(game, id));
    E.updateExplore(game);
  }
  saveGame(game);
  const before = structuredClone(game.explored);
  const saved = readSave();
  assert.equal(saved.schema, SAVE_SCHEMA);
  assert.equal(SAVE_SCHEMA, 12);
  assert.ok(JSON.stringify(saved.explored).length < 1024);
  assert.ok(game.load());
  assert.deepEqual(game.explored, before);
});

test('salvataggi vecchi: Boss nel Bestiario = regione svelata, altrimenti villaggio e Portali', () => {
  const game = foggy(30);
  game.bestiary.ratkin_king = 1;
  game.discoveredPortals = ['lightshire', 'valscura'];
  saveGame(game);
  const data = readSave();
  delete data.explored;
  store.set(KEY, JSON.stringify(data));
  assert.ok(game.load());
  E.updateExplore(game);
  assert.equal(lit(game), 900);
  assert.ok(travelTo(game, 'valscura'));
  E.updateExplore(game);
  assert.ok(lit(game) < 250);
  assert.ok(E.isKnown(game, 1560, 2670) && !E.isKnown(game, 1440, 420));
});

test('valori rovinati: si ricade sulla regola, senza perdere l’eroe', () => {
  const game = foggy(9);
  saveGame(game);
  for (const bad of [null, 7, 'x', [], { lightshire: '%%%' }, { lightshire: 'AAAA' }, { lightshire: 4, nowhere: 'AAAA' }, { __proto__: 1 }]) {
    const data = readSave();
    data.explored = bad;
    store.set(KEY, JSON.stringify(data));
    assert.ok(game.load(), JSON.stringify(bad));
    assert.equal(game.hero.level, 9);
    assert.deepEqual(game.explored, {});
    E.updateExplore(game);
    assert.ok(lit(game) > 40);
  }
});

test('la nebbia viaggia con esporta e importa', () => {
  const game = foggy(9);
  Object.assign(game.hero, { x: 2130, y: 1130 });
  E.updateExplore(game);
  saveGame(game);
  const before = readSave().explored;
  const { json } = exportSave(game);
  store.clear();
  assert.ok(importSave(json).ok);
  assert.deepEqual(readSave().explored, before);
});

test('ogni eroe ha la sua nebbia', () => {
  const game = foggy(5);
  Object.assign(game.hero, { x: 2130, y: 1130 });
  E.updateExplore(game);
  const first = lit(game);
  assert.ok(game.createHero(2, { classId: 'mage' }));
  E.updateExplore(game);
  assert.ok(lit(game) < first);
  assert.ok(game.selectHero(1));
  assert.equal(lit(game), first);
});

test('mappa: ciò che è ignoto non ha nome, la meta della Campagna resta segnata', () => {
  const game = foggy(8);
  E.updateExplore(game);
  const model = getTacticalMap(game);
  const king = model.areas.find((a) => a.id === 'king_lair');
  assert.deepEqual([king.hidden, king.quest], [true, 'primary']);
  assert.equal(model.pois.find((p) => p.id === 'safe').hidden, false);
  assert.equal(model.pois.find((p) => p.id === 'gate_valscura').hidden, true);
});

test('spedizione: sale svelate prima che i nemici si sveglino, Boss solo a barriera aperta, azzerata all’uscita', () => {
  const game = foggy(30);
  assert.ok(enterDungeon(game, 'crypt'));
  E.updateExplore(game);
  const { layout, rooms } = game.dungeon;
  const room = (id) => layout.rooms.find((r) => r.id === id);
  assert.ok(E.isPartSeen(game, room('entry')) && !E.isPartSeen(game, room('hall')));
  assert.equal(E.nextUnseenRoom(game).id, 'hall');
  game.hero.y = 2230 + 130;
  E.updateExplore(game);
  assert.ok(E.isPartSeen(game, room('hall')) && !rooms.hall.active);
  game.hero.y = 1050;
  E.updateExplore(game);
  assert.ok(!E.isPartSeen(game, room('boss')));
  game.dungeon.open = true;
  E.updateExplore(game);
  assert.ok(E.isPartSeen(game, room('boss')));
  assert.equal(E.nextUnseenRoom(game), null);
  game.dungeon = null;
  E.updateExplore(game);
  assert.equal(game.dungeonSeen, null);
});
