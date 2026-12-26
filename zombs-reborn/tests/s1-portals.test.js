// Fase 1: Portali di Aldemara — scoperta, teletrasporto, salvataggi per slot e squadra
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, saveGame, loadGame, run, config } from './helpers3b.js';
import { coopGame, hero, member, step } from './helpers-coop.js';

const { discoverPortals, teleportToPortal, DISCOVER_RADIUS } = await import('../src/game/PortalSystem.js');
const { PORTALS, PORTAL_BY_ID, sanitizePortals } = await import('../src/game/Portals.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { Save } = await import('../src/core/Save.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { collectRewards } = await import('../src/coop/CoopRewards.js');
const { buildState } = await import('../src/net/Snapshot.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const stand = (h, id, dx = 0) => Object.assign(h, { x: PORTAL_BY_ID[id].x + dx, y: PORTAL_BY_ID[id].y });

test('Portali: id unici, uno per regione più quelli avanzati; solo Lightshire è noto all’inizio', () => {
  assert.equal(new Set(PORTALS.map((p) => p.id)).size, PORTALS.length);
  for (const id of Object.keys(config.ZONES)) assert.ok(PORTALS.some((p) => p.zone === id), id);
  assert.deepEqual(newGame(30).discoveredPortals, ['lightshire']);
  assert.deepEqual(sanitizePortals(['finto', 'tundra', 'tundra'], null), ['lightshire', 'tundra']);
});

test('Portali: si scopre entro 160 px, una volta sola, con avviso', () => {
  const game = newGame(30);
  assert.ok(travelTo(game, 'deserto'));
  stand(game.hero, 'deserto_ridge', DISCOVER_RADIUS + 5);
  discoverPortals(game);
  assert.equal(game.discoveredPortals.includes('deserto_ridge'), false);
  stand(game.hero, 'deserto_ridge', DISCOVER_RADIUS - 5);
  game.toasts = [];
  run(game, 0.1);
  discoverPortals(game);
  assert.ok(game.discoveredPortals.includes('deserto_ridge'));
  assert.equal(game.toasts.filter((t) => t.title === 'PORTALE SCOPERTO: Portale della Cresta').length, 1);
});

test('Portali: teletrasporto solo verso quelli scoperti, anche nella stessa zona', () => {
  const game = newGame(30);
  assert.equal(teleportToPortal(game, 'tundra'), false);
  assert.equal(teleportToPortal(game, 'finto'), false);
  game.discoveredPortals = sanitizePortals(['tundra', 'tundra_north']);
  assert.ok(teleportToPortal(game, 'tundra'));
  assert.equal(game.currentZone, 'tundra');
  const mobs = game.mobs;
  assert.ok(teleportToPortal(game, 'tundra_north'));
  assert.equal(game.mobs, mobs, 'la zona non si rigenera');
  assert.ok(Math.hypot(game.hero.x - PORTAL_BY_ID.tundra_north.x, game.hero.y - PORTAL_BY_ID.tundra_north.y) < DISCOVER_RADIUS);
  game.dungeon = {};
  assert.equal(teleportToPortal(game, 'lightshire'), false);
});

test('Portali: si salvano nel proprio slot; un salvataggio senza campo parte da Lightshire', () => {
  const game = newGame(30);
  game.discoveredPortals = sanitizePortals(['valscura']);
  Object.assign(game, { saveSlot: 2, savedAt: null });
  saveGame(game);
  assert.deepEqual(Save.load(2).discoveredPortals, ['lightshire', 'valscura']);
  Object.assign(game, { saveSlot: 1, savedAt: null });
  game.discoveredPortals = sanitizePortals();
  saveGame(game);
  assert.ok(loadGame(game, 2));
  assert.deepEqual(game.discoveredPortals, ['lightshire', 'valscura']);
  const old = Save.load(1);
  delete old.discoveredPortals;
  Save.save(old, 1);
  assert.ok(loadGame(game, 1));
  assert.deepEqual(game.discoveredPortals, ['lightshire']);
});

test('co-op: la scoperta vale per tutta la squadra e arriva al salvataggio del client', () => {
  const game = coopGame();
  const at = PORTAL_BY_ID.lightshire;
  Object.assign(hero(game, 'h1'), { x: at.x, y: at.y });
  game.discoveredPortals = sanitizePortals();
  member(game, 'h1').discoveredPortals = sanitizePortals();
  // h1 raggiunge da solo un Portale lontano dal compagno
  game.party.runAs('h1', () => game.party.onPortal('valscura'));
  for (const id of ['h1', 'h2']) {
    assert.ok(member(game, id).discoveredPortals.includes('valscura'), id);
    const rewards = collectRewards(member(game, id));
    assert.ok(rewards.events.some((e) => e.type === 'portal' && e.id === 'valscura'), id);
    const profile = newGame(30);
    applyRewards(profile, rewards);
    assert.ok(Save.load(profile.saveSlot).discoveredPortals.includes('valscura'), id);
  }
  assert.deepEqual(buildState(game, member(game, 'h2')).me.wp, ['lightshire', 'valscura']);
});

test('co-op: il passo di squadra scopre i Portali e un UPDATE_HERO vecchio non li cancella', () => {
  const game = coopGame();
  const old = { ...member(game, 'h1'), discoveredPortals: ['lightshire'] };
  member(game, 'h1').discoveredPortals = ['lightshire', 'tundra'];
  assert.ok(game.updateHero('h1', old));
  assert.deepEqual(member(game, 'h1').discoveredPortals, ['lightshire', 'tundra']);
  for (const id of ['h1', 'h2']) member(game, id).discoveredPortals = ['lightshire'];
  for (const id of ['h1', 'h2']) stand(hero(game, id), 'lightshire', id === 'h1' ? 0 : 600);
  game.party.runAs('h1', () => game.party.onPortal('lightshire'));
  step(game, 0.1);
  assert.deepEqual(member(game, 'h2').discoveredPortals, ['lightshire']);
});

test('co-op: teletrasporta solo il Leader, con tutta la squadra', () => {
  const game = coopGame();
  for (const id of ['h1', 'h2']) member(game, id).discoveredPortals = sanitizePortals(['valscura']);
  game.command('h2', 'TRAVEL', { portal: 'valscura' });
  assert.equal(game.currentZone, 'lightshire');
  game.command('h1', 'TRAVEL', { portal: 'valscura' });
  assert.equal(game.currentZone, 'valscura');
  for (const id of ['h1', 'h2']) assert.ok(Math.abs(hero(game, id).x - PORTAL_BY_ID.valscura.x) < 80, id);
  // Vecchio formato e Portali ignoti: nessun effetto
  game.command('h1', 'TRAVEL', { zone: 'lightshire' });
  game.command('h1', 'TRAVEL', { portal: 'ossidiana' });
  assert.equal(game.currentZone, 'valscura');
});
