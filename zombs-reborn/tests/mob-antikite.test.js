// Mosse contro il kiting: chi le vede, con che mira, quante insieme
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, enterDungeon } from './helpers3b.js';
import { coopGame, step, openField, hero as heroOf } from './helpers-coop.js';

const { ENEMY_TYPES, DIFFICULTY_BY_ID } = await import('../src/data/config.js');
const { KITING, LEAD, MOB_MOVES, MOVE_BUDGET, ELITE_KIT } = await import('../src/data/mobMoves.js');
const { trackHero, predictHero } = await import('../src/game/HeroTrack.js');
const { updateKite } = await import('../src/game/MobMoves.js');
const { createMob } = await import('../src/game/SpawnSystem.js');
const { scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { archetypeDef } = await import('../src/game/MinionSystem.js');
const { makeElite } = await import('../src/game/EliteSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const HP = 1e12;
const STEP = 1 / 60;

function field(types, { x = 1440, y = 1000, def = (d) => d } = {}) {
  const game = newGame(30);
  const pack = { spawn: { id: 'x', respawn: 99 }, alive: types.length };
  game.packs = [];
  game.mobs = types.map((t, i) => Object.assign(createMob(def(scaleToLevel(ENEMY_TYPES[t], 20)), pack, x + i * 40, y), { state: 'chase', hp: HP, maxHp: HP }));
  Object.assign(game.hero, { x: x + 230, y });
  return game;
}

// Corre in cerchio attorno al branco; `each` dopo ogni passo
function circle(game, seconds, each = () => {}, move = () => true) {
  const { hero } = game;
  for (let i = 0; i < seconds * 60; i++) {
    const c = game.mobs[0];
    const out = Math.atan2(hero.y - c.y, hero.x - c.x);
    const gap = Math.hypot(hero.x - c.x, hero.y - c.y);
    const a = out + Math.PI / 2 + Math.max(-0.9, Math.min(0.9, (gap - 230) / 90));
    const go = move(i / 60);
    game.keys = go ? { d: Math.cos(a) > 0.38, a: Math.cos(a) < -0.38, s: Math.sin(a) > 0.38, w: Math.sin(a) < -0.38 } : {};
    Object.assign(hero, { hp: HP, attackTarget: null });
    hero.stats.maxHp = HP;
    for (const m of game.mobs) Object.assign(m, { homeX: m.x, homeY: m.y });
    game.update(STEP);
    each(game, i / 60);
  }
}

const track = (hero, data) => Object.assign(hero, { track: { x: hero.x, y: hero.y, vx: 0, vy: 0, now: 0, turn: 0, heading: null, still: 0, lastMove: -Infinity, lastChase: -Infinity, ...data } });

test('ogni nemico comune ha una mossa e colpisce chi gira in tondo', () => {
  const common = Object.values(ENEMY_TYPES).filter((d) => !d.isBoss).map((d) => d.id);
  assert.deepEqual(Object.keys(MOB_MOVES).sort(), common.sort());
  for (const id of common) {
    const game = field([id]);
    let hits = 0;
    circle(game, 60, () => { if (game.lastHit) hits += 1; game.lastHit = null; });
    assert.ok(hits >= 3, `${id}: ${hits} colpi in 60 s`);
  }
});

test('in mischia, da fermi e in AFK nessuna mossa nuova', () => {
  for (const id of Object.keys(MOB_MOVES)) {
    const still = field([id]);
    circle(still, 12, () => assert.ok(!(still.mobs[0].kite > 0.2), id), () => false);
    assert.equal(still.hero.track.lastMove, -Infinity, `${id}: fermo`);
    const afk = field([id]);
    toggleAuto(afk, true);
    for (let i = 0; i < 600; i++) {
      afk.hero.hp = afk.hero.stats.maxHp;
      afk.mobs[0].hp = HP;
      afk.update(STEP);
    }
    assert.equal(afk.hero.track.lastMove, -Infinity, `${id}: AFK`);
  }
});

test('conto della fuga: tirare a passi lo intacca appena, la mischia e le soste lunghe lo azzerano', () => {
  const game = field(['shadow_cultist']);
  const [m] = game.mobs;
  const speed = game.hero.stats.speed;
  const at = (dist, seconds, data) => {
    Object.assign(game.hero, { x: m.x + dist, y: m.y });
    track(game.hero, data);
    for (let i = 0; i < seconds * 60; i++) updateKite(game, m, dist, STEP);
    return m.kite;
  };
  assert.ok(at(230, 2, { now: speed, vy: speed }) >= 1.9);
  assert.ok(at(230, 0.5, { now: 0, still: 0.4 }) > 1.7, 'sosta breve');
  assert.ok(at(230, 2, { now: speed * 0.7, vy: speed * 0.7, still: 1 }) < 0.01, 'sosta lunga');
  at(230, 2, { now: speed, vy: speed });
  assert.equal(at(30, 0.3, { now: speed, vy: speed }), 0, 'mischia');
  at(230, 2, { now: speed, vy: speed });
  assert.ok(at(230, 1, { now: speed, vx: -speed }) < 1.1, 'si avvicina');
  at(230, 9, { now: speed, vy: speed });
  assert.equal(m.kite, KITING.max);
  game.hero.mount = 'horse';
  updateKite(game, m, 230, STEP);
  assert.equal(m.kite, 0, 'in sella');
});

test('chi alterna tiro e passo vede i lanci nuovi di Cultisti e Sacerdoti', () => {
  for (const id of ['shadow_cultist', 'sun_priest']) {
    const game = field([id]);
    circle(game, 20, () => {}, (t) => t % 1.25 < 0.8);
    assert.ok(game.hero.track.lastMove > 5, id);
  }
});

test('previsione: segue la curva, con un tetto a distanza e angolo', () => {
  const game = field(['ratkin']);
  const { hero } = game;
  track(hero, { vy: 235 });
  const straight = predictHero(game, 1);
  assert.ok(Math.abs(straight.x - hero.x) < 1 && Math.abs(straight.y - hero.y - 235) < 1);
  track(hero, { vy: 235, turn: 1 });
  assert.ok(predictHero(game, 1).x < hero.x - 60, 'curva');
  for (const vy of [235, 900, 5000]) {
    for (const turn of [0, 3, -30, 400]) {
      track(hero, { vy, turn });
      for (const s of [0.3, 1, 5]) {
        const p = predictHero(game, s);
        assert.ok(Math.hypot(p.x - hero.x, p.y - hero.y) <= LEAD.distance + 1e-6);
      }
    }
  }
  // Uno scatto della Schivata non sposta la previsione; un teletrasporto la azzera
  track(hero, { vy: 235 });
  hero.dodging = true;
  hero.x += 15;
  trackHero(game, STEP);
  hero.dodging = false;
  assert.equal(hero.track.vx, 0);
  hero.x += 400;
  trackHero(game, STEP);
  assert.equal(hero.track.vy, 0);
});

test('in spedizione il punto previsto resta nella sala', () => {
  const game = newGame(30);
  assert.ok(enterDungeon(game, 'crypt'));
  const hall = game.dungeon.layout.rooms.find((r) => r.id === 'hall').shape;
  const { hero } = game;
  for (const [x, y] of [[hall.x + 25, 2030], [hall.x + hall.w - 25, 1900], [1300, hall.y + hall.h - 25]]) {
    for (let a = 0; a < 6.3; a += 0.4) {
      Object.assign(hero, { x, y });
      track(hero, { vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, turn: a - 3 });
      const p = predictHero(game, 1.2);
      assert.ok(p.x >= hall.x && p.x <= hall.x + hall.w && p.y >= hall.y && p.y <= hall.y + hall.h);
    }
  }
});

test('la mira si blocca col preavviso, senza Math.random; al massimo due mosse e mai di fila', () => {
  const game = field(['ratkin', 'wolf', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury', 'basalt_golem', 'frost_brute']);
  const roll = Math.random;
  const seen = new Map();
  const starts = [];
  let last = -Infinity;
  circle(game, 30, () => {
    const { lastMove } = game.hero.track;
    if (lastMove !== last) { starts.push(lastMove); last = lastMove; }
    for (const { telegraph: t } of game.mobs) {
      if (!t) continue;
      const aim = `${t.x}|${t.y}|${t.angle}`;
      assert.equal(seen.get(t) ?? aim, aim);
      seen.set(t, aim);
    }
  });
  assert.ok(starts.length > 5);
  starts.slice(1).forEach((s, i) => assert.ok(i === 0 || s - starts[i] >= MOVE_BUDGET.gap - 1e-6));
  // Particelle e colpi subiti hanno i loro tiri: qui contano solo decisione e mira
  Math.random = () => {
    if (/MobMoves|HeroTrack/.test(new Error().stack)) throw new Error('Math.random in una mossa');
    return roll();
  };
  try { circle(game, 6); } finally { Math.random = roll; }
});

test('archetipi, unità tattiche e Boss non ereditano le mosse', () => {
  const dungeon = newGame(30);
  assert.ok(enterDungeon(dungeon, 'crypt'));
  for (const key of ['sniper', 'shielder', 'detonator', 'hazard_placer']) {
    const m = { def: archetypeDef(dungeon, key), x: 0, y: 0, radius: 16, kite: 0 };
    updateKite(dungeon, m, 230, STEP);
    assert.equal(m.kite, 0, key);
  }
  const boss = field(['ratkin_king']);
  circle(boss, 10);
  assert.equal(boss.hero.track.lastMove, -Infinity);
  const tactical = field(['shadow_cultist'], { def: (d) => ({ ...d, shape: 'shadow_cultist', variant: 'field_sniper', cast: undefined }) });
  tactical.difficulty = 'nightmare';
  circle(tactical, 10);
  assert.equal(tactical.hero.track.lastMove, -Infinity);
});

test('Élite da Eroica: repertorio a rotazione anche da fermi, distanziato; in Normale e negli Eventi no', () => {
  const elite = (d) => makeElite(d, ['armored'], DIFFICULTY_BY_ID.heroic);
  const run = (difficulty, def) => {
    const game = field(['ratkin'], { def });
    game.difficulty = difficulty;
    const starts = [];
    const shapes = new Set();
    let last = null;
    for (let i = 0; i < 40 * 60; i++) {
      game.hero.hp = HP;
      game.hero.stats.maxHp = HP;
      Object.assign(game.mobs[0], { homeX: game.mobs[0].x, homeY: game.mobs[0].y, hp: HP });
      // Un po' addosso e un po' a distanza, senza correre
      if (i % 480 === 0) game.hero.x = game.mobs[0].x + (i % 960 ? 200 : 40);
      game.update(STEP);
      const t = game.mobs[0].telegraph;
      if (t && t !== last) { starts.push(game.time); shapes.add(`${t.shape}${t.leap ? 'L' : ''}`); last = t; }
    }
    return { starts, shapes };
  };
  const heroic = run('heroic', elite);
  assert.ok(heroic.shapes.size >= 2 && heroic.starts.length >= 5, `${[...heroic.shapes]} ${heroic.starts.length}`);
  heroic.starts.slice(1).forEach((s, i) => assert.ok(s - heroic.starts[i] >= ELITE_KIT.gap - 1e-6));
  assert.equal(run('normal', elite).starts.length, 0);
  assert.equal(run('heroic', (d) => ({ ...elite(d), event: true })).starts.length, 0);
});

test('squadra: si mira alla corsa del bersaglio, non a chi sta in mischia', () => {
  const game = coopGame([['warrior', 30], ['archer', 30]]);
  openField(game);
  step(game, 0.5);
  assert.ok(heroOf(game, 'h1').track && heroOf(game, 'h2').track);
  assert.notEqual(heroOf(game, 'h1').track, heroOf(game, 'h2').track);
});
