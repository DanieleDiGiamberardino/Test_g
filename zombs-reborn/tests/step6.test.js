import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  store, sound, near, seedRandom, newGame, refill, dummy, run, resetWorld, restoreRandom,
  Game, createItem, damageMob, hitMob, castSkill, enterDungeon, scaleEnemy, toggleAuto, saveGame, loadGame, config,
} from './helpers3b.js';

const { gainXp } = await import('../src/game/HeroSystem.js');
const { playDungeon } = await import('./helpers-tappa3.js');
const { isUnlocked, toggleRepeat, abandonDungeon } = await import('../src/game/DungeonSystem.js');
const { recycleItem } = await import('../src/game/InventorySystem.js');
const { affixPool } = await import('../src/game/AffixSystem.js');
const { nextRoom } = await import('../src/game/DungeonRooms.js');
const { roomCircle } = await import('../src/game/DungeonLayout.js');
const { getXpForLevel, EXPEDITIONS, EXPEDITION_BY_ID, ITEM_SETS, AFFIXES, SET_TUNING } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const SET_OF = {
  crypt: 'sage', den: 'sage', forge: 'seeker', ossuary: 'seeker', citadel: 'conqueror',
  bastion: 'eclipse', vault: 'eclipse', furnace: 'eclipse', spire: 'void', throne: 'void',
};

// Vince la spedizione abbattendo tutto: qui contano i premi, non il combattimento
function clear(game, id) {
  assert.ok(enterDungeon(game, id), `ingresso ${id}`);
  while (game.dungeon) {
    // Le imboscate compaiono solo quando qualcuno entra nella sala
    const { x, y } = roomCircle(nextRoom(game).shape);
    Object.assign(game.hero, { x, y });
    for (const m of game.mobs) damageMob(game, m, 1e12, { silent: true });
    game.update(0.05);
  }
}

function wear(game, setId, count) {
  for (const { id } of config.GEAR_SLOTS) game.equipped[id] = null;
  for (const slot of Object.keys(ITEM_SETS[setId].pieces).slice(0, count)) {
    game.equipped[slot] = createItem(game, { slot, setId, level: 30 });
    game.equipped[slot].affixes = [];
  }
  refill(game);
}

function withAffix(game, key, value) {
  game.equipped.ring = createItem(game, { slot: 'ring', level: 30 });
  game.equipped.ring.affixes = [{ key, value }];
  refill(game);
}

test('cap 80: oltre il 30 HP e Attacco seguono ×1,12, la Difesa resta lineare', () => {
  assert.equal(config.MAX_HERO_LEVEL, 80);
  const game = newGame(30);
  game.equipped.weapon = null;
  refill(game);
  const at30 = game.hero.stats;
  game.hero.level = 31;
  refill(game);
  near(game.hero.stats.baseAttack / at30.baseAttack, ((13 + 2.2 * 30) / (13 + 2.2 * 29)) * 1.12);
  assert.ok(game.hero.stats.defense - at30.defense <= 2);

  Math.random = () => 0.5;
  const low = createItem(game, { slot: 'weapon', rarity: 'epic', level: 30 });
  const high = createItem(game, { slot: 'weapon', rarity: 'epic', level: 56 });
  assert.ok(Math.abs(high.stats.attack / low.stats.attack / (((1 + 0.18 * 55) / (1 + 0.18 * 29)) * 1.12 ** 26) - 1) < 0.01);
});

test('XP 30 → 80 e Paragon in parallelo', () => {
  const game = newGame(29);
  gainXp(game, 100);
  assert.equal(game.paragon.xp, 0, 'sotto il 30 niente Stelle');

  game.hero.level = 40;
  game.hero.xp = 0;
  gainXp(game, 1000);
  assert.equal(game.hero.xp, 1000);
  near(game.paragon.xp, 1000 * 0.25 * getXpForLevel(30) / getXpForLevel(40));

  let total = 0;
  for (let l = 40; l < 80; l++) total += getXpForLevel(l);
  gainXp(game, total * 2);
  assert.equal(game.hero.level, 80);
  assert.equal(game.hero.xp, 0);
  assert.ok(game.paragon.level > 0);
});

test('sblocco progressivo: Singolo e Team, per completamento o per livello', () => {
  const game = newGame(24);
  assert.equal(isUnlocked(game, 'crypt'), false);
  game.hero.level = 25;
  assert.deepEqual(EXPEDITIONS.filter((e) => isUnlocked(game, e.id)).map((e) => e.id), ['crypt']);
  refill(game);
  clear(game, 'crypt');
  assert.ok(isUnlocked(game, 'den'));
  assert.equal(isUnlocked(game, 'forge'), false);

  game.dungeonClears = {};
  game.hero.level = 46;
  assert.ok(isUnlocked(game, 'ossuary'), 'il livello basta');
  assert.equal(isUnlocked(game, 'bastion'), false);
  game.dungeonClears = { citadel: 1 };
  assert.ok(isUnlocked(game, 'bastion'), 'la prima Team segue la Cittadella');
  assert.equal(isUnlocked(game, 'vault'), false);
  assert.deepEqual(EXPEDITIONS.map((e) => e.level), [30, 34, 40, 46, 52, 56, 62, 68, 74, 80]);
  assert.equal(EXPEDITIONS.filter((e) => e.mode === 'team').length, 5);
});

test('partySize scala HP e danno, da 1 a 4', () => {
  const { bastion } = EXPEDITION_BY_ID;
  const solo = scaleEnemy(config.MYTHIC_BOSS, bastion);
  const full = scaleEnemy(config.MYTHIC_BOSS, bastion, 4);
  assert.ok(Math.abs(full.hp / solo.hp - 3.1) < 0.001);
  assert.ok(Math.abs(full.damage / solo.damage - 1.45) < 0.001);

  const game = newGame(56);
  assert.ok(enterDungeon(game, 'bastion'));
  assert.equal(game.dungeon.partySize, 1);
  abandonDungeon(game);
  assert.ok(enterDungeon(game, 'bastion', { partySize: 9 }));
  assert.equal(game.dungeon.partySize, 4);
  assert.equal(game.mobs[0].def.hp, scaleEnemy(config.ENEMY_TYPES.ruin_raider, bastion, 4).hp);
});

test('ogni spedizione lascia solo il proprio Set, al proprio livello', () => {
  for (const e of EXPEDITIONS) {
    assert.equal(e.setId, SET_OF[e.id]);
    const game = newGame(80);
    const seen = new Set();
    for (let i = 0; i < 40 && seen.size < 4; i++) {
      game.inventory = game.inventory.filter((item) => item.setId);
      clear(game, e.id);
      for (const item of game.inventory) {
        if (item.slot === 'relic') continue;
        assert.equal(item.level, e.level);
        assert.ok(item.fromDungeon);
        assert.ok(item.affixes.some((a) => AFFIXES[a.key].dungeonOnly), 'almeno un affisso esclusivo');
        if (!item.setId) continue;
        assert.equal(item.setId, e.setId);
        seen.add(item.slot);
      }
    }
    assert.equal(seen.size, 4, `${e.id}: set completo`);
    const owned = game.inventory.filter((i) => i.setId).map((i) => i.slot);
    assert.ok(new Set(owned).size === 4);
  }
});

test('gli affissi esclusivi non compaiono fuori dai Dungeon', () => {
  const game = newGame();
  for (let i = 0; i < 300; i++) {
    const item = createItem(game, { rarity: 'legendary', level: 24 });
    assert.ok(item.affixes.every((a) => !AFFIXES[a.key].dungeonOnly));
  }
  assert.ok(affixPool('epic', []).every((k) => !AFFIXES[k].dungeonOnly));
  assert.ok(affixPool('epic', [], true).includes('xpPct'));
});

test('+XP%, +Oro% e +Frammenti% valgono davvero', () => {
  const game = newGame(40);
  withAffix(game, 'xpPct', 0.5);
  game.hero.xp = 0;
  assert.equal(gainXp(game, 100), 150);
  assert.equal(game.hero.xp, 150);

  const kill = (pct) => {
    seedRandom(5);
    const fresh = newGame();
    withAffix(fresh, 'goldPct', pct);
    const wolf = dummy(fresh);
    const gold = fresh.gold;
    damageMob(fresh, wolf, 1e9);
    return fresh.gold - gold;
  };
  assert.ok(Math.abs(kill(1) - 2 * kill(0)) <= 1);

  withAffix(game, 'goldPct', 0.5);
  let { gold } = game;
  clear(game, 'crypt');
  assert.equal(game.gold - gold, Math.round(EXPEDITION_BY_ID.crypt.gold * 1.5));

  withAffix(game, 'fragmentPct', 0.5);
  const { fragments } = game;
  clear(game, 'crypt');
  assert.equal(game.fragments - fragments, Math.round(EXPEDITION_BY_ID.crypt.fragments * 1.5));
  const item = createItem(game, { rarity: 'epic' });
  game.inventory.push(item);
  const before = game.fragments;
  recycleItem(game, item.uid);
  assert.equal(game.fragments - before, Math.round(config.RARITIES.epic.fragments * 1.5));
});

test('Set del Sapiente e del Cercatore', () => {
  const game = newGame();
  wear(game, 'sage', 2);
  near(game.hero.stats.xpPct, 0.25);
  near(game.hero.stats.goldPct, 0.25);
  assert.equal(game.hero.stats.xpOrb, 0);
  wear(game, 'sage', 4);
  near(game.hero.stats.cooldownMult, 0.9);
  const wolf = dummy(game);
  wolf.def = { ...wolf.def, xp: 1000 };
  game.hero.level = 40;
  refill(game);
  game.hero.xp = 0;
  damageMob(game, wolf, 1e9);
  assert.equal(game.hero.xp, Math.round(1000 * 1.25) + Math.round(150 * 1.25), 'uccisione + globo');

  wear(game, 'seeker', 2);
  near(game.hero.stats.fragmentPct, 0.3);
  near(game.hero.stats.dropRate, 0.2);
  wear(game, 'seeker', 4);
  const { attack, attackCooldown } = game.hero.stats;
  const mob = dummy(game);
  for (let i = 0; i < 12; i++) hitMob(game, mob, 1, { forceCrit: true });
  assert.equal(game.hero.hunterStacks, SET_TUNING.hunter.max);
  assert.ok(game.hero.stats.attack > attack * 1.25);
  assert.ok(game.hero.stats.attackCooldown < attackCooldown);
  game.hero.hunterTime = 0.01;
  game.mobs = [];
  run(game, 0.1);
  assert.equal(game.hero.stats.attack, attack);
});

test('Set del Conquistatore, dell’Eclissi e del Vuoto', () => {
  const game = newGame();
  wear(game, 'conqueror', 2);
  near(game.hero.stats.bossDamage, 0.25);
  near(game.hero.stats.defensePct, 0.15);
  wear(game, 'conqueror', 4);
  let mob = dummy(game);
  hitMob(game, mob, 1);
  assert.ok(!(mob.mark > 0), 'l’attacco base non marchia');
  hitMob(game, mob, 1, { skill: true });
  assert.ok(mob.mark > 0);
  const marked = damageMob(game, mob, 1000);
  mob.mark = 0;
  assert.ok(Math.abs(marked / damageMob(game, mob, 1000) - 1.2) < 0.01);

  wear(game, 'eclipse', 2);
  near(game.hero.stats.xpPct, 0.3);
  near(game.hero.stats.dungeonDamage, 0.2);
  wear(game, 'eclipse', 4);
  const { attack } = game.hero.stats;
  dummy(game);
  assert.ok(castSkill(game, 'cleave'));
  assert.ok(game.hero.stats.attack > attack * 1.15);
  run(game, SET_TUNING.eclipse.duration + 0.5);
  assert.equal(game.hero.stats.attack, attack);

  wear(game, 'void', 2);
  near(game.hero.stats.goldPct, 0.4);
  near(game.hero.stats.dungeonDamage, 0.3);
  wear(game, 'void', 4);
  game.hero.voidHits = 0;
  mob = dummy(game);
  const lost = () => { const hp = mob.hp; hitMob(game, mob, 1); return hp - mob.hp; };
  Math.random = () => 0.5;
  const hits = Array.from({ length: 10 }, lost);
  assert.ok(hits[9] > hits[8] * 3, 'il decimo colpo esplode');
});

test('Ripeti: rientra da solo, si annulla muovendosi', () => {
  const game = newGame(30);
  toggleRepeat(game);
  clear(game, 'crypt');
  assert.ok(game.rerun);
  run(game, config.DUNGEON.repeatDelay + 0.2, () => Boolean(game.dungeon));
  assert.equal(game.dungeon.id, 'crypt');
  assert.ok(game.auto.enabled);

  while (game.dungeon) {
    for (const m of game.mobs) damageMob(game, m, 1e12, { silent: true });
    game.update(0.05);
  }
  game.keys.w = true;
  run(game, 0.1);
  assert.equal(game.rerun, null);
  game.keys = {};

  clear(game, 'crypt');
  toggleRepeat(game);
  assert.equal(game.rerun, null);
});

test('migrazione Step 6: backup una sola volta, tier → spedizioni, XP al 30 → Paragon', () => {
  const old = JSON.parse(fs.readFileSync(new URL('./fixtures/save-3.json', import.meta.url), 'utf8'));
  old.hero = { ...old.hero, level: 30, xp: 700 };
  old.dungeon = { bestTier: 8 };
  store.set('idle_rpg_save_v1', JSON.stringify({ ...old, lastSavedAt: Date.now() }));
  const game = new Game({ sound });
  assert.deepEqual(Object.keys(game.dungeonClears), ['crypt', 'den', 'forge', 'ossuary', 'citadel']);
  assert.equal(game.paragon.xp, 700);
  assert.equal(game.hero.xp, 0);
  assert.equal(game.hero.level, 30);
  const backup = store.get('idle_rpg_save_v1_pre6');
  assert.equal(JSON.parse(backup).dungeon.bestTier, 8);

  game.started = true;
  toggleRepeat(game);
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.paragon.xp, 700);
  assert.ok(game.dungeonRepeat);
  assert.equal(game.dungeonClears.citadel, 1);
  assert.equal(store.get('idle_rpg_save_v1_pre6'), backup);
});

// Bilanciamento: al 115% della Potenza consigliata l'AFK vince, eroe e gear 10 livelli sotto no
function attempt(e, level) {
  seedRandom(11);
  const game = newGame(level);
  for (const { id } of config.GEAR_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: 'epic', level });
  for (const id of Object.keys(game.enhance)) game.enhance[id] = 8;
  game.hero.level = e.level;
  refill(game);
  assert.ok(enterDungeon(game, e.id));
  game.hero.level = level;
  refill(game);
  toggleAuto(game, true);
  run(game, e.duration + 5, () => !game.dungeon);
  return Boolean(game.dungeonClears[e.id]);
}

test('ogni spedizione è vincibile a livello e proibitiva 10 livelli sotto', () => {
  for (const e of EXPEDITIONS) {
    assert.ok(playDungeon(e, 1.15, 11, 'afk').won, `${e.id} al 115%`);
    assert.equal(attempt(e, Math.max(20, e.level - 10)), false, `${e.id} sotto livello`);
  }
});
