// Tappa 3B: la parata attiva. Nessuna casualità: con Math.random vietato tutto deve funzionare
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { near, newGame, refill, resetWorld, restoreRandom, damageHero, castSkill, config } from './helpers3b.js';

const { updateParry } = await import('../src/game/ParrySystem.js');
const { createRunMetrics, earnedMastery } = await import('../src/game/RunMetrics.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { autoCast } = await import('../src/game/AutoCast.js');
const { CLASS_SKILLS, CLASS_IDS, MASTERY } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const PARRIES = CLASS_IDS.flatMap((classId) => CLASS_SKILLS[classId].filter((s) => s.shape === 'parry').map((s) => ({ classId, skill: s })));

function duel({ classId, skill }) {
  const game = newGame(80);
  game.returnToMenu();
  game.deleteHero(2);
  game.createHero(2, { classId });
  game.hero.level = 80;
  Object.assign(game.hero, { x: 1440, y: 900 });
  refill(game);
  const mob = game.mobs.find((m) => !m.def.isBoss);
  Object.assign(mob, { x: 1480, y: 900, hp: 1e7, maxHp: 1e7, dead: false });
  game.mobs = [mob];
  game.packs = [];
  game.mobGrid.rebuild(game.mobs);
  game.equippedSkills = [skill.id, null, null, null, null];
  game.hero.hp = Math.round(game.hero.stats.maxHp / 2);
  return { game, mob };
}

const hit = (game, mob, opts) => {
  game.hero.invuln = 0;
  game.hero.shield = 0;
  const before = game.hero.hp;
  const { source = mob, ...rest } = opts || {};
  damageHero(game, 500, source, rest);
  return before - game.hero.hp;
};

const forbidRandom = () => { Math.random = () => { throw new Error('Math.random nella parata'); }; };

test('le parate sono otto, con finestra 0.5–0.8s, blocco 50–85% e Auto-Cast spento', () => {
  assert.equal(PARRIES.length, 8);
  for (const { skill } of PARRIES) {
    assert.ok(skill.window >= 0.5 && skill.window <= 0.8, skill.id);
    assert.ok(skill.block >= 0.5 && skill.block <= 0.85, skill.id);
  }
  assert.deepEqual(newGame().skillAutoCast, [false, false, false, false, false]);
});

test('ogni parata blocca, contrattacca e conta, senza numeri casuali', () => {
  for (const entry of PARRIES) {
    const { skill } = entry;
    const open = duel(entry);
    const taken = hit(open.game, open.mob);
    assert.ok(taken > 0, skill.id);

    const { game, mob } = duel(entry);
    game.dungeon = { metrics: createRunMetrics(), modifiers: [], level: 80 };
    forbidRandom();
    game.skillSource[skill.id] = { manual: true };
    assert.ok(castSkill(game, skill.id), skill.id);
    game.skillSource[skill.id] = { manual: true };
    if (game.hero.parry) game.hero.parry.manual = true;
    const hpBefore = game.hero.hp;
    const stop = game.hitstopSeq;
    const guarded = hit(game, mob);
    assert.ok(game.hero.hp <= game.hero.stats.maxHp && guarded < taken, `${skill.id}: ${guarded} contro ${taken} (${hpBefore})`);
    assert.equal(game.hero.parry, null, 'la finestra si chiude');
    assert.ok(mob.hp < mob.maxHp, `${skill.id}: contrattacco`);
    assert.equal(game.hitstopSeq, stop + 1);
    assert.equal(game.dungeon.metrics.parries, 1);
    restoreRandom();
  }
});

test('contrattacco e blocco sono deterministici', () => {
  const run = () => {
    const { game, mob } = duel(PARRIES[0]);
    castSkill(game, PARRIES[0].skill.id);
    const taken = hit(game, mob);
    return [taken, mob.maxHp - mob.hp];
  };
  const [a, b] = [run(), run()];
  near(a[0], b[0]);
  near(a[1], b[1]);
});

test('la finestra scade, la schivata la chiude, le pozze la ignorano', () => {
  const { skill } = PARRIES[0];
  const { game, mob } = duel(PARRIES[0]);
  castSkill(game, skill.id);
  for (let t = 0; t < skill.window + 0.05; t += 1 / 60) updateParry(game, 1 / 60);
  assert.equal(game.hero.parry, null);

  game.skillCd[skill.id] = 0;
  game.hero.mana = game.hero.stats.maxMana;
  castSkill(game, skill.id);
  hit(game, mob, { source: null, dodgeable: false });
  assert.ok(game.hero.parry, 'un danno da terra non consuma la guardia');
  assert.ok(startDodge(game));
  assert.equal(game.hero.parry, null);
});

test('le parate manuali valgono per la Maestria, quelle in AFK no', () => {
  const metrics = { ...createRunMetrics(), parries: MASTERY.perfectDodges, interrupts: MASTERY.interrupts, elapsed: 1, active: 1 };
  assert.ok(earnedMastery(metrics));
  assert.ok(!earnedMastery({ ...metrics, parries: 0 }));
});

test('in AFK la parata scatta solo dopo un colpo già preso', () => {
  const { game, mob } = duel(PARRIES[0]);
  game.hero.attackTarget = mob;
  game.hero.hitFlash = 0;
  autoCast(game);
  assert.equal(game.hero.parry, null);
  game.hero.hitFlash = 1;
  autoCast(game);
  assert.ok(game.hero.parry);
});
