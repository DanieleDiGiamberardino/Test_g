// Tappa 6A.2: ogni Potere Leggendario fa ciò che dice, e quelli di danno restano nelle bande
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, createItem, run, damageHero } from './helpers3b.js';
import { powerGame, targets, castAndRun } from './helpers-powers.js';

const { LEGENDARY_POWERS, powersFor } = await import('../src/data/legendaryPowers.js');
const { CLASS_IDS } = await import('../src/data/config.js');
const { castSkill } = await import('../src/game/SkillSystem.js');
const { refreshHeroStats } = await import('../src/game/HeroStats.js');
const Powers = await import('../src/game/LegendaryPowers.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const both = (classId, skillId, power, fn) => [null, power].map((p) => {
  resetWorld();
  return fn(powerGame(classId, skillId, p));
});

test('quattro poteri per classe, attivi solo per quella classe; due copie valgono una', () => {
  assert.equal(LEGENDARY_POWERS.length, 16);
  for (const id of CLASS_IDS) assert.equal(powersFor(id).length, 4);
  const game = powerGame('warrior', 'charge', 'emberTrail');
  const ring = createItem(game, { slot: 'ring', rarity: 'legendary', level: 60 });
  game.equipped.ring = { ...ring, classId: 'warrior', power: 'emberTrail' };
  refreshHeroStats(game);
  assert.deepEqual(game.hero.stats.powers, ['emberTrail']);
  game.equipped.weapon.classId = 'mage';
  game.equipped.ring.classId = 'mage';
  refreshHeroStats(game);
  assert.deepEqual(game.hero.stats.powers, []);
});

// Guadagno di danno sull'abilità coinvolta
for (const [classId, skillId, power, lo, hi] of [
  ['warrior', 'charge', 'emberTrail', 0.1, 0.2],
  ['warrior', 'whirlwind', 'lastSpin', 0.12, 0.18],
  ['mage', 'arcanebolt', 'arcaneEmbers', 0.12, 0.18],
  ['mage', 'shockwave', 'waveEcho', 0.1, 0.45],
  ['archer', 'rain', 'markRain', 0.08, 0.18],
]) {
  test(`${power}: il danno di ${skillId} sale nella banda`, () => {
    const [base, boosted] = both(classId, skillId, power, (game) => castAndRun(game, skillId, 6));
    const gain = boosted / base - 1;
    assert.ok(gain >= lo && gain <= hi, `${(gain * 100).toFixed(1)}%`);
  });
}

test('barrierBurst e leapTrap aggiungono danno a skill che non ne hanno', () => {
  for (const [classId, skillId, power] of [['mage', 'arcaneshield', 'barrierBurst'], ['archer', 'leap', 'leapTrap']]) {
    const [base, boosted] = both(classId, skillId, power, (game) => castAndRun(game, skillId, 6));
    assert.equal(base, 0);
    assert.ok(boosted > 0, power);
  }
});

test('longCry: il Grido dura 1,2s in più', () => {
  const [base, boosted] = both('warrior', 'warcry', 'longCry', (game) => {
    targets(game);
    castSkill(game, 'warcry', { manual: true });
    return game.hero.buffTimer;
  });
  assert.ok(Math.abs(boosted - base - 1.2) < 1e-9);
});

test('frozenChain: due salti in più solo partendo da un Congelato', () => {
  const line = Array.from({ length: 11 }, (_, i) => [60 + i * 40, 0]);
  const hits = (power, frozen) => {
    resetWorld();
    const game = powerGame('mage', 'discharge', power);
    const mobs = targets(game, line);
    if (frozen) mobs[0].states.frozen = 5;
    castSkill(game, 'discharge', { manual: true });
    return mobs.filter((m) => m.hp < 1e9).length;
  };
  // La runa Ramificata porta i salti a 6: sette bersagli
  assert.equal(hits(null, true), 7);
  assert.equal(hits('frozenChain', false), 7);
  assert.equal(hits('frozenChain', true), 9);
});

test('splitPoint: +15% della Perforante sui Marchiati', () => {
  const game = powerGame('archer', 'pierce', 'splitPoint');
  const [mob] = targets(game);
  assert.equal(Powers.powerHitBonus(game, mob, 'pierce'), 0);
  mob.states.mark = 3;
  assert.equal(Powers.powerHitBonus(game, mob, 'pierce'), 0.15);
  assert.equal(Powers.powerHitBonus(game, mob, 'rapidshot'), 0);
});

test('fullQuiver: ogni terzo Tiro Rapido, due frecce in più', () => {
  const game = powerGame('archer', 'rapidshot', 'fullQuiver');
  const shots = [1, 2, 3].map(() => {
    targets(game);
    game.projectiles = [];
    game.skillCd.rapidshot = 0;
    game.hero.mana = game.hero.stats.maxMana;
    castSkill(game, 'rapidshot', { manual: true });
    return game.projectiles.length;
  });
  assert.equal(shots[2], shots[0] + 2);
  assert.equal(shots[1], shots[0]);
});

test('mercyHammer, healingTide e grace: cure e scudo', () => {
  for (const [skillId, power, read] of [
    ['hammer', 'mercyHammer', (g) => g.hero.hp],
    ['healwave', 'healingTide', (g) => g.hero.hp],
    ['blessing', 'grace', (g) => g.hero.shield],
  ]) {
    const [base, boosted] = both('cleric', skillId, power, (game) => {
      targets(game);
      game.hero.hp = game.hero.stats.maxHp * 0.3;
      game.hero.combatTimer = 4;
      game.hero.swingCooldown = 1e9;
      castSkill(game, skillId, { manual: true });
      run(game, 4.5);
      return read(game);
    });
    assert.ok(boosted > base, `${power}: ${base} → ${boosted}`);
  }
});

test('holyBolt: il Dardo di Luce Consacra', () => {
  const [base, boosted] = both('cleric', 'lightbolt', 'holyBolt', (game) => {
    const [mob] = targets(game);
    castSkill(game, 'lightbolt', { manual: true });
    run(game, 0.4);
    return mob.states.consecrated > 0;
  });
  assert.deepEqual([base, boosted], [false, true]);
});

test('counterWave: la parata riuscita colpisce tutto intorno', () => {
  const [base, boosted] = both('warrior', 'warcry', 'counterWave', (game) => {
    const mobs = targets(game, [[60, 0], [-90, 0]]);
    game.hero.parry = { id: 'warcry', time: 1, window: 1, block: 0.5, counter: { mult: 0 }, stagger: 0, power: 1, manual: true };
    damageHero(game, 50, mobs[0]);
    return mobs[1].hp < 1e9;
  });
  assert.deepEqual([base, boosted], [false, true]);
});
