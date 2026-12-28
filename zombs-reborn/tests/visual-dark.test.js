// Cripta al buio: preavvisi sempre leggibili (foro nella lightmap e bordo ripassato), torce, luci, sola lettura
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, resetWorld, restoreRandom } from './helpers3b.js';

const { DUNGEON_LAYOUTS } = await import('../src/data/dungeonLayouts.js');
const { allPillars, inShape } = await import('../src/game/DungeonLayout.js');
const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { sceneLook } = await import('../src/game/render/scene/index.js');
const { hazardList, paintHoles, drawHazardOutlines } = await import('../src/game/render/scene/hazards.js');
const { torchesFor } = await import('../src/game/render/scene/torches.js');
const { collectLights, emissiveGlows, litTorches } = await import('../src/game/render/scene/dungeonLights.js');
const { drawClouds, drawMotes, drawAir, swayOf } = await import('../src/game/render/scene/ambience.js');
const { drawGlows, outdoorGlows } = await import('../src/game/render/scene/glow.js');
const { generateWorld } = await import('../src/game/WorldSystem.js');
const { drawDarkDungeon } = await import('../src/game/render/scene/darkDungeon.js');
const { drawAllies } = await import('../src/game/render/coop/AllyRenderer.js');

afterEach(() => { restoreRandom(); delete globalThis.document; });

const all = () => true;

// Registra le chiamate, anche quelle sui canvas creati strada facendo
function recorder(log = []) {
  const ctx = new Proxy({}, {
    get: (_, key) => (...args) => {
      log.push([key, ...args]);
      if (key === 'measureText') return { width: 80 };
      if (key === 'createImageData') return { data: new Uint8ClampedArray(args[0] * args[1] * 4) };
      return String(key).startsWith('create') ? { addColorStop() {} } : undefined;
    },
    set: (_, key, value) => { log.push([`=${String(key)}`, value]); return true; },
  });
  return { ctx, log };
}

function crypt() {
  resetWorld();
  const game = newGame(30);
  game.hero.level = 60;
  assert.notEqual(enterDungeon(game, 'crypt'), false);
  return game;
}

const env = { now: 3, reduced: false, visible: all, scene: {}, camX: 800, camY: 1700, w: 1280, h: 720 };

// Un esemplare di ogni pericolo del gioco
const MARKS = [
  { shape: 'circle', x: 1, y: 2, radius: 40 }, { shape: 'cone', x: 1, y: 2, radius: 90, angle: 1, arc: 1 },
  { shape: 'line', x: 1, y: 2, ux: 1, uy: 0, length: 200, width: 30 }, { shape: 'donut', x: 1, y: 2, inner: 40, radius: 90 },
  { shape: 'fan', x: 1, y: 2, angle: 0, count: 3, spread: 0.2, length: 200 },
].map((t) => ({ ...t, time: 0.5, windup: 1 }));
const CASTS = [
  { shape: 'circle', x: 1, y: 2, radius: 40 }, { shape: 'cone', x: 1, y: 2, radius: 90, ux: 1, uy: 0, arc: 1 },
  { shape: 'line', x: 1, y: 2, ux: 1, uy: 0, length: 200, width: 30 }, { shape: 'donut', x: 1, y: 2, inner: 40, radius: 90 },
].map((t) => ({ ...t, time: 0.5, windup: 1, color: '#f43f5e' }));
const scene = (over = {}, dungeon = {}) => ({ mobs: [], blasts: [], pools: [], ...over, dungeon: { telegraphs: [], pools: [], hazards: [], ...dungeon } });

test('ogni pericolo ha il foro nel buio e il bordo ripassato, in ogni forma', () => {
  const round = { x: 5, y: 6, radius: 50, time: 1, duration: 2, delay: 2 };
  const tower = { shape: 'circle', x: 9, y: 9, radius: 60 };
  const cases = {
    ...Object.fromEntries(MARKS.map((t) => [`nemico ${t.shape}`, [scene({ mobs: [{ telegraph: t }] }), 1]])),
    ...Object.fromEntries(CASTS.map((t) => [`Boss ${t.shape}`, [scene({}, { telegraphs: [t] }), 1]])),
    esplosione: [scene({ blasts: [MARKS[0]] }), 1],
    torri: [scene({}, { telegraphs: [{ shape: 'circle', soak: true, towers: [tower, tower, tower], color: '#38bdf8' }] }), 3],
    pozza: [scene({}, { pools: [round] }), 1],
    'pozza di mondo': [scene({ pools: [round] }), 1],
    'esplosione di spedizione': [scene({}, { hazards: [round] }), 1],
  };
  for (const [name, [game, count]] of Object.entries(cases)) {
    const list = hazardList(game);
    assert.equal(list.length, count, name);
    const [hole, edge] = [recorder(), recorder()];
    paintHoles(hole.ctx, list);
    drawHazardOutlines(edge.ctx, list);
    assert.ok(hole.log.some(([k]) => k === 'stroke' || k === 'fill'), `${name}: foro`);
    assert.ok(hole.log.filter(([k]) => k === '=fillStyle' || k === '=strokeStyle').every(([, v]) => v === '#ffffff'), `${name}: foro bianco`);
    assert.ok(edge.log.some(([k]) => k === 'stroke'), `${name}: bordo`);
    assert.ok(!JSON.stringify([hole.log, edge.log]).includes('null'), `${name}: coordinate valide`);
  }
  assert.equal(hazardList(scene({ mobs: [{ dead: true, telegraph: MARKS[0] }] }, { telegraphs: [{ shape: 'none' }] })).length, 0);
});

test('ordine: scena, buio, luci, colpi, bordi dei pericoli, barre e targhette', () => {
  const code = fs.readFileSync(new URL('../src/game/render/scene/darkDungeon.js', import.meta.url), 'utf8');
  const body = code.slice(code.indexOf('export function drawDarkDungeon'));
  const steps = ['drawDungeonVeil(ctx', 'drawGroundVfx(ctx', 'drawTelegraphs(ctx', 'drawDungeonTelegraphs(ctx', 'drawTorches(ctx', 'drawMob(ctx', 'drawHero(ctx', "'bodies'", 'drawPillar(ctx',
    'drawDarkness(ctx', 'drawGlows(ctx', 'drawProjectiles(ctx', 'drawHostileShots(ctx', 'drawAirVfx(ctx', 'drawHazardOutlines(ctx', 'drawMobStatus(ctx', 'drawEliteTag(ctx', "'signs'", 'drawDungeonMarks(ctx', 'drawInteractableLabels(ctx'];
  const at = steps.map((s) => body.indexOf(s));
  assert.ok(at.every((v, i) => v > 0 && (i === 0 || v > at[i - 1])), at.join(' '));
});

test('un fotogramma vero: `multiply`, poi `lighter`, poi i bordi; anche con gli effetti ridotti e senza toccare il gioco', () => {
  const log = [];
  globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => recorder([]).ctx }) };
  for (const reduced of [false, true]) {
    const game = crypt();
    const mob = game.mobs[0] || Object.assign(newGame(5).mobs[0]);
    game.mobs = [mob];
    mob.telegraph = { ...MARKS[0], x: mob.x, y: mob.y };
    game.impacts = [{ x: 1440, y: 2000, radius: 100, weight: 3, theme: 'sky', life: 2.95, maxLife: 3 }];
    game.dungeon.pools = [{ x: 1400, y: 2000, radius: 50, time: 1, duration: 2 }];
    const state = () => JSON.stringify([game.mobs.map((m) => [m.x, m.y, m.hp, m.telegraph]), game.hero, game.drops, game.dungeon.pools, game.impacts]);
    const before = state();
    const roll = Math.random;
    Math.random = () => assert.fail('Math.random nel disegno');
    // Il primo giro prepara trame e pavimento
    drawDarkDungeon(recorder(log).ctx, game, sceneLook(game), { ...env, reduced });
    log.length = 0;
    drawDarkDungeon(recorder(log).ctx, game, sceneLook(game), { ...env, reduced });
    const first = JSON.stringify(log);
    log.length = 0;
    drawDarkDungeon(recorder(log).ctx, game, sceneLook(game), { ...env, reduced });
    Math.random = roll;
    assert.equal(JSON.stringify(log), first, 'stesso stato, stesso disegno');
    assert.equal(state(), before);
    const dark = log.findIndex(([k, v]) => k === '=globalCompositeOperation' && v === 'multiply');
    const glow = log.findIndex(([k, v], i) => i > dark && k === '=globalCompositeOperation' && v === 'lighter');
    const edge = log.findLastIndex(([k, v]) => k === '=strokeStyle' && v === '#ef4444');
    const pool = log.findLastIndex(([k, v]) => k === '=strokeStyle' && v === '#a3e635');
    assert.ok(dark > 0 && glow > dark && edge > glow && pool > glow, `${dark} ${glow} ${edge} ${pool}`);
  }
});

test('effetti ridotti: niente si muove, ma luci, buio e aria ferma restano', () => {
  globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => recorder([]).ctx }) };
  const view = (now, reduced) => ({ ...env, now, reduced });
  const drawn = (draw) => { const { ctx, log } = recorder(); draw(ctx); return JSON.stringify(log); };
  for (const zone of ['lightshire', 'deserto']) {
    resetWorld();
    const game = newGame(30);
    game.currentZone = zone;
    generateWorld(game);
    game.hero.level = 30;
    const look = sceneLook(game);
    const trees = game.nodes.filter((n) => n.type === 'tree').slice(0, 8);
    const air = (now, reduced) => drawn((ctx) => {
      drawClouds(ctx, game, look, view(now, reduced));
      drawMotes(ctx, game, look, trees, view(now, reduced));
      drawAir(ctx, look, view(now, reduced));
      drawGlows(ctx, outdoorGlows(game, now, reduced, all));
    }) + game.nodes.map((n) => swayOf(look, n, now, reduced));
    assert.equal(air(1, true), air(7.3, true), `${zone}: fermo`);
    assert.notEqual(air(1, false), air(7.3, false), `${zone}: vivo`);
    assert.ok(outdoorGlows(game, 1, true, all).length > 3, `${zone}: luci accese`);
    // Nuvole, polline e refoli spariscono del tutto
    assert.equal(drawn((ctx) => { drawClouds(ctx, game, look, view(1, true)); drawMotes(ctx, game, look, trees, view(1, true)); }), '[]');
  }
  const game = crypt();
  const { dark } = sceneLook(game);
  const lights = (now, reduced) => JSON.stringify([collectLights(game, dark, now, reduced, all), emissiveGlows(game, now, reduced, all)]);
  assert.equal(lights(1, true), lights(7.3, true));
  assert.notEqual(lights(1, false), lights(7.3, false));
  assert.ok(emissiveGlows(game, 1, true, all).length > 3);
});

test('Sala Boss: quattro bracieri, come nelle altre sale tonde', () => {
  for (const layout of Object.values(DUNGEON_LAYOUTS)) {
    const boss = torchesFor(layout).filter((t) => t.part.boss);
    assert.equal(boss.length, 4, layout.id);
    assert.ok(boss.every((t) => t.kind === 'brazier'));
  }
});

test('torce: dentro la sala o sul suo muro, lontane da pilastri e oggetti, in tutte le piante', () => {
  for (const layout of Object.values(DUNGEON_LAYOUTS)) {
    const torches = torchesFor(layout);
    const parts = [...layout.rooms, ...layout.corridors];
    for (const room of layout.rooms) assert.ok(torches.some((t) => t.part === room), `${layout.id}: ${room.id} senza luce`);
    for (const t of torches) {
      assert.ok(inShape(t.part.shape, t.x, t.y, t.kind === 'brazier' ? 30 : 0), `${layout.id} ${t.x},${t.y}`);
      for (const p of parts) if (p !== t.part) assert.ok(!inShape(p.shape, t.x, t.y, 0), `${layout.id}: torcia in un imbocco`);
      for (const p of allPillars(layout)) assert.ok(Math.hypot(p.x - t.x, p.y - t.y) >= 70);
      for (const s of Object.values(layout.spots)) assert.ok(Math.hypot(s.x - t.x, s.y - t.y) >= 90);
    }
  }
});

test('luci: niente dalle sale ignote, una per compagno, lampi solo a effetti pieni', () => {
  const game = crypt();
  const { dark } = sceneLook(game);
  game.fogOn = true;
  game.dungeonSeen = { id: 'crypt', parts: new Set() };
  assert.equal(litTorches(game).length, 0);
  game.mobs = [];
  game.drops = [];
  game.projectiles = [];
  game.areas = [];
  game.impacts = [];
  const lights = (reduced = false) => collectLights(game, dark, 1, reduced, all);
  assert.equal(lights().length, 1);
  assert.equal(lights()[0].color, dark.hero.color);
  const room = game.dungeon.layout.rooms[1];
  game.dungeonSeen.parts.add(room);
  assert.ok(litTorches(game).length > 0 && litTorches(game).every((t) => t.part === room));
  game.dungeonSeen.parts.clear();

  const ally = (over) => ({ hero: { x: 1300, y: 2000 }, ...over });
  game.allies = new Map([['a', ally()], ['b', ally({ down: { progress: 0 } })], ['c', ally({ connected: false })]]);
  const mates = lights().filter((l) => l.color === dark.ally.color);
  assert.equal(mates.length, 2);
  assert.ok(mates[1].r < mates[0].r);
  game.allies = null;

  game.impacts = Array.from({ length: 9 }, (_, i) => ({ x: i, y: 0, radius: 50, weight: 1 + (i > 0) * 2, life: 2.9, maxLife: 3 }));
  assert.equal(lights().length, 1 + 6);
  assert.equal(lights(true).length, 1);
});

test('compagni: corpi e targhette insieme disegnano quanto la chiamata intera', () => {
  const game = crypt();
  game.allies = new Map([['a', { name: 'Ada', classId: 'mage', connected: true, hero: { ...game.hero, x: 10, y: 10 } }]]);
  const count = (only) => { const { ctx, log } = recorder(); drawAllies(ctx, game, 1, only); return log.filter(([k]) => k === 'fillText').length; };
  assert.equal(count(null), count('bodies') + count('signs'));
  assert.equal(count('bodies'), 0);
});
