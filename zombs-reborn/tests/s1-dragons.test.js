// Fase 1: i tre Draghi Elementali — tana, preavvisi, gelo, premi e sprite (Solo e squadra)
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, resetWorld, restoreRandom, damageMob, damageHero, config, Game, sound } from './helpers3b.js';
import { duel, lair, LAIRS } from './helpers-dragons.js';
import { coopGame, member, openField } from './helpers-coop.js';

const { setDifficulty, scaleMob } = await import('../src/game/DifficultySystem.js');
const { updateAttacks } = await import('../src/game/MobAttacks.js');
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { readAccount } = await import('../src/game/AccountStore.js');
const { collectRewards } = await import('../src/coop/CoopRewards.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { dragonClock, dragonWait } = await import('../src/game/DragonRewards.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { MILESTONES } = await import('../src/data/milestones.js');
const { BESTIARY, ENEMY_TYPES, DIFFICULTY_BY_ID } = config;

beforeEach(resetWorld);
afterEach(() => {
  restoreRandom();
  dragonClock.now = () => Date.now();
});

const DRAGONS = Object.keys(LAIRS);
const dragonOf = (game, type) => game.mobs.find((m) => m.def.id === type);

test('Draghi: uno per tana al livello previsto, con Bestiario e Pietra Miliare', () => {
  for (const [type, level] of [['dune_dragon', 19], ['frost_dragon', 25], ['obsidian_dragon', 30]]) {
    const { game } = lair(type);
    assert.equal(game.mobs.filter((m) => m.def.id === type).length, 1);
    assert.equal(dragonOf(game, type).def.level, level);
    assert.ok(BESTIARY.some((b) => b.id === type), type);
    assert.ok(MILESTONES.some((m) => m.boss === type), type);
  }
});

test('Draghi: si battono al proprio livello, non sei livelli sotto', () => {
  for (const [type, level] of [['dune_dragon', 19], ['frost_dragon', 25], ['obsidian_dragon', 30]]) {
    const at = duel(type, level, level);
    assert.ok(at.win && at.t > 25 && at.t < 120, `${type}: ${at.win} ${at.t.toFixed(0)}s`);
    assert.equal(duel(type, level - 6, level).win, false, type);
    assert.ok(at.shapes.size >= 2, `${type}: preavvisi ${[...at.shapes]}`);
  }
});

test('Drago del Gelo: rallenta col buff Gelo e lancia schegge a corona', () => {
  const { game } = lair('frost_dragon');
  const mob = dragonOf(game, 'frost_dragon');
  const speed = game.hero.stats.speed;
  damageHero(game, 5, mob);
  assert.ok(game.buffs.chill && game.hero.stats.speed < speed);
  Object.assign(game.hero, { x: mob.x + 400, y: mob.y });
  mob.timers = { mortar: 0 };
  updateAttacks(game, mob, 400, 0.05);
  assert.equal(game.blasts.length, ENEMY_TYPES.frost_dragon.mortar.count - 1);
});

test('Draghi fuori da Normale: fase potenziata, e da Incubo premi migliori', () => {
  for (const id of ['heroic', 'nightmare', 'torment']) {
    resetWorld();
    const { game } = lair('obsidian_dragon', 80);
    game.dungeonClears.citadel = 1;
    assert.ok(setDifficulty(game, id));
    const { def } = dragonOf(game, 'obsidian_dragon');
    assert.ok(def.mortar, `${id}: mossa extra`);
    assert.equal(def.ring.radius, ENEMY_TYPES.obsidian_dragon.ring.radius);
    const hard = id !== 'heroic';
    assert.deepEqual([def.dropCount, def.minRarity], hard ? [3, 'epic'] : [2, 'rare'], id);
  }
  assert.equal(scaleMob(ENEMY_TYPES.ash_lord, 80, DIFFICULTY_BY_ID.torment).sigils, undefined);
});

test('Draghi: l’uccisione dà Sigilli, loot, Bestiario e Pietra Miliare', () => {
  const { game } = lair('dune_dragon');
  const sigils = readAccount().sigils;
  game.drops = [];
  damageMob(game, dragonOf(game, 'dune_dragon'), 1e9, { silent: true });
  assert.equal(readAccount().sigils, sigils + ENEMY_TYPES.dune_dragon.sigils);
  assert.equal(game.bestiary.dune_dragon, 1);
  assert.ok(game.milestones.done.m_dune);
  assert.ok(game.drops.filter((d) => d.item && d.item.slot !== 'relic' && d.item.rarity !== 'common').length >= 2);
});

test('co-op: Sigilli, Bestiario e Pietra Miliare a tutti i presenti, anche a terra', () => {
  const game = coopGame([['warrior', 30], ['cleric', 30]], { zone: 'deserto' });
  openField(game);
  const mob = game.mobs.find((m) => m.def.id === 'dune_dragon');
  assert.ok(mob);
  member(game, 'h2').down = { bleed: 30, progress: 0 };
  game.party.runAs('h1', () => damageMob(game, mob, 1e9, { silent: true }));
  for (const id of ['h1', 'h2']) {
    const rewards = collectRewards(member(game, id));
    assert.equal(rewards.events.find((e) => e.type === 'dragon').sigils, ENEMY_TYPES.dune_dragon.sigils, id);
    const profile = newGame(30);
    const before = readAccount().sigils;
    applyRewards(profile, rewards);
    assert.equal(readAccount().sigils, before + ENEMY_TYPES.dune_dragon.sigils, id);
    assert.equal(profile.bestiary.dune_dragon, 1, id);
    assert.ok(profile.milestones.done.m_dune, id);
  }
});

test('co-op: ricreare la stanza non dà altri Sigilli finché non passa l’attesa', () => {
  const profile = newGame(30);
  const now = 5e12;
  dragonClock.now = () => now;
  const rewards = () => ({ events: [{ type: 'dragon', id: 'dune_dragon', sigils: 4 }] });
  applyRewards(profile, rewards());
  applyRewards(profile, rewards());
  assert.equal(readAccount().sigils, 4);
  assert.match(profile.toasts.at(-1).sub, /già riscossi/);
  dragonClock.now = () => now + 238_000;
  applyRewards(profile, rewards());
  assert.equal(readAccount().sigils, 8, 'tolleranza di pochi secondi');
  applyRewards(profile, { events: [{ type: 'dragon', id: 'wolf', sigils: 99 }] });
  assert.equal(readAccount().sigils, 8, 'solo i Draghi');
});

test('l’attesa del Drago è tempo reale: vale per ogni eroe e dopo un ricaricamento, mai più di 240 s', () => {
  resetWorld();
  let now = 5e12;
  dragonClock.now = () => now;
  const game = new Game({ sound });
  game.createHero(1, { classId: 'warrior', name: 'A' });
  game.returnToMenu();
  game.createHero(2, { classId: 'mage', name: 'B' });
  const alive = (g) => g.mobs.some((m) => m.def.id === 'dune_dragon' && !m.dead);
  const enter = (g, slot) => {
    assert.ok(g.selectHero(slot));
    g.hero.level = 30;
    if (g.currentZone !== 'deserto') assert.ok(travelTo(g, 'deserto'));
    return g;
  };
  game.returnToMenu();
  enter(game, 1);
  damageMob(game, dragonOf(game, 'dune_dragon'), 1e9, { silent: true });
  game.update(1 / 60);
  assert.equal(readAccount().sigils, 4);
  game.returnToMenu();
  assert.equal(alive(enter(game, 2)), false, 'altro eroe');
  game.returnToMenu();
  assert.equal(alive(enter(new Game({ sound }), 1)), false, 'pagina ricaricata');
  now += 241_000;
  assert.equal(alive(enter(new Game({ sound }), 1)), true, 'attesa finita');
  now -= 1e10;
  assert.equal(dragonWait('dune_dragon'), 240, 'orologio spostato indietro');
  now += 2e10;
  assert.equal(dragonWait('dune_dragon'), 0);
});

test('sprite: Draghi (anche del Vuoto), Portali, ostacoli e abitanti nuovi; nessun Math.random nel disegno', () => {
  const keys = [
    ...DRAGONS.flatMap((d) => [`mob/${d}`, `mob/void_${d}`]), 'world/waypoint',
    ...['cactus', 'redrock', 'snowpine', 'glacier', 'spire', 'basalt'].map((n) => `node/${n}`),
    'npc/nomad', 'npc/warden', 'npc/smith',
  ];
  Math.random = () => assert.fail('Math.random nel disegno');
  for (const key of keys) {
    assert.ok(MANIFEST[key], key);
    const svg = buildSvg(key, { c1: '#2e6b34', c2: '#3c8543', lit: 'on' });
    assert.ok(!/undefined|NaN/.test(svg), key);
  }
  const files = ['WaypointRenderer.js', 'DragonShapes.js', 'sprites/tiles.js', 'TerrainRenderer.js', 'art/bosses/dragons.js', 'art/world/biomeNodes.js', 'art/world/waypoint.js'];
  for (const file of files) {
    assert.ok(!fs.readFileSync(new URL(`../src/game/render/${file}`, import.meta.url), 'utf8').includes('Math.random'), file);
  }
});

test('oltre il guinzaglio il Drago torna alla tana, si cura e avvisa una volta sola', () => {
  const { game } = lair('frost_dragon');
  const mob = dragonOf(game, 'frost_dragon');
  Object.assign(mob, { state: 'chase', x: mob.homeX, y: mob.homeY + 560, hp: mob.maxHp / 2 });
  Object.assign(game.hero, { x: mob.x, y: mob.y + 300 });
  const before = game.toasts.length;
  for (let i = 0; i < 10; i++) game.update(0.05);
  assert.equal(mob.state, 'return');
  assert.ok(mob.hp > mob.maxHp / 2);
  assert.equal(game.toasts.slice(before).filter((t) => t.title === 'Il Drago torna alla tana').length, 1);
  assert.ok(game.floatingTexts.some((t) => t.text === 'TORNA ALLA TANA'));
});
