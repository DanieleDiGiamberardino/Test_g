// Dieci Spedizioni al buio: profili completi, leggibilità misurata, pericoli sempre con foro e bordo
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom } from './helpers3b.js';

const { EXPEDITIONS, EXPEDITION_BY_ID } = await import('../src/data/config.js');
const { DUNGEON_LAYOUTS } = await import('../src/data/dungeonLayouts.js');
const { DUNGEON_LOOKS } = await import('../src/data/sceneLooks.js');
const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { sceneLook } = await import('../src/game/render/scene/index.js');
const { drawDarkDungeon } = await import('../src/game/render/scene/darkDungeon.js');
const { darkFloor } = await import('../src/game/render/scene/dungeonFloor.js');
const { emissiveGlows } = await import('../src/game/render/scene/dungeonLights.js');
const { drawHazardOutlines, hazardList } = await import('../src/game/render/scene/hazards.js');
const { torchesFor } = await import('../src/game/render/scene/torches.js');

afterEach(() => { restoreRandom(); delete globalThis.document; });

const all = () => true;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luma = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
// Il pavimento lontano da ogni luce, come lo stende il `multiply`
const unlit = ({ floor, dark }) => { const ambient = rgb(dark.ambient); return rgb(floor.floor).map((v, i) => (v * ambient[i]) / 255); };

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
const withCanvas = () => { globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => recorder().ctx }) }; };

function inside(id) {
  resetWorld();
  const game = newGame(30);
  game.hero.level = 80;
  assert.notEqual(enterDungeon(game, id), false, id);
  return game;
}

test('dieci profili completi, uno per spedizione, con colori validi', () => {
  assert.deepEqual(Object.keys(DUNGEON_LOOKS).sort(), EXPEDITIONS.map((e) => e.id).sort());
  for (const [id, { floor, light, dark }] of Object.entries(DUNGEON_LOOKS)) {
    const hexes = [floor.floor, floor.border, floor.joint, ...floor.stones, ...floor.wall, dark.ambient, dark.hero.color, dark.ally.color, dark.torch.color, ...(dark.torch.flame || []), ...(dark.torch.halo || [])];
    for (const hex of hexes) assert.match(hex, /^#[\da-f]{6}$/i, id);
    assert.equal(floor.wall.length, 3, id);
    assert.equal(light.tint.length, 3, id);
    assert.equal(dark.edge.length, 4, id);
  }
});

test('leggibilità: fuori dalle torce nessuna spedizione è più buia della Cripta approvata', () => {
  const least = luma(unlit(DUNGEON_LOOKS.crypt));
  for (const [id, look] of Object.entries(DUNGEON_LOOKS)) {
    assert.ok(luma(unlit(look)) >= least * 0.97, `${id}: ${luma(unlit(look)).toFixed(1)} < ${least.toFixed(1)}`);
    // Muri distinti dal pavimento, sia il giunto scuro sia il filo in luce
    assert.ok(luma(rgb(look.floor.floor)) - luma(rgb(look.floor.wall[0])) > 60, `${id}: muro`);
    assert.ok(dist(rgb(look.floor.floor), rgb(look.floor.wall[2])) > 45, `${id}: filo del muro`);
  }
});

test('i bordi di preavvisi, pozze ed esplosioni staccano dalla pietra di ogni spedizione', () => {
  const edges = { preavviso: '#ef4444', pozza: '#a3e635', esplosione: '#fb923c' };
  for (const [id, { floor }] of Object.entries(DUNGEON_LOOKS)) {
    for (const [name, color] of Object.entries(edges)) for (const stone of floor.stones) assert.ok(dist(rgb(color), rgb(stone)) > 95, `${id}: ${name} su ${stone}, ${dist(rgb(color), rgb(stone)).toFixed(0)}`);
  }
});

test('mai due spedizioni uguali: pietra e buio sono diversi a coppie', () => {
  const list = Object.entries(DUNGEON_LOOKS);
  list.forEach(([a, x], i) => list.slice(i + 1).forEach(([b, y]) => {
    const gap = dist(rgb(x.floor.floor), rgb(y.floor.floor)) + dist(rgb(x.dark.ambient), rgb(y.dark.ambient));
    assert.ok(gap > 28, `${a} e ${b}: ${gap.toFixed(0)}`);
  }));
});

test('ogni spedizione: buio, luci e bordi nell’ordine giusto, anche con effetti ridotti e senza toccare il gioco', () => {
  withCanvas();
  for (const { id } of EXPEDITIONS) {
    for (const reduced of [false, true]) {
      const game = inside(id);
      const { hero } = game;
      game.mobs = game.mobs.slice(0, 1);
      if (game.mobs[0]) game.mobs[0].telegraph = { shape: 'circle', x: 1, y: 2, radius: 40, time: 0.5, windup: 1 };
      else game.blasts = [{ shape: 'circle', x: 1, y: 2, radius: 40, time: 0.5, windup: 1 }];
      game.dungeon.pools = [{ x: hero.x, y: hero.y, radius: 50, time: 1, duration: 2 }];
      game.dungeon.hazards = [{ x: hero.x, y: hero.y, radius: 50, time: 1, delay: 2 }];
      const state = () => JSON.stringify([game.mobs.map((m) => [m.x, m.y, m.hp]), hero, game.dungeon.pools, game.dungeon.hazards]);
      const before = state();
      const roll = Math.random;
      Math.random = () => assert.fail('Math.random nel disegno');
      const { ctx, log } = recorder();
      drawDarkDungeon(ctx, game, sceneLook(game), { now: 3, reduced, visible: all, scene: {}, camX: 800, camY: 1700, w: 1280, h: 720 });
      Math.random = roll;
      assert.equal(state(), before, id);
      const dark = log.findIndex(([k, v]) => k === '=globalCompositeOperation' && v === 'multiply');
      const glow = log.findIndex(([k, v], i) => i > dark && k === '=globalCompositeOperation' && v === 'lighter');
      const last = (color) => log.findLastIndex(([k, v]) => k === '=strokeStyle' && v === color);
      assert.ok(dark > 0 && glow > dark, id);
      for (const color of ['#ef4444', '#a3e635', '#fb923c']) assert.ok(last(color) > glow, `${id}: ${color}`);
    }
  }
});

test('fiamme e aloni seguono il profilo; senza, sono quelli della Cripta', () => {
  withCanvas();
  for (const id of ['crypt', 'den', 'throne', 'ossuary', 'furnace']) {
    const game = inside(id);
    const { halo } = DUNGEON_LOOKS[id].dark.torch;
    const colors = emissiveGlows(game, 1, true, all, halo).map((g) => g.color);
    for (const color of halo || ['#ff8a2a', '#ff7a1f']) assert.ok(colors.includes(color), `${id}: ${color}`);
  }
});

test('Sala Boss: quattro bracieri in tutte e dieci', () => {
  for (const { id, layout } of EXPEDITIONS) assert.equal(torchesFor(DUNGEON_LAYOUTS[layout]).filter((t) => t.part.boss && t.kind === 'brazier').length, 4, id);
});

test('pavimenti in memoria: solo gli ultimi due', () => {
  withCanvas();
  const floorOf = (id) => { const e = EXPEDITION_BY_ID[id]; const look = DUNGEON_LOOKS[id]; return darkFloor(DUNGEON_LAYOUTS[e.layout], { ...e.theme, ...look.floor }, look); };
  const first = floorOf('crypt');
  floorOf('den');
  assert.equal(floorOf('crypt'), first);
  floorOf('forge');
  assert.notEqual(floorOf('crypt'), first);
});

test('pietra rossa: filo scuro sotto i bordi in Bastione e Fornace, nelle altre il bordo di sempre', () => {
  const list = hazardList({ mobs: [{ telegraph: { shape: 'circle', x: 1, y: 2, radius: 40, time: 0.5, windup: 1 } }], dungeon: {} });
  for (const [id, { outline }] of Object.entries(DUNGEON_LOOKS)) {
    const { ctx, log } = recorder();
    drawHazardOutlines(ctx, list, outline);
    const styles = log.filter(([k]) => k === '=strokeStyle').map(([, v]) => v);
    assert.deepEqual(styles, ['bastion', 'furnace'].includes(id) ? [outline, '#ef4444'] : ['#ef4444'], id);
  }
});
