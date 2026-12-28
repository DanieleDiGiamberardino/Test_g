// Blocco Visivo B: cinque regioni con profilo, e Lightshire, Deserto e Cripta identici al Blocco A
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { newGame, resetWorld, restoreRandom } from './helpers3b.js';

const { EXPEDITION_BY_ID } = await import('../src/data/config.js');
const { DUNGEON_LAYOUTS } = await import('../src/data/dungeonLayouts.js');
const { DUNGEON_LOOKS, SCENE_LOOKS } = await import('../src/data/sceneLooks.js');
const { landscapeOf } = await import('../src/data/landscape.js');
const { rebuildTerrainCache } = await import('../src/game/render/TerrainRenderer.js');
const { drawAir, drawClouds, drawMotes } = await import('../src/game/render/scene/ambience.js');
const { drawGlows, outdoorGlows } = await import('../src/game/render/scene/glow.js');
const { drawDrift, drawMist } = await import('../src/game/render/scene/drift.js');
const { streamPoints } = await import('../src/game/render/scene/streamPoints.js');
const { cloudTile } = await import('../src/game/render/scene/textures.js');
const { ZONES } = await import('../src/data/config.js');
const { darkFloor } = await import('../src/game/render/scene/dungeonFloor.js');
const { generateWorld } = await import('../src/game/WorldSystem.js');

afterEach(() => { restoreRandom(); delete globalThis.document; });

const all = () => true;
const view = (now, reduced = false) => ({ now, reduced, visible: all, camX: 800, camY: 1000, w: 1280, h: 720 });
// Tre decimali: le ultime cifre di seno e coseno cambiano da una versione di Node all'altra
const plain = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);

// Registra ogni chiamata, pixel delle trame compresi
function recorder(log) {
  return new Proxy({}, {
    get: (_, key) => (...args) => {
      if (key === 'putImageData') log.push([key, createHash('sha1').update(args[0].data).digest('hex')]);
      else log.push([key, ...args.map((a) => (typeof a === 'object' ? 'obj' : plain(a)))]);
      if (key === 'measureText') return { width: 80 };
      if (key === 'createImageData') return { data: new Uint8ClampedArray(args[0] * args[1] * 4) };
      return String(key).startsWith('create') ? { addColorStop: (...a) => log.push(['stop', ...a.map(plain)]) } : undefined;
    },
    set: (_, key, value) => { log.push([`=${String(key)}`, typeof value === 'object' ? 'obj' : plain(value)]); return true; },
  });
}

function withCanvas(log) {
  globalThis.document = { createElement: () => { const ctx = recorder(log); return { width: 1, height: 1, getContext: () => ctx }; } };
}

const gameIn = (zone) => {
  resetWorld();
  const game = newGame(30);
  Object.assign(game, { currentZone: zone, worldSeed: 42 });
  generateWorld(game);
  game.hero.level = 30;
  return game;
};

const print = (log) => createHash('sha1').update(JSON.stringify(log)).digest('hex').slice(0, 16);

function drawAirOf(ctx, game, look, env) {
  drawClouds(ctx, game, look, env);
  drawGlows(ctx, outdoorGlows(game, env.now, env.reduced, all));
  drawMotes(ctx, game, look, game.nodes.filter((n) => n.type === 'tree').slice(0, 8), env);
  drawAir(ctx, look, env);
}

// Prese prima del Blocco B: se cambiano, è cambiato un disegno già approvato
const APPROVED = { lightshire: '1276a52a6ebcad64', deserto: '70749ba76850c6c0', crypt: 'c37ef74f76a8a908' };

test('Lightshire, Deserto e Cripta disegnano esattamente quanto approvato nel Blocco A', () => {
  const found = {};
  for (const zone of ['lightshire', 'deserto']) {
    const game = gameIn(zone);
    const log = [];
    withCanvas(log);
    rebuildTerrainCache({ terrainCanvas: { getContext: () => recorder(log) } }, game);
    for (const reduced of [false, true]) drawAirOf(recorder(log), game, SCENE_LOOKS[zone], view(3, reduced));
    found[zone] = print(log);
  }
  const log = [JSON.stringify(DUNGEON_LOOKS.crypt)];
  withCanvas(log);
  darkFloor(DUNGEON_LAYOUTS.catacomb, { ...EXPEDITION_BY_ID.crypt.theme, ...DUNGEON_LOOKS.crypt.floor }, DUNGEON_LOOKS.crypt);
  found.crypt = print(log);
  assert.deepEqual(found, APPROVED);
});

const NEW = ['valscura', 'tundra', 'ossidiana'];
const luma = (hex) => [1, 3, 5].reduce((sum, at, i) => sum + parseInt(hex.slice(at, at + 2), 16) * [0.299, 0.587, 0.114][i], 0) / 255;

test('ogni profilo ha tutto ciò che il disegno legge, con colori validi', () => {
  for (const [id, look] of Object.entries(SCENE_LOOKS)) {
    for (const key of ['ground', 'road', 'village', 'plaza', 'light', 'air']) assert.ok(look[key], `${id}.${key}`);
    assert.equal(look.ground.tile.stops.length, 4, id);
    const walk = (v, path) => {
      if (typeof v === 'string' && v.startsWith('#')) assert.match(v, /^#[\da-f]{6}$/i, path);
      else if (v && typeof v === 'object') for (const [k, o] of Object.entries(v)) walk(o, `${path}.${k}`);
      else if (typeof v === 'number') assert.ok(Number.isFinite(v), path);
    };
    walk(look, id);
  }
});

test('chiarezza del terreno: neve sotto il bianco, basalto mai nero, muschio nel mezzo', () => {
  const range = (id) => { const { stops } = SCENE_LOOKS[id].ground.tile; return [luma(stops[0]), luma(stops[3])]; };
  assert.ok(range('tundra')[1] < 0.89, `neve ${range('tundra')[1]}`);
  assert.ok(range('ossidiana')[0] > 0.17, `basalto ${range('ossidiana')[0]}`);
  for (const id of NEW) assert.ok(range(id)[1] - range(id)[0] > 0.15, `${id}: trama piatta`);
});

test('biomi nuovi: vivi a effetti pieni, fermi e senza particelle con effetti ridotti', () => {
  for (const zone of NEW) {
    const game = gameIn(zone);
    withCanvas([]);
    const look = SCENE_LOOKS[zone];
    const drawn = (draw) => { const log = []; draw(recorder(log)); return JSON.stringify(log); };
    const air = (env) => (ctx) => { drawMist(ctx, game, look, env); drawDrift(ctx, game, look, env); };
    const before = JSON.stringify([game.nodes, game.hero.x, game.hero.y]);
    const roll = Math.random;
    Math.random = () => assert.fail('Math.random nel disegno');
    assert.equal(drawn(air(view(1, true))), '[]', zone);
    assert.notEqual(drawn(air(view(1))), drawn(air(view(7.3))), zone);
    assert.equal(drawn(air(view(1))), drawn(air(view(1))), zone);
    const glows = (now, reduced) => JSON.stringify(outdoorGlows(game, now, reduced, all, look.glows));
    assert.equal(glows(1, true), glows(7.3, true), zone);
    assert.notEqual(glows(1, false), glows(7.3, false), zone);
    // Oltre la Normale le particelle sono quelle della difficoltà
    game.difficulty = 'heroic';
    assert.equal(drawn((ctx) => drawDrift(ctx, game, look, view(1))), '[]', zone);
    Math.random = roll;
    assert.equal(JSON.stringify([game.nodes, game.hero.x, game.hero.y]), before, zone);
  }
});

test('luci di regione: il profilo nomina solo landmark e ostacoli veri; la Forgia Spenta resta spenta', () => {
  for (const zone of NEW) {
    const { landmarks = {}, nodes = {} } = SCENE_LOOKS[zone].glows;
    const kinds = landscapeOf(zone).landmarks.map((p) => p.kind);
    for (const kind of Object.keys(landmarks)) assert.ok(kinds.includes(kind), `${zone}: ${kind}`);
    for (const type of Object.keys(nodes)) assert.ok(ZONES[zone].nodeTypes.includes(type), `${zone}: ${type}`);
  }
  assert.equal(SCENE_LOOKS.ossidiana.glows.landmarks.forge, undefined);
});

test('lava: alone tenue vicino a ponti e strade, pieno lontano', () => {
  const game = gameIn('ossidiana');
  const { lava } = streamPoints(game, ZONES.ossidiana);
  assert.ok(lava.some(([, , k]) => k === 0.2) && lava.some(([, , k]) => k === 1));
});

test('nuvole e foschia: una trama per tinta', () => {
  withCanvas([]);
  assert.notEqual(cloudTile([1, 2, 3]), cloudTile([4, 5, 6]));
  assert.equal(cloudTile([1, 2, 3]), cloudTile([1, 2, 3]));
});

test('preavvisi in Ossidiana: filo scuro sotto il rosso, altrove il bordo di sempre', async () => {
  const { drawTelegraphOutlines } = await import('../src/game/render/EffectsRenderer.js');
  const mobs = [{ telegraph: { shape: 'circle', x: 1, y: 2, radius: 40, time: 0.5, windup: 1 } }];
  const styles = (backing) => { const log = []; drawTelegraphOutlines(recorder(log), mobs, [], backing); return log.filter(([k]) => k === '=strokeStyle').map(([, v]) => v); };
  assert.deepEqual(styles(SCENE_LOOKS.ossidiana.outline), [SCENE_LOOKS.ossidiana.outline, '#ef4444']);
  for (const id of ['lightshire', 'valscura', 'deserto', 'tundra']) assert.deepEqual(styles(SCENE_LOOKS[id].outline), ['#ef4444'], id);
});
