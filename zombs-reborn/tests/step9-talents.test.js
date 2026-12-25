// Step 9: alberi talenti a grafo e le loro Keystone
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, sound, seedRandom, resetWorld, restoreRandom, refill, createItem, dummy, run, damageHero, damageMob, hitMob,
  castSkill, toggleAuto, enterDungeon, config, Game,
} from './helpers3b.js';

const { initState } = await import('../src/game/GameState.js');
const Talents = await import('../src/game/TalentSystem.js');
const { healHero } = await import('../src/game/HeroSystem.js');
const { applyState, hasState } = await import('../src/game/ComboSystem.js');
const { updateAreas } = await import('../src/game/ProjectileSystem.js');
const { CLASSES, CLASS_IDS, TALENT_POINTS, GEAR_SLOTS } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function classGame(classId, level = 30) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  initState(game, 1000, classId);
  game.hero.level = level;
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900 });
  refill(game);
  return game;
}

// Attiva i nodi senza passare dai punti: per provare una meccanica alla volta
const withTalents = (game, ...ids) => { game.talents = Object.fromEntries(ids.map((id) => [id, true])); refill(game); };

function second(game, mob, offset) {
  const other = { ...mob, x: mob.x + offset, hp: 1e7, states: {}, bleed: null };
  game.mobs.push(other);
  game.mobGrid.rebuild(game.mobs);
  return other;
}

test('i 4 alberi: radice, 3 rami da 4 nodi e Keystone, archi validi', () => {
  for (const id of CLASS_IDS) {
    const { nodes, branches, byId } = CLASSES[id].talents;
    assert.equal(nodes.length, 16, id);
    assert.equal(branches.length, 3);
    assert.equal(nodes.filter((n) => n.keystone).length, 3);
    assert.equal(nodes.filter((n) => !n.parents.length).length, 1);
    const seen = new Set();
    for (const node of nodes) {
      assert.ok(node.name && node.desc && node.kind, node.id);
      // I genitori vengono prima: nessun ciclo, tutto raggiungibile
      for (const p of node.parents) assert.ok(seen.has(p), `${node.id} ← ${p}`);
      seen.add(node.id);
      if (node.branch) for (const p of node.parents) assert.ok([null, node.branch].includes(byId[p].branch));
    }
  }
});

test('punti, prerequisiti, build pure e ibride, nome del profilo e respec', () => {
  assert.deepEqual([1, 3, 6, 29, 30, 80].map(Talents.getTalentPoints), [0, 1, 2, 9, 10, TALENT_POINTS.max]);
  const game = classGame('warrior');
  const [bers, bulw] = CLASSES.warrior.talents.branches;
  assert.equal(Talents.getBuildName(game), 'Guerriero — nessuna specializzazione');
  assert.equal(Talents.learnTalent(game, bers.ids[4]), false, 'la Keystone non si salta');
  for (const id of ['wa_root', ...bers.ids]) assert.ok(Talents.learnTalent(game, id), id);
  assert.equal(Talents.getBuildName(game), 'Guerriero — Berserker');
  for (const id of bulw.ids.slice(0, 4)) assert.ok(Talents.learnTalent(game, id), id);
  assert.equal(Talents.getBuildName(game), 'Guerriero — Ibrido (Berserker / Baluardo)');
  assert.equal(Talents.getFreePoints(game), 0);
  assert.equal(Talents.learnTalent(game, bulw.ids[4]), false, 'mai due Keystone');

  game.dungeon = {};
  assert.equal(Talents.resetTalents(game), false, 'non in Spedizione');
  game.dungeon = null;
  assert.ok(Talents.resetTalents(game));
  assert.equal(Talents.getFreePoints(game), 10);
});

test('i talenti salvati non raggiungibili o in eccesso si scartano', () => {
  assert.deepEqual(Talents.sanitizeTalents({ wa_carnage: true, wa_root: true }, 30, 'warrior'), { wa_root: true });
  assert.deepEqual(Talents.sanitizeTalents({ wa_root: true, wa_lacerate: true }, 3, 'warrior'), { wa_root: true });
  assert.deepEqual(Talents.sanitizeTalents({ r5: 'momentum' }, 30, 'warrior'), {});
});

test('Keystone del Guerriero', () => {
  const game = classGame('warrior');
  withTalents(game, 'wa_carnage');
  let mob = dummy(game);
  Math.random = () => 0;
  hitMob(game, mob, 1);
  assert.ok(mob.bleed, 'il critico fa sanguinare');
  game.hero.hp = 50;
  hitMob(game, mob, 1);
  assert.ok(game.hero.hp > 50);

  withTalents(game, 'wb_bastion');
  mob = dummy(game);
  game.hero.shield = 1;
  game.hero.shieldTime = 5;
  damageHero(game, 30, mob);
  assert.ok(mob.hp < 1e7 && mob.stun > 0, 'lo scudo rotto esplode');

  withTalents(game, 'wc_command');
  game.skillCd.whirlwind = 8;
  assert.ok(castSkill(game, 'warcry'));
  assert.equal(game.skillCd.whirlwind, 4);
});

test('Keystone del Mago', () => {
  const game = classGame('mage');
  withTalents(game, 'mp_wildfire');
  let mob = dummy(game);
  applyState(mob, 'burn');
  const other = second(game, mob, 80);
  damageMob(game, mob, 1e9);
  assert.ok(hasState(other, 'burn'));

  withTalents(game, 'mc_icearmor');
  mob = dummy(game);
  game.hero.shield = 500;
  game.hero.shieldTime = 5;
  damageHero(game, 20, mob);
  assert.ok(mob.stun > 0 && hasState(mob, 'frozen'));

  withTalents(game, 'mt_tempest');
  mob = dummy(game, 150);
  const next = second(game, mob, 100);
  next.homeX = next.x;
  game.hero.counters = { mt_tempest: 3 };
  game.hero.swingCooldown = 0;
  run(game, 0.4);
  assert.ok(game.lightnings.length > 0 || next.hp < 1e7);
});

test('Keystone dell’Arciere', () => {
  const game = classGame('archer');
  withTalents(game, 'as_impale');
  Math.random = () => 0;
  let mob = dummy(game, 240);
  hitMob(game, mob, 1);
  assert.equal(game.projectiles.length, 1, 'freccia trapassante');

  withTalents(game, 'ae_endless');
  mob = dummy(game, 100);
  game.skillCd.leap = 10;
  damageMob(game, mob, 1e9);
  assert.equal(game.skillCd.leap, 8.5);

  withTalents(game, 'at_fan');
  game.projectiles = [];
  dummy(game, 200);
  game.hero.counters = { at_fan: 3 };
  game.hero.swingCooldown = 0;
  run(game, 0.05);
  assert.equal(game.projectiles.length, 5);
});

test('Keystone del Chierico', () => {
  const game = classGame('cleric');
  withTalents(game, 'ci_judgement');
  dummy(game, 150);
  assert.ok(castSkill(game, 'hammer'));
  assert.equal(game.areas.length, 1, 'il secondo Giudizio è in arrivo');

  withTalents(game, 'cs_overflow');
  healHero(game, 1e6);
  assert.equal(game.hero.shield, Math.round(game.hero.stats.maxHp * 0.3));

  withTalents(game, 'ch_wandering');
  game.areas = [];
  game.hero.mana = game.hero.stats.maxMana;
  assert.ok(castSkill(game, 'consecrate'));
  game.hero.x += 200;
  updateAreas(game, 0.05);
  assert.equal(game.areas[0].x, game.hero.x);
});

// Tempo per completare la prima spedizione con un ramo intero più 4 nodi del successivo
function cryptTime(classId, index) {
  seedRandom(11);
  const game = classGame(classId, 30);
  for (const { id } of GEAR_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: 'epic', level: 30 });
  for (const id of Object.keys(game.enhance)) game.enhance[id] = 8;
  refill(game);
  const { branches, nodes } = CLASSES[classId].talents;
  for (const id of [nodes[0].id, ...branches[index].ids, ...branches[(index + 1) % 3].ids.slice(0, 4)]) {
    assert.ok(Talents.learnTalent(game, id), id);
  }
  assert.ok(enterDungeon(game, 'crypt'));
  toggleAuto(game, true);
  let t = 0;
  for (; t < 95 && game.dungeon; t += 0.05) run(game, 0.05);
  assert.ok(game.dungeonClears.crypt, `${classId} ${branches[index].name}`);
  return t;
}

test('equilibrio con 10 punti: ogni build vince e i tempi restano vicini', () => {
  const times = Object.fromEntries(CLASS_IDS.map((id) => [id, [0, 1, 2].map((i) => cryptTime(id, i))]));
  const all = Object.values(times).flat();
  const mean = all.reduce((a, b) => a + b, 0) / all.length;
  const report = JSON.stringify(Object.fromEntries(Object.entries(times).map(([k, v]) => [k, v.map(Math.round)])));
  console.log(`TTK Cripta (s): ${report}`);
  for (const t of all) assert.ok(t / mean > 0.55 && t / mean < 1.6, report);
});

test('i talenti non cambiano le stat mostrate', () => {
  const game = classGame('mage');
  const stats = JSON.stringify(game.hero.stats);
  withTalents(game, ...CLASSES.mage.talents.nodes.map((n) => n.id));
  assert.equal(JSON.stringify(game.hero.stats), stats);
});
