// Fase 3A: i sei mob di bioma, le loro mosse, gli spawn, il Bestiario e le varianti
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, config } from './helpers3b.js';
import { MANIFEST } from '../src/game/render/art/manifest.js';

const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { updateAttacks, updateBlasts, isInTelegraph } = await import('../src/game/MobAttacks.js');
const { listActiveBuffs } = await import('../src/game/BuffSystem.js');
const { damageMob } = await import('../src/game/CombatSystem.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { packMember } = await import('../src/game/VariantSystem.js');
const { VETERANS } = await import('../src/data/variants.js');
const { ENEMY_TYPES, ZONES, BESTIARY, DUNGEON_ENEMIES, DIFFICULTY_BY_ID } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const NEW = {
  deserto: ['dune_scorpion', 'sun_priest'], tundra: ['frost_brute', 'rime_elemental'], ossidiana: ['basalt_golem', 'obsidian_fury'],
};
const IDS = Object.values(NEW).flat();
const DT = 1 / 60;

// Un nemico solo davanti all'eroe, in mezzo al Deserto
function duel(type, gap = 90) {
  const game = newGame(18);
  assert.ok(travelTo(game, 'deserto'));
  // Il seme del mondo cambia a ogni giro: un ostacolo sulla linea fermerebbe lo scatto
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  const def = scaleToLevel(ENEMY_TYPES[type], 15);
  const m = createMob(def, { alive: 1, spawn: {} }, 1600, 2600);
  game.mobs = [m];
  game.mobGrid.rebuild(game.mobs);
  Object.assign(game.hero, { x: 1600 + gap, y: 2600, hp: 1e9 });
  game.hero.stats.maxHp = 1e9;
  for (const k of Object.keys(m.timers)) m.timers[k] = 0;
  return { game, m };
}

function step(game, m, seconds) {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    updateAttacks(game, m, Math.hypot(game.hero.x - m.x, game.hero.y - m.y), DT);
    updateBlasts(game, DT);
  }
}

test('mob di bioma: dati, Bestiario, dungeon, sprite e varianti completi', () => {
  for (const id of IDS) {
    const def = ENEMY_TYPES[id];
    assert.ok(def && !def.isBoss && def.hp > 0 && def.damage > 0, id);
    assert.ok(BESTIARY.some((b) => b.id === id), id);
    assert.ok(DUNGEON_ENEMIES[id], id);
    const { key } = VETERANS[id];
    for (const sprite of [id, key, `void_${key}`]) assert.ok(MANIFEST[`mob/${sprite}`], sprite);
  }
});

test('mob di bioma: ogni regione nuova usa i suoi, Lightshire e Valscura restano com’erano', () => {
  for (const [zone, ids] of Object.entries(NEW)) {
    const types = new Set(ZONES[zone].spawns.filter((s) => !ENEMY_TYPES[s.type].isBoss).map((s) => s.type));
    assert.deepEqual([...types].sort(), [...ids].sort(), zone);
  }
  for (const zone of ['lightshire', 'valscura']) assert.ok(ZONES[zone].spawns.every((s) => !IDS.includes(s.type)), zone);
});

test('Scorpione: scatta in avanti e il veleno scade', () => {
  const { game, m } = duel('dune_scorpion', 100);
  const x = m.x;
  step(game, m, 1);
  assert.ok(m.x > x + 80, 'scatto');
  assert.ok(game.hero.venom);
  assert.ok(listActiveBuffs(game).some((b) => b.id === 'poison'));
  const hp = game.hero.hp;
  m.timers.lunge = 1e9;
  step(game, m, 4);
  assert.ok(game.hero.hp < hp);
  assert.equal(game.hero.venom, null);
});

test('Sacerdote e Golem lasciano una pozza; il Golem anche alla morte', () => {
  for (const type of ['sun_priest', 'basalt_golem']) {
    const { game, m } = duel(type, 60);
    step(game, m, 1.4);
    assert.equal(game.pools.length, 1, type);
    assert.ok(game.pools[0].label, type);
  }
  const { game, m } = duel('basalt_golem');
  damageMob(game, m, 1e9, { silent: true });
  assert.equal(game.pools.length, 1);
  assert.equal(game.pools[0].label, 'Magma');
});

test('Bruto: il colpo frontale rallenta, alle spalle non arriva', () => {
  const { game, m } = duel('frost_brute', 80);
  updateAttacks(game, m, 80, DT);
  assert.equal(m.telegraph.shape, 'cone');
  assert.equal(isInTelegraph(m.telegraph, { x: m.x - 80, y: m.y, radius: 16 }), false);
  step(game, m, 1.3);
  assert.ok(game.buffs.chill);
});

test('Elementale: tre schegge schivabili, che colpiscono solo lungo la loro traiettoria', () => {
  const { game, m } = duel('rime_elemental', 200);
  step(game, m, 0.85);
  assert.equal(game.shots.length, 3);
  const hp = game.hero.hp;
  step(game, m, 0.8);
  assert.ok(game.hero.hp < hp);
  assert.equal(game.shots.length, 2);
});

test('Furia: il cerchio esplosivo è preavvisato sull’eroe', () => {
  const { game, m } = duel('obsidian_fury', 180);
  updateAttacks(game, m, 180, DT);
  assert.equal(m.telegraph.shape, 'circle');
  assert.equal(m.telegraph.x, game.hero.x);
  const hp = game.hero.hp;
  step(game, m, 1.1);
  assert.ok(game.hero.hp < hp);
  assert.equal(game.pools.length, 0);
});

test('mob di bioma: Veterano e Vuoto aggiungono mosse senza perdere quelle base', () => {
  const game = newGame(60);
  const spawn = (type) => ({ type, levels: [30, 30], packSize: 1 });
  for (const type of IDS) {
    for (const id of ['heroic', 'torment']) {
      const def = packMember(game, spawn(type), DIFFICULTY_BY_ID[id], { veteran: true }, 0, () => 0);
      assert.equal(def.id, type);
      assert.ok(def.variant, type);
      for (const move of ['lunge', 'cast', 'cone', 'fan', 'slam', 'mortar', 'deathPool']) if (ENEMY_TYPES[type][move]) assert.ok(def[move], `${type} ${move}`);
      if (id === 'torment') assert.ok(def.void && def.ring);
    }
  }
});
