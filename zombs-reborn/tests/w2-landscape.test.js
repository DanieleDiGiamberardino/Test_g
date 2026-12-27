// Ciclo 2: dati del paesaggio e geometria delle strade. La generazione degli ostacoli non cambia
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZONES, ENEMY_TYPES, WORLD_SIZE } from '../src/data/config.js';
import { LANDSCAPES } from '../src/data/landscape.js';
import { generateWorld } from '../src/game/WorldSystem.js';
import { curveLine, ribbonEdges, ROAD_DRIFT } from '../src/game/render/world/roadShape.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const SEEDS = Array.from({ length: 25 }, (_, i) => (i + 1) * 7717).concat([987654, 4242, 1]);

function worldOf(zoneId, worldSeed) {
  const game = { worldSeed, currentZone: zoneId, nodeGrid: { rebuild() {} } };
  generateWorld(game);
  return game.nodes;
}

function hash(text) {
  let h = 5381;
  for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h;
}

// Fotografia presa prima del Ciclo 2
const NODES = {
  lightshire: [2202168752, 591819871, 2007250284, 3638024632, 1209113032],
  valscura: [4156910050, 1811047753, 2732484678, 2898044121, 749706665],
  deserto: [3689616158, 4244495690, 3136160094, 1319356841, 734928969],
  tundra: [4026612956, 4134382317, 3930501578, 416050797, 2367604946],
  ossidiana: [2497619782, 2887394589, 3560955600, 3959853003, 1610917768],
};

function distToLine(x, y, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

const lines = (zone) => [...zone.roads, ...(zone.gateTrails || [])];

test('paesaggio: ostacoli identici a prima del ciclo', () => {
  for (const [id, expected] of Object.entries(NODES)) {
    assert.deepEqual([1, 42, 4242, 31337, 987654].map((s) => hash(JSON.stringify(worldOf(id, s)))), expected, id);
  }
});

test('paesaggio: quattro landmark per regione, con id unici, due con evento', () => {
  assert.deepEqual(Object.keys(LANDSCAPES), Object.keys(ZONES));
  const all = Object.values(LANDSCAPES).flatMap((l) => l.landmarks);
  assert.equal(new Set(all.map((l) => l.id)).size, all.length);
  assert.equal(new Set(all.map((l) => l.kind)).size, all.length);
  for (const [id, l] of Object.entries(LANDSCAPES)) {
    assert.equal(l.landmarks.length, 4, id);
    assert.equal(l.landmarks.filter((m) => m.event).length, 2, id);
  }
});

test('paesaggio: i landmark sono liberi su ogni seme, fuori da area sicura e passaggi', () => {
  for (const [id, { landmarks }] of Object.entries(LANDSCAPES)) {
    const zone = ZONES[id];
    const worlds = SEEDS.map((s) => worldOf(id, s));
    for (const m of landmarks) {
      // Gli Eventi hanno bisogno di spazio attorno al centro
      const need = m.event ? 60 : 100;
      for (const nodes of worlds) {
        const hit = nodes.find((n) => D(n, m) - n.radius * 0.75 < need);
        assert.equal(hit, undefined, `${m.id} coperto`);
      }
      assert.ok(D(m, zone.village) > zone.village.radius + 120, `${m.id}: area sicura`);
      for (const p of [...zone.entrances, ...zone.waypoints, ...zone.exits]) assert.ok(D(m, p) > 150, `${m.id}: ${p.id}`);
      for (const s of zone.spawns) if (ENEMY_TYPES[s.type].dragon) assert.ok(D(m, s) > 520, `${m.id}: Drago`);
      if (m.event) assert.ok(zone.roads.some((r) => distToLine(m.x, m.y, r) < 2), `${m.id}: fuori strada`);
    }
  }
});

test('paesaggio: tane solo per i Draghi, corsi d’acqua lontani da luoghi da raggiungere', () => {
  for (const [id, { lair, streams, landmarks }] of Object.entries(LANDSCAPES)) {
    const zone = ZONES[id];
    const dragon = zone.spawns.find((s) => ENEMY_TYPES[s.type].dragon);
    assert.equal(lair?.spawn, dragon?.id, id);
    for (const s of streams) {
      const curve = curveLine(s.line, 7);
      const places = [zone.village, ...zone.entrances, ...zone.waypoints, ...zone.exits, ...landmarks, ...(dragon ? [dragon] : [])];
      for (const p of places) {
        const reach = p === zone.village ? zone.village.radius : p === dragon ? dragon.radius : 40;
        assert.ok(distToLine(p.x, p.y, curve) > reach + s.width / 2, `${id}: ${s.kind} su ${p.id || 'area sicura'}`);
      }
    }
  }
});

test('strade: curve deterministiche entro lo scostamento ammesso, capi invariati', () => {
  for (const zone of Object.values(ZONES)) {
    lines(zone).forEach((line, i) => {
      for (const seed of [1, 4242, 987654]) {
        const curve = curveLine(line, seed + i);
        assert.deepEqual(curve, curveLine(line, seed + i));
        for (const [x, y] of curve) assert.ok(distToLine(x, y, line) <= ROAD_DRIFT, `${zone.id} ${x},${y}`);
        assert.ok(Math.hypot(curve[0][0] - line[0][0], curve[0][1] - line[0][1]) < 0.01);
        assert.ok(Math.hypot(curve.at(-1)[0] - line.at(-1)[0], curve.at(-1)[1] - line.at(-1)[1]) < 0.01);
        assert.ok(curve.every(([x, y]) => x >= -ROAD_DRIFT && y >= -ROAD_DRIFT && x <= WORLD_SIZE + ROAD_DRIFT && y <= WORLD_SIZE + ROAD_DRIFT));
      }
    });
  }
});

test('strade: il bordo non arriva mai sotto un ostacolo', () => {
  for (const [id, zone] of Object.entries(ZONES)) {
    for (const seed of SEEDS.slice(0, 8)) {
      const nodes = worldOf(id, seed);
      zone.roads.forEach((line, i) => {
        const { left, right } = ribbonEdges(curveLine(line, seed + i), 42, seed + i);
        for (const [x, y] of [...left, ...right]) {
          assert.ok(!nodes.some((n) => Math.hypot(x - n.x, y - n.y) < n.radius - 2), `${id} seme ${seed}: ${x},${y}`);
        }
      });
    }
  }
});

test('tane: il bordo disegnato è il raggio oltre il quale il Drago torna alla tana', async () => {
  const { lairOf } = await import('../src/game/render/world/lairs.js');
  const { LEASH } = await import('../src/game/MobAI.js');
  const lairs = Object.entries(LANDSCAPES).map(([id, l]) => lairOf(ZONES[id], l)).filter(Boolean);
  assert.equal(lairs.length, 3);
  for (const l of lairs) assert.equal(l.reach, LEASH);
});
