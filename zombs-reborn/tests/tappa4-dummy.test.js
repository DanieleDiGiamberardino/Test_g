import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, refill, sound } from './helpers3b.js';

const { getZone } = await import('../src/game/ZoneSystem.js');
const { findDummy, updateDummy, setDummyMode, togglePractice } = await import('../src/game/DummySystem.js');
const { createMeter, recordHit, recordStagger, readMeter, isMeasuring } = await import('../src/game/DpsMeter.js');
const { hitMob, damageMob } = await import('../src/game/CombatSystem.js');
const { isHoldingFire } = await import('../src/game/BasicAttack.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { startParry } = await import('../src/game/ParrySystem.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const atDummy = (level = 20, classId = 'warrior') => {
  const game = newGame(level);
  if (classId !== 'warrior') game.startFromMenu(false, { classId });
  game.inMenu = false;
  const spot = getZone(game).camp.dummy;
  Object.assign(game.hero, { x: spot.x - 60, y: spot.y });
  refill(game);
  updateDummy(game, 0);
  return game;
};

test('il misuratore parte al primo colpo, ignora la pausa finale e riparte dopo 5 s', () => {
  const meter = createMeter();
  assert.equal(readMeter(meter).dps, 0);
  recordHit(meter, 10, 100, 'basic');
  recordHit(meter, 12, 300, 'cleave');
  recordHit(meter, 14, 100, 'basic');
  recordStagger(meter, 14, 20);
  assert.ok(isMeasuring(meter, 18.9));
  assert.ok(!isMeasuring(meter, 19));
  const read = readMeter(meter);
  assert.equal(read.seconds, 4);
  assert.equal(read.dps, 125);
  assert.equal(read.max, 300);
  assert.equal(read.staggerPerSecond, 5);
  assert.deepEqual(read.top.map((t) => [t.source, t.share]), [['cleave', 0.6], ['basic', 0.4]]);
  recordHit(meter, 30, 50, 'basic');
  assert.equal(readMeter(meter).total, 50);
});

test('il Manichino compare vicino al villaggio senza tiri casuali, non muore e non premia', () => {
  const game = newGame(20);
  game.inMenu = false;
  const spot = getZone(game).camp.dummy;
  Object.assign(game.hero, { x: spot.x - 60, y: spot.y });
  Math.random = () => { throw new Error('nessun tiro casuale'); };
  updateDummy(game, 0);
  const dummy = findDummy(game);
  assert.ok(dummy);
  game.hero.x += 3000;
  updateDummy(game, 0);
  assert.equal(findDummy(game), null);
});

test('i colpi si misurano per fonte; AFK ignora il Manichino', () => {
  const game = atDummy();
  const dummy = findDummy(game);
  const { gold, xp } = game.hero;
  const kills = game.kills;
  for (let i = 0; i < 5; i++) hitMob(game, dummy, 1e9, { skillId: 'cleave' });
  hitMob(game, dummy, 1);
  damageMob(game, dummy, 10);
  assert.ok(!dummy.dead);
  assert.equal(game.kills, kills);
  assert.deepEqual([game.hero.gold, game.hero.xp], [gold, xp]);
  assert.deepEqual(Object.keys(game.meter.bySource).sort(), ['basic', 'cleave', 'other']);
  const total = game.meter.total;
  game.auto.enabled = true;
  hitMob(game, dummy, 1);
  assert.equal(game.meter.total, total);
});

test('modalità Boss: difesa da Boss e barra Stagger che si rompe', () => {
  const game = atDummy();
  assert.equal(findDummy(game).def.defense, 0);
  setDummyMode(game, 'boss');
  const dummy = findDummy(game);
  assert.ok(dummy.def.isBoss && dummy.def.defense > 0);
  for (let i = 0; i < 2000 && !dummy.stagger.breaks; i++) hitMob(game, dummy, 1);
  assert.equal(dummy.stagger.breaks, 1);
  assert.ok(game.meter.stagger > 0);
  game.emitHud();
  assert.notEqual(game.boss, dummy, 'niente barra del Boss');
});

test('le classi a distanza sparano dal villaggio solo al Manichino', () => {
  const game = atDummy(20, 'mage');
  assert.equal(isHoldingFire(game), false);
  const other = { ...findDummy(game), def: { ...findDummy(game).def, dummy: false }, hp: 100 };
  hitMob(game, other, 1);
  assert.equal(other.hp, 100);
  Object.assign(game.hero, getZone(game).camp.forge);
  assert.equal(isHoldingFire(game), true);
});

test('la pratica lancia cerchi innocui: valgono Schivata Perfetta e Parata', () => {
  const game = atDummy();
  togglePractice(game);
  const hp = game.hero.hp;
  const step = (seconds) => { for (let t = 0; t < seconds; t += 1 / 60) game.update(1 / 60); };
  step(0.1);
  assert.equal(game.blasts.length, 1);
  step(1);
  startDodge(game, { x: 0, y: 0 });
  step(0.2);
  assert.equal(game.blasts.length, 0);
  assert.ok(game.buffs.perfect_reflex, 'schivata perfetta');
  assert.equal(game.bounties.active.find((b) => b.id === 'b_reflex')?.progress || 0, 0, 'non conta per le Taglie');
  step(1.9);
  assert.equal(game.blasts.length, 1);
  step(0.8);
  startParry(game, { id: 'test', window: 1, block: 0.5, counter: { mult: 1 }, stagger: 10 }, 1);
  const total = game.meter.total;
  step(0.4);
  assert.equal(game.hero.parry, null, 'parata consumata');
  assert.ok(game.meter.total > total, 'contrattacco sul Manichino');
  assert.equal(game.hero.hp, hp);
});
