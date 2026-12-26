// S3A.4: un arco per spedizione nelle cinque regioni, libero con ogni seed, e apre il pannello giusto
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config, Game, sound } from './helpers3b.js';

const { generateWorld } = await import('../src/game/WorldSystem.js');
const { findTarget, interactNearby, arrive } = await import('../src/game/InteractionSystem.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const { ZONES, EXPEDITIONS } = config;

test('ogni spedizione ha un solo ingresso, due per regione, lontano da villaggio e varchi', () => {
  const all = Object.values(ZONES).flatMap((z) => z.entrances.map((e) => ({ ...e, zone: z })));
  assert.deepEqual(all.map((e) => e.id).sort(), EXPEDITIONS.map((e) => e.id).sort());
  for (const z of Object.values(ZONES)) assert.equal(z.entrances.length, 2, z.id);
  for (const e of all) {
    assert.ok(Math.hypot(e.x - e.zone.village.x, e.y - e.zone.village.y) > e.zone.village.radius + 100, e.id);
    for (const p of [...e.zone.waypoints, ...e.zone.exits]) assert.ok(Math.hypot(e.x - p.x, e.y - p.y) > 150, `${e.id}: ${p.id}`);
  }
});

test('con qualunque seed nessun ostacolo copre un ingresso', () => {
  const game = new Game({ sound });
  game.startFromMenu(false, { classId: 'warrior' });
  for (const zone of Object.values(ZONES)) {
    game.currentZone = zone.id;
    for (let seed = 1; seed <= 25; seed++) {
      game.worldSeed = seed * 7717;
      generateWorld(game);
      for (const e of zone.entrances) {
        const hit = game.nodes.find((n) => Math.hypot(n.x - e.x, n.y - e.y) < n.radius * 0.75 + 18);
        assert.equal(hit, undefined, `${zone.id} ${e.id} seed ${seed}`);
      }
    }
  }
});

test('clic o [E] sull’arco aprono il pannello sulla sua spedizione; in squadra lo apre il client', () => {
  const game = new Game({ sound });
  game.startFromMenu(false, { classId: 'warrior' });
  const [crypt] = ZONES.lightshire.entrances;
  const order = findTarget(game, crypt.x, crypt.y);
  assert.equal(order.kind, 'entrance');
  Object.assign(game.hero, { x: crypt.x, y: crypt.y + 20 });
  assert.ok(interactNearby(game));
  assert.equal(game.panel, 'dungeon');
  assert.equal(game.dungeonPick, 'crypt');

  Object.assign(game, { panel: null, dungeonPick: null, party: {} });
  arrive(game, order);
  assert.equal(game.panel, null);
});
