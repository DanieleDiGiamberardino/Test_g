// S3A.2: piante multi-sala — geometria, pilastri, barriera del Boss, percorsi, AFK e predizione co-op
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config } from './helpers3b.js';
import { referenceGame, DT } from './helpers-tappa3.js';

const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { resolveCollisions, isInVillage } = await import('../src/game/WorldSystem.js');
const { isHeroSafe } = await import('../src/game/MobAI.js');
const { layoutFor, walkable, routeStep, roomCircle, inShape, lineOfSight, pillarNodes, allPillars, PILLAR_BLOCK } = await import('../src/game/DungeonLayout.js');
const { updateRooms } = await import('../src/game/DungeonRooms.js');
const { updateShots } = await import('../src/game/TelegraphSystem.js');
const { stepKeys } = await import('../src/game/HeroMovement.js');
const { Prediction } = await import('../src/net/Prediction.js');
const { SpatialGrid } = await import('../src/core/SpatialGrid.js');
const { DUNGEON_LAYOUTS, CORRIDOR_WIDTH } = await import('../src/data/dungeonLayouts.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const { EXPEDITIONS, EXPEDITION_BY_ID: EXP } = config;
// Una spedizione per pianta
const ONE_EACH = Object.values(DUNGEON_LAYOUTS).map((l) => EXPEDITIONS.find((e) => e.layout === l.id).id);

function inDungeon(id, ratio = 2) {
  const game = referenceGame(EXP[id], ratio, 3);
  assert.ok(enterDungeon(game, id));
  return game;
}

test('ogni pianta: sale collegate, passaggi da 160–180 px, pilastri e punti d’interesse calpestabili', () => {
  assert.ok(CORRIDOR_WIDTH >= 160 && CORRIDOR_WIDTH <= 180);
  for (const l of Object.values(DUNGEON_LAYOUTS)) {
    const linked = new Set(['entry']);
    for (let pass = 0; pass < l.rooms.length; pass++) {
      for (const c of l.corridors) if (linked.has(c.a) || linked.has(c.b)) { linked.add(c.a); linked.add(c.b); }
    }
    assert.equal(linked.size, l.rooms.length, `${l.id}: tutte le sale raggiungibili`);
    assert.ok(walkable(l, false, l.entry.x, l.entry.y, 16), `${l.id}: ingresso`);
    for (const c of l.corridors) assert.equal(Math.min(c.shape.w, c.shape.h), CORRIDOR_WIDTH, `${l.id}: ${c.a}-${c.b}`);
    for (const [name, spot] of Object.entries(l.spots)) assert.ok(walkable(l, false, spot.x, spot.y, 16), `${l.id}: ${name}`);
    for (const p of allPillars(l)) assert.ok(l.rooms.some((r) => inShape(r.shape, p.x, p.y, PILLAR_BLOCK)), `${l.id}: pilastro`);
  }
  for (const e of EXPEDITIONS) assert.ok(layoutFor(e.id), e.id);
});

test('in spedizione non esistono villaggio né area sicura, anche dove le coordinate coincidono', () => {
  const game = inDungeon('crypt');
  const zoneVillage = { x: 1440, y: 2320 };
  Object.assign(game.hero, zoneVillage);
  assert.equal(isInVillage(game, zoneVillage.x, zoneVillage.y), false);
  assert.equal(isHeroSafe(game), false);
});

test('muri, pilastri e barriera fermano l’eroe; il pilastro ferma i dardi', () => {
  const game = inDungeon('crypt');
  const { layout } = game.dungeon;
  const pillar = allPillars(layout)[0];
  const hero = game.hero;
  Object.assign(hero, { x: pillar.x + 5, y: pillar.y });
  resolveCollisions(game, hero);
  assert.ok(Math.hypot(hero.x - pillar.x, hero.y - pillar.y) >= PILLAR_BLOCK + hero.radius - 0.5);
  Object.assign(hero, { x: 100, y: 100 });
  resolveCollisions(game, hero);
  assert.ok(walkable(layout, false, hero.x, hero.y, hero.radius - 0.5));
  const barrier = layout.corridors.find((c) => c.barrier).barrier;
  Object.assign(hero, { x: 1440, y: barrier - 60 });
  resolveCollisions(game, hero);
  assert.ok(hero.y >= barrier, 'oltre la barriera chiusa non si va');

  const from = { x: pillar.x - 90, y: pillar.y };
  assert.equal(lineOfSight(layout, false, from, { x: pillar.x + 90, y: pillar.y }), false);
  Object.assign(hero, { x: pillar.x + 80, y: pillar.y });
  const hp = hero.hp;
  game.dungeon.shots.push({ x: from.x, y: from.y, vx: 600, vy: 0, life: 1, radius: 8, damage: 50, label: 'Dardo' });
  for (let i = 0; i < 30; i++) updateShots(game, DT);
  assert.equal(game.dungeon.shots.length, 0);
  assert.equal(hero.hp, hp);
});

test('la barriera si apre solo a percorso critico ripulito; il Boss nasce nella sua sala', () => {
  for (const id of ONE_EACH) {
    resetWorld();
    const game = inDungeon(id);
    const d = game.dungeon;
    const critical = d.layout.rooms.filter((r) => r.critical);
    for (const room of critical) {
      assert.equal(d.open, false, id);
      const at = roomCircle(room.shape);
      Object.assign(game.hero, { x: at.x, y: at.y });
      for (let i = 0; i < 20 && !d.rooms[room.id].cleared; i++) {
        updateRooms(game);
        for (const m of game.mobs) if (m.room === room.id) m.dead = true;
      }
      assert.ok(d.rooms[room.id].cleared, `${id}: ${room.id}`);
    }
    updateRooms(game);
    assert.ok(d.open && d.boss, id);
    const boss = game.mobs.find((m) => m.room === 'boss' && !m.dead);
    assert.ok(boss && inShape(d.layout.rooms.find((r) => r.boss).shape, boss.x, boss.y), id);
  }
});

test('da ogni ingresso si cammina fino a ogni sala senza incastrarsi', () => {
  for (const id of ONE_EACH) {
    resetWorld();
    const game = inDungeon(id);
    const d = game.dungeon;
    d.open = true;
    for (const room of d.layout.rooms) {
      const at = roomCircle(room.shape);
      // Il centro può essere un pilastro: si punta poco sotto
      const goal = { x: at.x, y: at.y + (walkable(d.layout, true, at.x, at.y + 30, 16) ? 30 : 0) };
      const hero = game.hero;
      Object.assign(hero, d.layout.entry);
      let arrived = false;
      for (let i = 0; i < 60 * 20 && !arrived; i++) {
        const next = routeStep(d.layout, true, hero, goal, hero.radius);
        const len = Math.hypot(next.x - hero.x, next.y - hero.y) || 1;
        hero.x += ((next.x - hero.x) / len) * Math.min(len, 220 * DT);
        hero.y += ((next.y - hero.y) / len) * Math.min(len, 220 * DT);
        resolveCollisions(game, hero);
        arrived = Math.hypot(hero.x - goal.x, hero.y - goal.y) < 50;
      }
      assert.ok(arrived, `${id}: ${room.id} (fermo a ${Math.round(hero.x)},${Math.round(hero.y)})`);
    }
  }
});

test('l’AFK completa una spedizione a più sale; eroe e nemici restano sempre sul pavimento', () => {
  for (const id of ONE_EACH) {
    resetWorld();
    const game = inDungeon(id);
    const { layout } = game.dungeon;
    toggleAuto(game, true);
    for (let i = 0; game.dungeon && i < (EXP[id].duration + 5) * 60; i++) {
      game.update(DT);
      if (!game.dungeon || i % 30) continue;
      for (const ent of [game.hero, ...game.mobs.filter((m) => !m.dead)]) {
        assert.ok(walkable(layout, true, ent.x, ent.y), `${id}: fuori pianta a ${Math.round(ent.x)},${Math.round(ent.y)}`);
      }
    }
    assert.ok(game.dungeonClears[id], `${id}: completata`);
  }
});

test('predizione e simulazione coincidono contro muro, pilastro e barriera chiusa', () => {
  const game = inDungeon('crypt');
  const { layout } = game.dungeon;
  // Il client ricostruisce pilastri e pianta come `CoopView`
  const nodeGrid = new SpatialGrid(game.nodeGrid.worldSize, game.nodeGrid.cellSize);
  nodeGrid.rebuild(pillarNodes(layout));
  const prediction = new Prediction({ hero: game.hero, dungeon: { layout, open: false }, nodeGrid }, 'warrior');
  const pillar = allPillars(layout)[0];
  const barrier = layout.corridors.find((c) => c.barrier).barrier;
  const cases = [
    { name: 'muro', at: { x: 1440, y: 2030 }, dir: [-1, 0] },
    { name: 'pilastro', at: { x: pillar.x - 120, y: pillar.y - 4 }, dir: [1, 0] },
    { name: 'barriera', at: { x: 1440, y: barrier + 90 }, dir: [0, -1] },
  ];
  for (const { name, at, dir } of cases) {
    Object.assign(game.hero, at, { mount: null });
    Object.assign(prediction.hero, at, { angle: game.hero.angle });
    prediction.hero.stats.speed = game.hero.stats.speed;
    for (let i = 0; i < 90; i++) {
      stepKeys(game, game.hero, dir[0], dir[1], DT);
      prediction.tick(dir[0], dir[1]);
    }
    assert.ok(Math.hypot(game.hero.x - prediction.hero.x, game.hero.y - prediction.hero.y) < 0.5, name);
    assert.ok(walkable(layout, false, prediction.hero.x, prediction.hero.y, prediction.hero.radius - 0.5), name);
  }
});
