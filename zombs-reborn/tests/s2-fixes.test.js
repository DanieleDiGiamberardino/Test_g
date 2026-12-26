// S2.0: tana del Drago d'Ossidiana libera ed etichette del villaggio distanziate
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame } from './helpers3b.js';

const { travelTo } = await import('../src/game/ZoneSystem.js');
const { ZONES, ENEMY_TYPES } = await import('../src/data/config.js');
afterEach(restoreRandom);

test('nessun branco abbastanza vicino da aggregarsi insieme al Drago d’Ossidiana', () => {
  resetWorld();
  const game = newGame(30);
  assert.ok(travelTo(game, 'ossidiana'));
  const lair = ZONES.ossidiana.spawns.find((s) => s.type === 'obsidian_dragon');
  const near = game.mobs.filter((m) => !m.def.dragon && !m.def.dummy)
    .filter((m) => Math.hypot(m.x - lair.x, m.y - lair.y) < ENEMY_TYPES.obsidian_dragon.aggro + m.def.aggro);
  assert.equal(near.length, 0);
});

test('Portale Mitico e Baule Condiviso hanno scritte su righe diverse', () => {
  for (const id of ['valscura', 'deserto', 'tundra', 'ossidiana']) {
    const { portal, stash } = ZONES[id];
    // Scritta del Portale a -50 (-62 al massimo), del Baule a -30
    assert.ok((portal.y - 50) - (stash.y - 30) >= 15, id);
  }
});
