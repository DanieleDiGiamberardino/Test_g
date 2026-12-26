// S2.2: Destrieri di Aldemara (proprietà, velocità, sella, aggro, sprite)
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resetWorld, restoreRandom, newGame, damageHero, castSkill, enterDungeon, refill, dummy } from './helpers3b.js';

const M = await import('../src/game/MountSystem.js');
const { MOUNTS } = await import('../src/data/mounts.js');
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { drawMounted } = await import('../src/game/render/MountRenderer.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { orderAt } = await import('../src/game/InteractionSystem.js');
const { updateMob } = await import('../src/game/MobAI.js');
const { updateBasicAttack } = await import('../src/game/BasicAttack.js');
const { updateManualAutoCast } = await import('../src/game/ManualAutoCast.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { emptyAccount } = await import('../src/game/AccountStore.js');
afterEach(restoreRandom);

function rider(level = 10) {
  resetWorld();
  const game = newGame(level);
  assert.ok(M.toggleMount(game));
  return game;
}
const foe = (game, dx) => {
  const mob = game.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
  game.mobs = [mob];
  Object.assign(mob, { x: game.hero.x + dx, y: game.hero.y, homeX: game.hero.x + dx, homeY: game.hero.y, state: 'idle', dead: false });
  game.mobGrid.rebuild(game.mobs);
  return mob;
};

test('quattro sblocchi: livello, Drago o difficoltà', () => {
  const account = emptyAccount();
  assert.deepEqual(M.ownedMounts({ level: 3, account }), []);
  assert.deepEqual(M.ownedMounts({ level: 4, account }), ['lightshire']);
  assert.deepEqual(M.ownedMounts({ level: 1, bestiary: { dune_dragon: 1, frost_dragon: 1, obsidian_dragon: 1 }, account }), ['dune', 'frost', 'obsidian']);
  account.unlocked = ['heroic', 'nightmare', 'torment'];
  assert.deepEqual(M.ownedMounts({ level: 1, account }), ['dune', 'frost', 'obsidian']);
});

test('Lightshire si compra per 500 Oro al Lv. 1 e vale per ogni eroe', () => {
  resetWorld();
  const game = newGame(1);
  assert.equal(M.toggleMount(game), false);
  game.gold = 499;
  assert.equal(M.buyMount(game, 'lightshire'), false);
  game.gold = 700;
  assert.ok(M.buyMount(game, 'lightshire'));
  assert.equal(game.gold, 200);
  assert.ok(game.createHero(2, { classId: 'archer' }));
  assert.deepEqual(M.heroMounts(game), ['lightshire']);
});

test('velocità moltiplicativa: ×1,55 fuori strada, ×1,65 sulle strade, stivali compresi', () => {
  const game = rider();
  game.hero.stats.speed = 300;
  Object.assign(game.hero, { x: 700, y: 900 });
  assert.ok(Math.abs(M.moveSpeed(game) - 465) < 1e-9);
  Object.assign(game.hero, { x: 1440, y: 900 });
  assert.ok(Math.abs(M.moveSpeed(game) - 495) < 1e-9);
  M.dismount(game);
  assert.equal(M.moveSpeed(game), 300);
});

test('al galoppo l’aggro dei nemici comuni si dimezza, quella dei Boss no', () => {
  const game = rider();
  const mob = foe(game, 0);
  const aggro = () => {
    Object.assign(mob, { x: game.hero.x + mob.def.aggro * 0.75, state: 'idle' });
    updateMob(game, mob, 1 / 60, false);
    return mob.state;
  };
  assert.equal(aggro(), 'idle');
  mob.def = { ...mob.def, isBoss: true };
  assert.equal(aggro(), 'chase');
  mob.def = { ...mob.def, isBoss: false };
  M.dismount(game);
  assert.equal(aggro(), 'chase');
});

test('si risale subito; dopo un colpo diretto servono 2,5 s, i danni nel tempo non disarcionano', () => {
  const game = rider();
  for (let i = 0; i < 4; i++) assert.ok(M.toggleMount(game));
  assert.ok(game.hero.mount);
  damageHero(game, 5, null, { dodgeable: false });
  assert.ok(game.hero.mount, 'pozza');
  damageHero(game, 5, null, { heavy: true });
  assert.equal(game.hero.mount, null);
  assert.equal(M.toggleMount(game), false);
  for (let i = 0; i < 160; i++) { game.mobs = []; game.update(1 / 60); }
  assert.ok(M.toggleMount(game));
});

test('skill, schivata e attacco ordinato smontano e partono comunque', () => {
  const game = rider(20);
  foe(game, 45);
  assert.ok(castSkill(game, 'cleave', { manual: true }));
  assert.equal(game.hero.mount, null);
  game.hero.mountLock = 0;
  assert.ok(M.toggleMount(game));
  assert.ok(startDodge(game, { dx: 1, dy: 0 }));
  assert.equal(game.hero.mount, null);
  game.hero.dodge = null;
  assert.ok(M.toggleMount(game));
  const mob = foe(game, 45);
  assert.ok(orderAt(game, mob.x, mob.y));
  assert.equal(game.hero.mount, null);
});

test('in sella niente attacco automatico né Auto-Cast', () => {
  const game = rider(20);
  foe(game, 45);
  game.skillAutoCast = game.skillAutoCast.map(() => true);
  refill(game);
  updateBasicAttack(game, false);
  updateManualAutoCast(game, 1 / 60);
  assert.ok(game.hero.mount);
  assert.equal(game.hero.swingTimer, 0);
  assert.ok(Object.values(game.skillCd).every((v) => v === 0));
});

test('il varco si attraversa in sella; Dungeon e morte fanno scendere', () => {
  const game = rider(30);
  assert.ok(travelTo(game, 'deserto'));
  assert.ok(game.hero.mount);
  assert.ok(enterDungeon(game, 'crypt'));
  assert.equal(game.hero.mount, null);
  assert.equal(M.toggleMount(game), false);
});

test('sprite: 4 destrieri completi, disegno senza casualità, eroe sopra la sella', () => {
  for (const { id } of MOUNTS) {
    for (const part of ['body', 'head', 'leg', 'legfar']) {
      const key = `mount/${id}/${part}`;
      assert.ok(MANIFEST[key], key);
      assert.match(buildSvg(key), /^<svg[^>]+width="\d+"/);
    }
  }
  for (const file of ['MountRenderer.js', 'art/mounts.js']) {
    const source = fs.readFileSync(new URL(`../src/game/render/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /Math\.random|shadowBlur/);
  }
  const calls = [];
  const ctx = new Proxy({}, { get: (t, k) => t[k] || ((...a) => calls.push([k, ...a])), set: (t, k, v) => { t[k] = v; return true; } });
  drawMounted(ctx, { x: 0, y: 0, angle: 0, walkPhase: 0, mount: 'dune' }, 1, 13, () => calls.push(['rider']));
  const at = calls.findIndex(([k]) => k === 'rider');
  const shapes = (list, name) => list.filter(([k]) => k === name).length;
  // Prima: ombra e corpo (ellissi), zampe lontane; dopo: testa e zampe vicine
  assert.equal(shapes(calls.slice(0, at), 'ellipse'), 2);
  assert.equal(shapes(calls.slice(0, at), 'rect'), 2);
  assert.equal(shapes(calls.slice(at), 'rect'), 2);
  assert.ok(shapes(calls.slice(at), 'closePath') >= 1);
});

test('dopo un proprio attacco si aspetta prima di risalire', () => {
  resetWorld();
  const game = newGame(30);
  dummy(game, 45);
  game.update(1 / 60);
  assert.ok(game.hero.mountLock > 2.4, 'attacco base');
  assert.equal(M.toggleMount(game), false);
  game.hero.mountLock = 0;
  game.hero.mana = 999;
  assert.ok(castSkill(game, game.equippedSkills.find((id) => id), { manual: true }));
  assert.equal(M.toggleMount(game), false, 'skill');
});
