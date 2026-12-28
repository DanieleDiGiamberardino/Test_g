// Vertical slice visiva: profili solo per le regioni scelte, disegno deterministico e di sola lettura
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, resetWorld, restoreRandom } from './helpers3b.js';

const { ZONES, EXPEDITIONS } = await import('../src/data/config.js');
const { SCENE_LOOKS } = await import('../src/data/sceneLooks.js');
const { landscapeOf } = await import('../src/data/landscape.js');
const { sceneLook, setSceneLooks } = await import('../src/game/render/scene/index.js');
const { rebuildTerrainCache } = await import('../src/game/render/TerrainRenderer.js');
const { groundShadow, isLit, setLight } = await import('../src/game/render/scene/shadows.js');
const { field } = await import('../src/game/render/scene/textures.js');
const { generateWorld } = await import('../src/game/WorldSystem.js');

afterEach(() => { restoreRandom(); setSceneLooks(true); setLight(null); });

function recorder() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, key) => (...args) => {
      calls.push([key, ...args]);
      if (key === 'measureText') return { width: 80 };
      return key.startsWith('create') ? { addColorStop: (...a) => calls.push(['stop', ...a]) } : undefined;
    },
    set: (_, key, value) => { calls.push([key, typeof value === 'object' ? 'gradient' : value]); return true; },
  });
  return { ctx, calls };
}

const gameIn = (zone) => {
  resetWorld();
  const game = newGame(20);
  game.currentZone = zone;
  game.worldSeed = 42;
  generateWorld(game);
  return game;
};
const bake = (game) => {
  const { ctx, calls } = recorder();
  rebuildTerrainCache({ terrainCanvas: { getContext: () => ctx } }, game);
  return JSON.stringify(calls);
};

test('profilo solo per Lightshire, Deserto e la Cripta, e si può spegnere', () => {
  assert.deepEqual(Object.keys(SCENE_LOOKS), ['lightshire', 'deserto']);
  for (const id of Object.keys(ZONES)) assert.equal(sceneLook({ currentZone: id }), SCENE_LOOKS[id] || null, id);
  // Al buio solo la spedizione pilota: le altre nove restano sul disegno classico
  assert.equal(EXPEDITIONS.length, 10);
  for (const { id } of EXPEDITIONS) assert.equal(Boolean(sceneLook({ currentZone: 'lightshire', dungeon: { id } })?.dark), id === 'crypt', id);
  setSceneLooks(false);
  assert.equal(sceneLook({ currentZone: 'lightshire', dungeon: { id: 'crypt' } }), null);
  assert.equal(sceneLook({ currentZone: 'lightshire' }), null);
});

test('terreno: stesso seme = stesso disegno, niente Math.random, stato di gioco intatto', () => {
  for (const zone of Object.keys(SCENE_LOOKS)) {
    const game = gameIn(zone);
    const before = JSON.stringify([game.nodes, game.hero.x, game.worldSeed]);
    const roll = Math.random;
    Math.random = () => assert.fail('Math.random nel terreno');
    const first = bake(game);
    assert.equal(bake(game), first, zone);
    game.worldSeed = 43;
    assert.notEqual(bake(game), first, zone);
    game.worldSeed = 42;
    Math.random = roll;
    assert.equal(JSON.stringify([game.nodes, game.hero.x, game.worldSeed]), before);
  }
});

test('le altre regioni non cambiano con i profili accesi o spenti', () => {
  for (const zone of ['valscura', 'tundra', 'ossidiana']) {
    const game = gameIn(zone);
    const on = bake(game);
    setSceneLooks(false);
    assert.equal(bake(game), on, zone);
    setSceneLooks(true);
  }
});

test('ombra: senza luce attiva resta l’ellisse nera di sempre', () => {
  assert.equal(isLit(), false);
  const { ctx, calls } = recorder();
  groundShadow(ctx, 1, 2, 3, 4);
  assert.deepEqual(calls, [['fillStyle', 'rgba(0, 0, 0, 0.3)'], ['beginPath'], ['ellipse', 1, 2, 3, 4, 0, 0, Math.PI * 2], ['fill']]);
});

test('rumore delle texture: tra 0 e 1 e senza giunte ai bordi', () => {
  const size = 128;
  const f = field(size, 5, 11, 3, 2);
  assert.ok(f.every((v) => v >= 0 && v <= 1));
  const step = (a, b) => Math.abs(f[a] - f[b]);
  let inside = 0;
  let seam = 0;
  for (let i = 0; i < size; i++) {
    seam = Math.max(seam, step(i * size, i * size + size - 1), step(i, (size - 1) * size + i));
    for (let k = 1; k < size; k++) inside = Math.max(inside, step(i * size + k, i * size + k - 1), step(k * size + i, (k - 1) * size + i));
  }
  assert.ok(seam <= inside, `${seam} > ${inside}`);
});

test('Oasi: lo specchio d’acqua non copre stazioni, case, Portali o abitanti', () => {
  const zone = ZONES.deserto;
  const [pool] = landscapeOf('deserto').pools;
  const inside = (x, y) => ((x - pool.x) / (pool.rx + 12)) ** 2 + ((y - pool.y) / (pool.ry + 12)) ** 2 < 1;
  const points = [...Object.values(zone.camp), zone.stash, zone.portal, ...zone.npcs, ...zone.waypoints, ...zone.exits,
    ...zone.houses.flatMap((h) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => ({ x: h.x + h.w * i, y: h.y + h.h * j })))];
  for (const p of points) assert.ok(!inside(p.x, p.y), JSON.stringify(p));
});

test('moduli nuovi: niente Math.random né shadowBlur, sotto le 350 righe', () => {
  const root = new URL('../src/game/render/scene/', import.meta.url);
  for (const url of [...fs.readdirSync(root).map((f) => new URL(f, root)), new URL('../src/data/sceneLooks.js', import.meta.url)]) {
    const code = fs.readFileSync(url, 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur'), url.pathname);
    assert.ok(code.split('\n').length < 350, url.pathname);
  }
});
