// Fase 1: le 5 regioni di Aldemara, collegamenti, sblocchi, fasce e sentieri nuovi
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, config } from './helpers3b.js';

const { travelTo, canTravel, getZone } = await import('../src/game/ZoneSystem.js');
const { generateWorld, resolveCollisions } = await import('../src/game/WorldSystem.js');
const { setDifficulty, areaLevels, zoneLevels } = await import('../src/game/DifficultySystem.js');
const { getObjectiveExit } = await import('../src/game/ObjectiveGuide.js');
const { defaultSettings, applySettings, settingsValid, unlockedFor } = await import('../server/settings.js');
const { ZONES, ENEMY_TYPES, WORLD_SIZE } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const IDS = ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'];
const LINKS = ['deserto-lightshire', 'deserto-ossidiana', 'deserto-tundra', 'lightshire-valscura', 'ossidiana-tundra', 'tundra-valscura'];

test('regioni: cinque zone, sei collegamenti percorribili nei due sensi', () => {
  assert.deepEqual(Object.keys(ZONES), IDS);
  const links = new Set();
  for (const zone of Object.values(ZONES)) {
    for (const exit of zone.exits) {
      assert.ok(ZONES[exit.to].exits.some((e) => e.to === zone.id), `${zone.id} → ${exit.to} senza ritorno`);
      links.add([zone.id, exit.to].sort().join('-'));
    }
  }
  assert.deepEqual([...links].sort(), LINKS);
});

test('regioni: dai varchi si arriva su un punto libero, su più semi', () => {
  for (const seed of [1, 987654, 4242, 31337, 7, 2026]) {
    const game = newGame(30);
    game.worldSeed = seed;
    for (const zone of Object.values(ZONES)) {
      game.currentZone = zone.id;
      generateWorld(game);
      for (const spot of zone.exits.flatMap((e) => [e, e.arrive])) {
        const ent = { x: spot.x, y: spot.y, radius: game.hero.radius };
        resolveCollisions(game, ent);
        assert.ok(Math.hypot(ent.x - spot.x, ent.y - spot.y) < 1, `${zone.id} seme ${seed}: ${spot.x},${spot.y} occupato`);
        assert.ok(spot.x > 0 && spot.x < WORLD_SIZE && spot.y > 0 && spot.y < WORLD_SIZE);
      }
    }
  }
});

test('regioni: il giro completo passa da tutti i varchi', () => {
  const game = newGame(30);
  for (const to of ['deserto', 'tundra', 'ossidiana', 'deserto', 'lightshire', 'valscura', 'tundra', 'valscura', 'lightshire']) {
    const exit = getZone(game).exits.find((e) => e.to === to);
    assert.ok(exit, `${game.currentZone} non porta a ${to}`);
    const from = game.currentZone;
    assert.ok(travelTo(game, to, { viaGate: true }));
    const back = ZONES[to].exits.find((e) => e.to === from);
    assert.deepEqual([game.hero.x, game.hero.y], [back.arrive.x, back.arrive.y]);
  }
});

test('regioni: sblocco per livello oppure per Boss', () => {
  const game = newGame(9);
  for (const id of ['deserto', 'tundra', 'ossidiana']) assert.equal(canTravel(game, id), false, id);
  // Ogni Boss apre solo la regione dopo la sua
  const chain = [['ratkin_king', 'valscura'], ['ash_lord', 'deserto'], ['dune_dragon', 'tundra'], ['frost_dragon', 'ossidiana']];
  chain.forEach(([boss, zone], i) => {
    game.bestiary[boss] = 1;
    assert.ok(canTravel(game, zone), zone);
    for (const [, next] of chain.slice(i + 1)) assert.equal(canTravel(game, next), false, next);
  });
  for (const [level, zone] of [[7, 'valscura'], [13, 'deserto'], [19, 'tundra'], [25, 'ossidiana']]) {
    assert.equal(canTravel(newGame(level - 1), zone), false, zone);
    assert.ok(canTravel(newGame(level), zone), zone);
  }
  // Chi c'era già arrivato con le regole di prima non resta chiuso fuori
  const old = newGame(9);
  old.discoveredPortals = ['lightshire', 'deserto_ridge'];
  assert.ok(canTravel(old, 'deserto'));
});

test('regioni: fasce valide per ogni area e difficoltà, crescenti allontanandosi', () => {
  const floors = { normal: [1, 30], heroic: [30, 40], nightmare: [41, 60], torment: [61, 80] };
  for (const [id, [lo, hi]] of Object.entries(floors)) {
    resetWorld();
    const game = newGame(80);
    game.dungeonClears.citadel = 1;
    if (id !== 'normal') assert.ok(setDifficulty(game, id));
    for (const zone of Object.values(ZONES)) {
      for (const spawn of zone.spawns) {
        const band = areaLevels(game, spawn);
        assert.ok(band && band[0] >= lo && band[1] <= hi && band[0] <= band[1], `${id} ${spawn.id} ${band}`);
      }
      const fields = zone.spawns.filter((s) => !ENEMY_TYPES[s.type].isBoss);
      const dist = (s) => Math.hypot(s.x - zone.village.x, s.y - zone.village.y);
      if (id !== 'normal') {
        fields.sort((a, b) => dist(a) - dist(b)).reduce((prev, s) => {
          assert.ok(areaLevels(game, s)[0] >= prev, `${id} ${s.id}`);
          return areaLevels(game, s)[0];
        }, 0);
      }
      assert.ok(zoneLevels(game, zone)[1] <= hi);
    }
  }
});

test('regioni: i sentieri nuovi non tolgono ostacoli al seme del golden', () => {
  const game = newGame(20);
  game.worldSeed = 987654;
  for (const id of ['lightshire', 'valscura']) {
    game.currentZone = id;
    generateWorld(game);
    const count = game.nodes.length;
    const { gateTrails } = ZONES[id];
    ZONES[id].gateTrails = [];
    generateWorld(game);
    ZONES[id].gateTrails = gateTrails;
    assert.equal(game.nodes.length, count, id);
  }
});

test('obiettivo lontano: si indica il primo varco del percorso', () => {
  const game = newGame(25);
  game.milestones.done.m_king = game.milestones.claimed.m_king = true;
  assert.ok(travelTo(game, 'ossidiana'));
  // Il Signore delle Ceneri è a Valscura: da Ossidiana si passa dalla Tundra o dal Deserto
  assert.ok(['tundra', 'deserto'].includes(getObjectiveExit(game).to));
});

test('lobby co-op: si scelgono solo le regioni aperte al Leader', () => {
  const rookie = { level: 3, bestiary: {}, dungeonClears: {}, account: null };
  assert.deepEqual(unlockedFor(rookie).zones, ['lightshire']);
  assert.equal(applySettings(defaultSettings(), { zone: 'ossidiana' }, rookie).zone, 'lightshire');
  assert.equal(settingsValid({ ...defaultSettings(), zone: 'tundra' }, rookie), false);
  const veteran = { level: 25, bestiary: {}, dungeonClears: {}, account: null };
  assert.deepEqual(unlockedFor(veteran).zones, IDS);
  assert.equal(applySettings(defaultSettings(), { zone: 'ossidiana' }, veteran).zone, 'ossidiana');
});
