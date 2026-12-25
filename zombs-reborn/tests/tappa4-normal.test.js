// Rete di sicurezza della Tappa 4: la difficoltà Normale resta identica, tiro per tiro.
// `UPDATE_GOLDEN=1 node --test tests/tappa4-normal.test.js` rigenera la fotografia
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resetWorld, restoreRandom, newGame, seedRandom, refill, damageMob } from './helpers3b.js';

const { travelTo } = await import('../src/game/ZoneSystem.js');
const { updateSpawns, initSpawns } = await import('../src/game/SpawnSystem.js');
const { generateWorld } = await import('../src/game/WorldSystem.js');

const FIXTURE = new URL('./fixtures/normal-golden.json', import.meta.url);
afterEach(restoreRandom);

function counted(fn) {
  const random = Math.random;
  let calls = 0;
  Math.random = () => { calls += 1; return random(); };
  try {
    fn();
  } finally {
    Math.random = random;
  }
  return calls;
}

const mobs = (game) => game.mobs.filter((m) => !m.def.dummy).map((m) => [
  m.def.id, m.def.level, m.def.hp, m.def.damage, Math.round(m.x), Math.round(m.y),
]);

function snapshot() {
  resetWorld();
  const game = newGame(20);
  game.worldSeed = 987654;
  seedRandom(4242);
  const out = {};
  out.spawnCalls = counted(() => { generateWorld(game); initSpawns(game); });
  out.lightshire = mobs(game);
  out.nodes = game.nodes.length;
  seedRandom(4242);
  out.travelCalls = counted(() => travelTo(game, 'valscura'));
  out.valscura = mobs(game);
  // Fuori dal villaggio: uccisioni e loot di tutta la zona, poi il respawn
  Object.assign(game.hero, { x: 1440, y: 900 });
  refill(game);
  seedRandom(99);
  game.gold = 0;
  out.killCalls = counted(() => {
    game.mobGrid.rebuild(game.mobs);
    for (const m of [...game.mobs]) damageMob(game, m, 1e9, { silent: true });
  });
  out.gold = game.gold;
  out.drops = game.drops.filter((d) => d.kind === 'item').map((d) => [d.item.slot, d.item.rarity, d.item.level]);
  seedRandom(5);
  out.respawnCalls = counted(() => { updateSpawns(game, 0.1); updateSpawns(game, 120); });
  out.respawn = mobs(game);
  return out;
}

test('Normale resta bit-identica: mob, livelli, loot e numero di tiri casuali', () => {
  const now = snapshot();
  if (process.env.UPDATE_GOLDEN) fs.writeFileSync(FIXTURE, `${JSON.stringify(now)}\n`);
  assert.deepEqual(now, JSON.parse(fs.readFileSync(FIXTURE, 'utf8')));
});
