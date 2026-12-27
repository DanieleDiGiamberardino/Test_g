// Audit & Polish, blocco F: ritaglio dei preavvisi, targhette, reset al cambio eroe e slot in Duo / Trio
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers3b.js';

const { pickSlot } = await import('../src/ui/coop/pickSlot.js');
const { resetHeroUi } = await import('../src/ui/resetHeroUi.js');
const { buildUi } = await import('../src/ui/buildState.js');
const { clipDungeon, withDungeonClip } = await import('../src/game/render/DungeonRenderer.js');
const { labelSpot, drawInteractables, drawInteractableLabels } = await import('../src/game/render/DungeonProps.js');
const { openShapes, inShape } = await import('../src/game/DungeonLayout.js');
const { DUNGEON_LAYOUTS } = await import('../src/data/dungeonLayouts.js');

function fakeCtx() {
  const log = [];
  return new Proxy({ log }, {
    get: (t, key) => (key in t ? t[key] : (...args) => { log.push([key, ...args]); return { width: String(args[0] ?? '').length * 7 }; }),
  });
}

const slot = (n, extra = {}) => ({ slot: n, empty: false, corrupted: false, ...extra });

test('slot in Duo / Trio: scelto, poi attivo, poi primo; mai uno cancellato o rotto', () => {
  const slots = [slot(1), slot(2), slot(3, { empty: true }), slot(4, { corrupted: true })];
  assert.equal(pickSlot(slots, 2, 1), 2);
  assert.equal(pickSlot(slots, 3, 2), 2);
  assert.equal(pickSlot(slots, 4, 9), 1);
  assert.equal(pickSlot(slots, null, null), 1);
  assert.equal(pickSlot([slot(1, { empty: true })], 1, 1), null);
});

test('cambiando eroe schede, selezioni e finestre ripartono da zero', () => {
  const game = { campTab: 'forge', forgeTab: 'enhance', mapTab: 'travel', dungeonPick: 'crypt', settingsOpen: true };
  Object.assign(buildUi, { confirm: 'x', combo: 1, skillSlot: 4, talentBranch: 'pyro', wardrobe: true, wardrobeSlot: 'helm' });
  resetHeroUi(game);
  assert.deepEqual(game, { campTab: null, forgeTab: null, mapTab: null, dungeonPick: null, settingsOpen: false });
  assert.deepEqual(buildUi, { confirm: null, combo: 0, skillSlot: 0, talentBranch: null, wardrobe: false, wardrobeSlot: 'weapon' });
});

test('ritaglio: tutte le forme aperte nello stesso verso, con `nonzero`', () => {
  for (const layout of Object.values(DUNGEON_LAYOUTS)) {
    for (const open of [false, true]) {
      const ctx = fakeCtx();
      clipDungeon(ctx, { layout, open });
      const shapes = openShapes(layout, open);
      const rects = ctx.log.filter(([k]) => k === 'rect');
      const arcs = ctx.log.filter(([k]) => k === 'arc');
      assert.equal(rects.length + arcs.length, shapes.length, layout.id);
      // Larghezze positive e archi non antiorari: un solo verso
      assert.ok(rects.every(([, , , w, h]) => w > 0 && h > 0), layout.id);
      assert.ok(arcs.every((a) => a.at(-1) === false), layout.id);
      ctx.log.forEach(([k], i) => k === 'arc' && assert.equal(ctx.log[i - 1][0], 'moveTo', layout.id));
      assert.deepEqual(ctx.log.at(-1), ['clip', 'nonzero']);
    }
  }
});

test('il ritaglio vale solo in Spedizione ed è richiuso subito', () => {
  const ctx = fakeCtx();
  let drawn = 0;
  withDungeonClip(ctx, null, () => { drawn += 1; });
  assert.deepEqual(ctx.log, []);
  withDungeonClip(ctx, { layout: DUNGEON_LAYOUTS.citadel, open: true }, () => { drawn += 1; });
  assert.equal(drawn, 2);
  assert.equal(ctx.log[0][0], 'save');
  assert.equal(ctx.log.at(-1)[0], 'restore');
});

test('targhette di Bauli e Santuari dentro la sala in tutte le piante', () => {
  const width = 210;
  for (const layout of Object.values(DUNGEON_LAYOUTS)) {
    for (const [name, spot] of Object.entries(layout.spots || {})) {
      const room = layout.rooms.find((r) => inShape(r.shape, spot.x, spot.y, 0))?.shape;
      if (!room) continue;
      for (const below of [false, true]) {
        const at = labelSpot(layout, spot.x, spot.y, width, { up: 60, down: 46, below });
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          assert.ok(inShape(room, at.x + (dx * width) / 2, at.y + dy * 9, 0), `${layout.id} ${name} ${below}`);
        }
      }
    }
  }
});

test('citadel: la targhetta si sposta dal muro; senza spazio sopra va sotto', () => {
  const { citadel } = DUNGEON_LAYOUTS;
  const { chest, shrine } = citadel.spots;
  assert.ok(labelSpot(citadel, chest.x, chest.y, 230, { up: 42, down: 38 }).x > chest.x);
  assert.ok(labelSpot(citadel, shrine.x, shrine.y, 220, { up: 60, down: 46 }).x < shrine.x);
  const layout = { rooms: [{ shape: { x: 0, y: 0, w: 400, h: 300 } }] };
  assert.equal(labelSpot(layout, 200, 20, 100, { up: 42, down: 38 }).y, 58);
});

test('gli oggetti non scrivono più testo: le targhette si disegnano a parte', () => {
  const d = {
    layout: DUNGEON_LAYOUTS.citadel,
    chests: [{ kind: 'ordinary', x: 1090, y: 1200, open: false, locked: false }],
    shrine: { id: 'fury', x: 1760, y: 2290, used: false },
  };
  const objects = fakeCtx();
  drawInteractables(objects, d, 1);
  assert.ok(!objects.log.some(([k]) => k === 'fillText'));
  const labels = fakeCtx();
  drawInteractableLabels(labels, d);
  assert.deepEqual(labels.log.filter(([k]) => k === 'fillText').map((c) => c[1]), ['Baule [E]', 'Santuario della Furia [E]']);
});
