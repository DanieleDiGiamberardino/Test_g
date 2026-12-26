// S2.1: Bonus Sopravvivenza in Solo (crescita, bonus, reset, salvataggio per slot)
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, seedRandom, damageHero, damageMob, store, saveGame } from './helpers3b.js';

const { survivalBonuses, addSurvival, eliteMult } = await import('../src/game/SurvivalSystem.js');
const { rollElite } = await import('../src/game/EliteSystem.js');
const { DIFFICULTY_BY_ID, ENEMY_TYPES } = await import('../src/data/config.js');
afterEach(restoreRandom);

function ready(level = 20) {
  resetWorld();
  const game = newGame(level);
  game.survivalOn = true;
  return game;
}

function kill(game, over = {}) {
  const mob = game.mobs.find((m) => !m.dead && !m.def.dummy && !m.def.isBoss);
  mob.def = { ...mob.def, level: game.hero.level, ...over };
  game.lastManualInput = game.time;
  game.mobGrid.rebuild(game.mobs);
  damageMob(game, mob, 1e9, { silent: true });
}

test('cresce solo combattendo: 0,6 comune, 2,5 Élite, 6 Boss; resa dimezzata oltre 75', () => {
  const game = ready();
  kill(game);
  assert.equal(game.survival, 0.6);
  kill(game, { elite: [] });
  assert.equal(game.survival, 3.1);
  kill(game, { isBoss: true });
  assert.equal(game.survival, 9.1);
  assert.equal(addSurvival(74, 6), 77.5);
  assert.equal(addSurvival(99, 6), 100);
});

test('i nemici oltre 10 livelli più in basso non contano', () => {
  const game = ready(80);
  kill(game, { level: 69 });
  assert.equal(game.survival, 0);
  kill(game, { level: 70 });
  assert.equal(game.survival, 0.6);
});

test('niente crescita con AFK acceso, senza input recente o in un Game headless', () => {
  const game = ready();
  game.auto.enabled = true;
  kill(game);
  game.auto.enabled = false;
  const mob = game.mobs.find((m) => !m.dead && !m.def.dummy);
  game.lastManualInput = game.time - 11;
  game.mobGrid.rebuild(game.mobs);
  damageMob(game, mob, 1e9, { silent: true });
  assert.equal(game.survival, 0);
  game.survivalOn = false;
  kill(game);
  assert.equal(game.survival, 0);
});

test('i bonus sono lineari: +25% XP, +30% Magic Find, +20% Oro', () => {
  assert.deepEqual(survivalBonuses(0), { xp: 0, mf: 0, gold: 0 });
  assert.deepEqual(survivalBonuses(100), { xp: 0.25, mf: 0.3, gold: 0.2 });
  const earn = (survival) => {
    const game = ready(10);
    game.survivalOn = false;
    game.survival = survival;
    const { xp } = game.hero;
    seedRandom(31);
    kill(game, { xp: 1000, gold: [1000, 1000] });
    return { xp: game.hero.xp - xp, gold: game.gold };
  };
  const base = earn(0);
  const full = earn(100);
  assert.ok(Math.abs(full.xp / base.xp - 1.25) < 0.01, `${full.xp}/${base.xp}`);
  assert.ok(Math.abs(full.gold / base.gold - 1.2) < 0.01, `${full.gold}/${base.gold}`);
});

test('Élite: moltiplicatore da 1 a 1,10 sopra il 50%, stesso numero di tiri, Normale invariata', () => {
  assert.equal(eliteMult(0), 1);
  assert.equal(eliteMult(50), 1);
  assert.ok(Math.abs(eliteMult(100) - 1.1) < 1e-9);
  const count = (difficulty, mult) => {
    let calls = 0;
    const elite = rollElite(ENEMY_TYPES.ratkin, difficulty, () => { calls += 1; return 0.99; }, mult);
    return [calls, Boolean(elite.elite)];
  };
  assert.deepEqual(count(DIFFICULTY_BY_ID.heroic, 1), count(DIFFICULTY_BY_ID.heroic, 1.1));
  assert.deepEqual(count(DIFFICULTY_BY_ID.normal, 1.1), [0, false]);
});

test('morire in Solo azzera; il valore resta sul proprio slot e i salvataggi vecchi partono da 0', () => {
  const game = ready();
  game.survival = 42;
  saveGame(game);
  const first = game.saveSlot;
  assert.ok(game.createHero(2, { classId: 'mage' }));
  assert.equal(game.survival, 0);
  assert.ok(game.selectHero(first));
  assert.equal(game.survival, 42);
  damageHero(game, 1e9, null, { dodgeable: false });
  assert.equal(game.survival, 0);

  saveGame(game);
  const key = [...store.keys()].find((k) => k === 'idle_rpg_save_v1');
  const data = JSON.parse(store.get(key));
  delete data.survival;
  delete data.skillCombos;
  store.set(key, JSON.stringify(data));
  assert.ok(game.load());
  assert.equal(game.survival, 0);
  assert.deepEqual(game.skillCombos, [[], []]);
});
