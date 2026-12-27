// Ciclo 2: il disegno nuovo è deterministico, senza Math.random né shadowBlur, e i file restano snelli
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './helpers3b.js';

const { ZONES } = await import('../src/data/config.js');
const { LANDSCAPES } = await import('../src/data/landscape.js');
const { RNG } = await import('../src/core/RNG.js');
const { drawBiomeGround } = await import('../src/game/render/world/biomeGround.js');
const { roadPaths, drawRoads } = await import('../src/game/render/world/roads.js');
const { streamPaths, drawStreams, crossings, drawCrossings } = await import('../src/game/render/world/streams.js');
const { drawPlazas } = await import('../src/game/render/world/plazas.js');
const { drawLair, lairOf } = await import('../src/game/render/world/lairs.js');
const { drawLandmarks } = await import('../src/game/render/LandmarkRenderer.js');
const { drawZoneEvent, drawEventLabel, drawEventMark, drawBountyMark } = await import('../src/game/render/ZoneEventRenderer.js');
const { ZONE_EVENTS } = await import('../src/data/zoneEvents.js');

const dir = (path) => fs.readdirSync(new URL(path, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => path + f);
const FILES = [
  ...dir('../src/game/render/world/'), ...dir('../src/data/landscape/'), ...dir('../src/game/render/art/world/').filter((f) => f.includes('landmark')),
  ...['landscape', 'zoneEvents', 'bounties'].map((f) => `../src/data/${f}.js`),
  ...['ZoneEventSystem', 'ZoneEventState', 'ZoneEventRewards', 'BountyGuide', 'BountySystem', 'InteractionSystem', 'CombatSystem', 'Game', 'Renderer', 'DungeonSystem'].map((f) => `../src/game/${f}.js`),
  ...['ZoneEventRenderer', 'LandmarkRenderer', 'MinimapRenderer', 'TacticalMapRenderer', 'TerrainRenderer', 'mapIcons'].map((f) => `../src/game/render/${f}.js`),
  '../src/ui/QuestTracker.js', '../src/net/Snapshot.js', '../src/net/ViewState.js', '../src/net/applyRewards.js',
];
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

// Registra ogni chiamata e ogni assegnazione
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

test('file nuovi e modificati sotto le 350 righe; nel disegno niente Math.random né shadowBlur', () => {
  for (const path of FILES) {
    const text = read(path);
    assert.ok(text.split('\n').length <= 350, path);
    if (/render|landscape|ZoneEvent|BountyGuide/.test(path)) assert.ok(!/Math\.random|shadowBlur/.test(text), path);
  }
});

test('terreno: stesso seme = stesse chiamate, seme diverso = disegno diverso', () => {
  const paint = (zone, seed) => {
    const { ctx, calls } = recorder();
    const scene = new RNG(seed).fork('scene');
    const landscape = LANDSCAPES[zone.id];
    drawBiomeGround(ctx, zone.id, scene.fork('ground'));
    const roads = roadPaths(zone, scene);
    const streams = streamPaths(landscape.streams, scene);
    drawStreams(ctx, streams, [{ x: 900, y: 1100, radius: 30 }], scene.fork('streams'));
    drawRoads(ctx, roads, {}, scene.fork('gravel'));
    drawCrossings(ctx, crossings(roads, streams), scene.fork('crossings'));
    drawLair(ctx, lairOf(zone, landscape), scene.fork('lair'));
    drawPlazas(ctx, zone, roads, scene.fork('plazas'));
    return JSON.stringify(calls);
  };
  for (const zone of Object.values(ZONES)) {
    assert.equal(paint(zone, 42), paint(zone, 42), zone.id);
    assert.notEqual(paint(zone, 42), paint(zone, 43), zone.id);
  }
});

test('eventi: disegno e segnalini di sola lettura; con effetti ridotti restano fermi', () => {
  for (const { landmarks, } of Object.values(LANDSCAPES)) {
    for (const spot of landmarks.filter((l) => l.event)) {
      for (const state of ['offer', 'active']) {
        const ev = Object.freeze({ type: spot.event, spot, state, progress: 1, goal: 3, time: 20 });
        const game = Object.freeze({ zoneEvent: ev });
        const draw = (now, reduced) => {
          const { ctx, calls } = recorder();
          drawZoneEvent(ctx, game, now, reduced);
          drawEventLabel(ctx, game);
          return JSON.stringify(calls);
        };
        assert.ok(draw(1, false).includes(ZONE_EVENTS[spot.event].name));
        assert.equal(draw(1, true), draw(2.3, true), spot.id);
      }
    }
  }
  const { ctx, calls } = recorder();
  drawZoneEvent(ctx, { zoneEvent: null }, 0);
  drawEventLabel(ctx, { zoneEvent: null });
  assert.equal(calls.length, 0);
  drawEventMark(ctx, { type: 'pietra', state: 'offer', spot: { x: 10, y: 10 } }, 0.1, 5, 1);
  drawBountyMark(ctx, 5, 5, 4);
  assert.ok(calls.length > 0);
});

test('nome dei landmark su fondo traslucido, solo da vicino', () => {
  const [first] = LANDSCAPES.deserto.landmarks;
  const labels = (dx) => {
    const { ctx, calls } = recorder();
    drawLandmarks(ctx, { currentZone: 'deserto', hero: { x: first.x + dx, y: first.y } }, (p) => p === first);
    return calls.filter(([key]) => ['fillText', 'roundRect'].includes(key)).map(([key]) => key);
  };
  assert.deepEqual(labels(50), ['roundRect', 'fillText']);
  assert.deepEqual(labels(900), []);
});
