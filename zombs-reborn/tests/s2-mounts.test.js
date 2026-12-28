// S2.2: Destrieri di Aldemara (proprietà, velocità, sella, aggro, sprite)
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { store, sound, Game, saveGame, resetWorld, restoreRandom, newGame, damageHero, castSkill, enterDungeon, refill, dummy } from './helpers3b.js';

const M = await import('../src/game/MountSystem.js');
const { MOUNTS } = await import('../src/data/mounts.js');
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { drawMounted } = await import('../src/game/render/MountRenderer.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { orderAt } = await import('../src/game/InteractionSystem.js');
const { updateMob } = await import('../src/game/MobAI.js');
const { updateBasicAttack } = await import('../src/game/BasicAttack.js');
const { updateManualAutoCast } = await import('../src/game/ManualAutoCast.js');
const { travelTo, getZone } = await import('../src/game/ZoneSystem.js');
const { readAccount, updateAccount, CAMP_KEY } = await import('../src/game/AccountStore.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
afterEach(restoreRandom);

const own = (game, ...ids) => { game.camp = updateAccount((a) => { a.mounts.owned = ids; }); };

function rider(level = 10) {
  resetWorld();
  const game = newGame(level);
  own(game, 'lightshire');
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

test('salvataggi di prima: al primo avvio l’account tiene i destrieri che gli eroi montavano, una volta sola', () => {
  const cases = [
    [{ level: 3 }, []], [{ level: 4 }, ['lightshire']], [{ level: 25 }, ['lightshire', 'dune']], [{ level: 13, kill: 'ash_lord' }, ['lightshire', 'dune']],
    [{ level: 18, kill: 'frost_dragon' }, ['lightshire', 'frost']], [{ level: 5, unlocked: ['nightmare', 'torment'] }, ['lightshire', 'frost', 'obsidian']],
    [{ level: 2, owned: ['lightshire'] }, ['lightshire']],
  ];
  for (const [{ level, kill, unlocked = [], owned = [] }, expected] of cases) {
    resetWorld();
    const game = newGame(level);
    if (kill) game.bestiary[kill] = 1;
    saveGame(game);
    // Account scritto prima della Stalla: niente `seeded`
    updateAccount((a) => { delete a.mounts.seeded; a.mounts.owned = owned; a.unlocked = unlocked; });
    new Game({ sound });
    assert.deepEqual(MOUNTS.map((m) => m.id).filter((id) => readAccount().mounts.owned.includes(id)), expected, JSON.stringify({ level, kill, unlocked }));
  }
  // Un account nuovo non regala nulla salendo di livello
  resetWorld();
  const fresh = newGame(1);
  fresh.hero.level = 30;
  saveGame(fresh);
  new Game({ sound });
  assert.deepEqual(readAccount().mounts.owned, []);
});

test('salvataggi di prima: anche importando solo gli eroi, o da un account illeggibile, nulla si perde', () => {
  resetWorld();
  saveGame(newGame(10));
  const file = JSON.parse(exportSave().json);
  delete file.camp;
  store.clear();
  new Game({ sound });
  assert.ok(readAccount().mounts.seeded);
  assert.ok(importSave(JSON.stringify(file)).ok);
  new Game({ sound });
  assert.deepEqual(readAccount().mounts.owned, ['lightshire']);
  store.set(CAMP_KEY, '{rotto');
  new Game({ sound });
  assert.equal(store.get(CAMP_KEY), '{rotto', 'un account illeggibile non si sovrascrive');
});

test('Stalla: requisito dell’eroe, Oro e Sigilli; una volta sola, al Campo, e vale per ogni eroe', () => {
  resetWorld();
  const game = newGame(1);
  assert.equal(M.toggleMount(game), false);
  game.gold = 1e7;
  assert.equal(M.buyMount(game, 'lightshire'), false, 'né Lv. 8 né Re');
  game.bestiary.ratkin_king = 1;
  game.gold = 3999;
  assert.equal(M.buyMount(game, 'lightshire'), false);
  game.gold = 4700;
  assert.equal(M.buyMount(game, 'lightshire'), false, 'lontano dal Campo');
  const { village } = getZone(game);
  Object.assign(game.hero, { x: village.x, y: village.y });
  assert.ok(M.buyMount(game, 'lightshire'));
  assert.equal(game.gold, 700);
  game.gold = 1e7;
  assert.equal(M.buyMount(game, 'lightshire'), false, 'già tuo');
  // Gli altri: livello e Drago insieme, più i Sigilli dell’account
  game.hero.level = 18;
  updateAccount((a) => { a.sigils = 25; });
  game.camp = readAccount();
  assert.equal(M.buyMount(game, 'dune'), false, 'manca il Drago');
  game.bestiary.dune_dragon = 1;
  game.hero.level = 17;
  assert.equal(M.buyMount(game, 'dune'), false, 'manca il livello');
  game.hero.level = 18;
  assert.ok(M.buyMount(game, 'dune'));
  assert.equal(readAccount().sigils, 5);
  assert.equal(game.gold, 1e7 - 40000);
  assert.equal(M.selectedMount(game), 'dune');
  assert.ok(game.createHero(2, { classId: 'archer' }));
  assert.equal(game.hero.level, 1);
  assert.deepEqual(M.heroMounts(game), ['lightshire', 'dune']);
  assert.ok(M.toggleMount(game), 'gli altri eroi montano dal Lv. 1');
});

test('velocità moltiplicativa: ×1,55 fuori strada, ×1,65 sulle strade, stivali compresi', () => {
  const game = rider();
  game.hero.stats.speed = 300;
  Object.assign(game.hero, { x: 700, y: 900 });
  assert.ok(Math.abs(M.moveSpeed(game) - 465) < 1e-9);
  Object.assign(game.hero, { x: 1440, y: 900 });
  assert.ok(Math.abs(M.moveSpeed(game) - 495) < 1e-9);
  for (const { id, road } of MOUNTS) {
    game.hero.mount = id;
    assert.ok(Math.abs(M.moveSpeed(game) - 300 * road) < 1e-9, id);
  }
  // Ogni destriero è più veloce del precedente
  MOUNTS.reduce((a, b) => { assert.ok(b.offRoad > a.offRoad && b.road > a.road && b.gold > a.gold); return b; });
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
  own(game, 'lightshire');
  dummy(game, 45);
  game.update(1 / 60);
  assert.ok(game.hero.mountLock > 2.4, 'attacco base');
  assert.equal(M.toggleMount(game), false);
  game.hero.mountLock = 0;
  game.hero.mana = 999;
  assert.ok(castSkill(game, game.equippedSkills.find((id) => id), { manual: true }));
  assert.equal(M.toggleMount(game), false, 'skill');
});
