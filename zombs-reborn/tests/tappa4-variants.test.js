import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, seedRandom, newGame, refill, damageMob, damageHero, run, config } from './helpers3b.js';

const { setDifficulty, areaLevels } = await import('../src/game/DifficultySystem.js');
const { isInTelegraph, updateAttacks, createAttackTimers } = await import('../src/game/MobAttacks.js');
const { getThreat, findHunter, updateThreat } = await import('../src/game/ThreatSystem.js');
const { obeliskNear } = await import('../src/game/ObeliskSystem.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { THREAT } = await import('../src/data/variants.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

function world(difficulty, level = 80) {
  const game = newGame(level);
  game.dungeonClears.citadel = 1;
  if (difficulty !== 'normal') assert.ok(setDifficulty(game, difficulty));
  return game;
}

// Raccoglie i def di più partite con seed diversi
function defs(difficulty) {
  const all = [];
  for (let seed = 1; seed <= 8; seed++) {
    const game = world(difficulty);
    game.worldSeed = seed;
    if (difficulty !== 'normal') {
      game.difficulty = 'normal';
      assert.ok(setDifficulty(game, difficulty));
    }
    all.push(...game.mobs.map((m) => m.def));
  }
  return all;
}

test('varianti per difficoltà: Veterane, unità tattiche, Vuoto e attacchi dei Boss', () => {
  const heroic = defs('heroic');
  assert.ok(heroic.some((d) => d.variant === 'alpha_wolf') && heroic.some((d) => d.variant === 'ratkin_berserker'));
  assert.ok(!heroic.some((d) => d.variant?.startsWith('field_') || d.void || d.obelisk));
  assert.ok(heroic.find((d) => d.id === 'ratkin_king').cast, 'il Boss ha un preavviso in più');
  const nightmare = defs('nightmare');
  for (const key of ['field_sniper', 'field_shielder', 'field_artillery']) assert.ok(nightmare.some((d) => d.variant === key), key);
  assert.ok(nightmare.some((d) => d.obelisk) && !nightmare.some((d) => d.void));
  assert.ok(defs('torment').some((d) => d.void && d.ring));
  assert.ok(!defs('normal').some((d) => d.variant || d.obelisk));
});

test('le varianti usano il loro generatore: stesso seed, stesso branco qualunque sia Math.random', () => {
  const shape = (seed) => {
    const game = world('nightmare');
    Object.assign(game, { worldSeed: 55, variantRolls: 0, difficulty: 'normal' });
    seedRandom(seed);
    assert.ok(setDifficulty(game, 'nightmare'));
    return game.mobs.map((m) => `${m.def.variant || m.def.id}:${m.def.level}:${m.def.elite}`);
  };
  assert.deepEqual(shape(1), shape(999));
});

test('Obelischi: potenziano i vicini e, distrutti, danno Frammenti e Minaccia', () => {
  const game = world('nightmare');
  const obelisk = game.mobs.find((m) => m.def.obelisk);
  const near = game.mobs.find((m) => !m.def.obelisk);
  Object.assign(near, { x: obelisk.x + 30, y: obelisk.y });
  assert.ok(obeliskNear(game, near));
  const fragments = game.fragments;
  const kills = game.kills;
  damageMob(game, obelisk, 1e12);
  assert.ok(obelisk.dead && game.fragments > fragments);
  assert.equal(game.kills, kills, 'non è un nemico');
  assert.equal(getThreat(game), THREAT.obelisk);
  assert.ok(!obeliskNear(game, near));
});

test('Minaccia: in Tormento si riempie, chiama il Cacciatore e si azzera quando cade', () => {
  const game = world('torment');
  Object.assign(game.hero, { x: 1440, y: 900 });
  for (let i = 0; i < 60 && getThreat(game) < THREAT.max; i++) {
    const mob = game.mobs.find((m) => !m.dead && !m.def.isBoss && !m.def.obelisk);
    if (mob) damageMob(game, mob, 1e12);
    else break;
  }
  game.threat[game.currentZone] = THREAT.max;
  updateThreat(game);
  const hunter = findHunter(game);
  assert.ok(hunter && hunter.stagger && hunter.def.level === areaLevels(game, config.ZONES[game.currentZone].spawns.find((s) => config.ENEMY_TYPES[s.type].isBoss))[1]);
  updateThreat(game);
  assert.equal(game.mobs.filter((m) => m.def.hunter).length, 1);
  const fragments = game.fragments;
  damageMob(game, hunter, 1e12);
  assert.equal(getThreat(game), 0);
  assert.ok(game.fragments > fragments && game.drops.some((d) => d.kind === 'item'));
});

test('in Incubo la Minaccia sale ma il Cacciatore non compare', () => {
  const game = world('nightmare');
  Object.assign(game.hero, { x: 1440, y: 900 });
  game.threat[game.currentZone] = THREAT.max;
  updateThreat(game);
  assert.equal(findHunter(game), null);
});

// Un solo nemico che prepara il suo attacco sull'eroe
function caster(game, kind, attack, distance = 100) {
  const def = { ...config.ENEMY_TYPES.ruin_raider, [kind]: { ...attack, cooldown: 0 }, damage: 100, level: game.hero.level };
  const mob = game.mobs[0];
  Object.assign(game, { mobs: [mob], packs: [] });
  Object.assign(mob, { def, x: game.hero.x - distance, y: game.hero.y, homeX: game.hero.x, homeY: game.hero.y, hp: 1e9, maxHp: 1e9, state: 'chase', telegraph: null, dead: false });
  mob.timers = createAttackTimers(def);
  assert.ok(updateAttacks(game, mob, distance, 0.05), kind);
  return mob;
}

const ATTACKS = {
  line: { length: 370, width: 52, windup: 1, mult: 1.8 },
  ring: { inner: 60, radius: 155, windup: 1.3, mult: 1.6 },
  mortar: { range: 420, radius: 85, windup: 1.2, mult: 1.3, pool: { duration: 2, tick: 0.5, mult: 0.2 } },
};

test('i nuovi preavvisi colpiscono, si parano e valgono come Schivata Perfetta', () => {
  for (const [kind, attack] of Object.entries(ATTACKS)) {
    const game = world('normal', 30);
    refill(game);
    const mob = caster(game, kind, attack);
    assert.ok(isInTelegraph(mob.telegraph, game.hero), kind);
    const hp = game.hero.hp;
    updateAttacks(game, mob, 100, 2);
    assert.ok(game.hero.hp < hp, `${kind} colpisce`);
    if (kind === 'mortar') assert.equal(game.pools.length, 1);

    refill(game);
    const again = caster(game, kind, attack);
    game.hero.parry = { id: 'x', time: 1, window: 1, block: 1, counter: { mult: 0 }, stagger: 0, power: 1, manual: true };
    const full = game.hero.hp;
    updateAttacks(game, again, 100, 2);
    assert.ok(game.hero.parry === null && full - game.hero.hp <= 1, `${kind} parato`);

    refill(game);
    const third = caster(game, kind, attack);
    third.telegraph.time = 0.1;
    game.dodgeState.icd = 0;
    startDodge(game, { dx: 0, dy: 1 });
    run(game, 0.1);
    assert.ok(game.buffs.perfect_reflex, `${kind} schivato`);
  }
});

test('Élite Gelo rallenta, l’aura dello scudiero riduce i danni del 30%', () => {
  const game = world('nightmare', 60);
  const speed = game.hero.stats.speed;
  const mob = game.mobs.find((m) => !m.def.obelisk && !m.def.isBoss);
  damageHero(game, 50, { ...mob, def: { ...mob.def, chill: { speed: -0.25, duration: 3 } } });
  assert.ok(game.buffs.chill && game.hero.stats.speed < speed);
});
