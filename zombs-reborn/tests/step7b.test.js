import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, sound, seedRandom, resetWorld, restoreRandom, newGame, refill, run, createItem, saveGame, loadGame,
  castSkill, enterDungeon, config, Game,
} from './helpers3b.js';

const { setDifficulty, isDifficultyUnlocked, areaLevels, scaleMob } = await import('../src/game/DifficultySystem.js');
const { makeElite, rollElite } = await import('../src/game/EliteSystem.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { isInTelegraph } = await import('../src/game/MobAttacks.js');
const { damageMob } = await import('../src/game/CombatSystem.js');
const { damageHero } = await import('../src/game/HeroSystem.js');
const { isSkillReady } = await import('../src/game/SkillSystem.js');
const { dropLoot, dropItem, updateDrops } = await import('../src/game/LootSystem.js');
const { toggleAutoSalvage, shouldAutoSalvage } = await import('../src/game/InventorySystem.js');
const { updateDungeon, toggleRepeat } = await import('../src/game/DungeonSystem.js');
const { defenseReduction } = await import('../src/game/DamageSystem.js');
const {
  ENEMY_TYPES, DIFFICULTIES, DIFFICULTY_BY_ID, ELITE_AFFIXES, ELITE, EXPEDITIONS, DUNGEON_SETS, SKILL_BY_ID, ZONES,
} = config;

const SLOTS = ['weapon', 'helm', 'armor', 'pants', 'boots', 'ring'];
beforeEach(resetWorld);
afterEach(restoreRandom);

// Eroe in Valscura con gear del proprio livello, alla difficoltà richiesta
function hero(level, difficulty = 'normal', rarity = 'epic') {
  seedRandom(12345);
  const game = newGame(level);
  for (const slot of SLOTS) game.equipped[slot] = createItem(game, { slot, rarity, level });
  for (const key in game.enhance) game.enhance[key] = Math.min(10, Math.floor(level / 6));
  refill(game);
  assert.ok(travelTo(game, 'valscura'));
  game.dungeonClears.citadel = 1;
  if (difficulty !== 'normal') assert.ok(setDifficulty(game, difficulty));
  return game;
}

test('sblocco: basta uno dei requisiti di ogni difficoltà', () => {
  const open = (profile) => DIFFICULTIES.filter((d) => isDifficultyUnlocked({ level: 1, ...profile }, d.id)).map((d) => d.id);
  assert.deepEqual(open({}), ['normal']);
  assert.deepEqual(open({ level: 29, bestiary: { ash_lord: 1 } }), ['normal']);
  assert.deepEqual(open({ level: 30 }), ['normal', 'heroic']);
  assert.deepEqual(open({ bestiary: { obsidian_dragon: 1 } }), ['normal', 'heroic']);
  assert.deepEqual(open({ dungeonClears: { crypt: 3 } }), ['normal']);
  assert.deepEqual(open({ dungeonClears: { forge: 1 } }), ['normal', 'nightmare']);
  assert.deepEqual(open({ dungeonClears: { citadel: 1 } }), ['normal', 'nightmare', 'torment']);
  assert.deepEqual(open({ level: 60 }), ['normal', 'heroic', 'nightmare', 'torment']);
  const game = newGame(10);
  assert.equal(setDifficulty(game, 'heroic'), false);
  assert.equal(game.difficulty, 'normal');
});

test('i nemici stanno nella fascia della loro sotto-area, con Difesa lineare', () => {
  for (const [id, level] of [['heroic', 30], ['heroic', 60], ['nightmare', 45], ['torment', 70], ['torment', 80]]) {
    const game = newGame(level);
    game.bestiary.ash_lord = 1;
    game.dungeonClears.citadel = 1;
    assert.ok(setDifficulty(game, id), id);
    assert.ok(travelTo(game, 'valscura') || (game.hero.level = 8));
    for (const m of game.mobs.filter((x) => !x.def.obelisk)) {
      const [lo, hi] = areaLevels(game, m.pack.spawn);
      assert.ok(m.def.level >= lo && m.def.level <= hi, `${id} ${m.def.id} ${m.def.level}`);
      assert.ok(defenseReduction(m.def.defense, m.def.level) < 0.45, `${m.def.id}: difesa ${m.def.defense}`);
    }
  }
  const def = scaleMob(ENEMY_TYPES.wolf, 30, DIFFICULTY_BY_ID.heroic);
  assert.equal(def.hp, Math.round(300 * 1.12 ** 26 * 0.7), 'crescita relativa al livello base');
});

test('Normale non cambia: stessi nemici a parità di seed, nessun Élite', () => {
  const game = hero(20);
  for (const m of game.mobs) {
    assert.equal(m.def.elite, undefined);
    const base = ENEMY_TYPES[m.def.id];
    assert.equal(m.def.hp, scaleToLevel({ ...base, hp: base.hp * (m.pack.spawn.hpMult || 1) }, m.def.level).hp);
  }
  let calls = 0;
  const random = Math.random;
  Math.random = () => { calls += 1; return 0; };
  rollElite(ENEMY_TYPES.ratkin, DIFFICULTY_BY_ID.normal);
  Math.random = random;
  assert.equal(calls, 0);
});

test('cambio difficoltà: villaggio, zone rigenerate, loot prezioso conservato, Boss in attesa', () => {
  const game = hero(45);
  const boss = game.mobs.find((m) => m.def.isBoss);
  damageMob(game, boss, 1e12);
  run(game, 0.1);
  game.drops = [];
  dropItem(game, { x: 100, y: 100 }, createItem(game, { rarity: 'legendary' }), { spread: 0 });
  travelTo(game, 'lightshire');
  assert.ok(setDifficulty(game, 'heroic'));
  assert.deepEqual(game.zoneState, {});
  assert.equal(game.hero.x, ZONES.lightshire.village.x);
  assert.equal(game.drops.filter((d) => d.item?.rarity === 'legendary').length, 1);
  assert.ok(travelTo(game, 'valscura'));
  assert.equal(game.mobs.filter((m) => m.def.isBoss).length, 0, 'il Boss non si ripresenta subito');
  assert.ok(game.packs.find((p) => p.spawn.type === 'ash_lord').timer > 0);
});

test('il cambio è vietato nel Dungeon e la difficoltà sopravvive al ricaricamento', () => {
  const game = hero(45, 'heroic');
  assert.ok(enterDungeon(game, 'crypt'));
  assert.equal(setDifficulty(game, 'nightmare'), false);
  const loaded = new Game({ sound });
  assert.equal(loaded.difficulty, 'heroic');
  assert.ok(loaded.mobs.every((m) => m.def.level >= 25));
});

test('Élite: solo il capobranco, mai i Boss, con affissi e moltiplicatori', () => {
  for (const [id, min, max] of [['heroic', 1, 1], ['nightmare', 1, 2], ['torment', 1, 2]]) {
    let seen = 0;
    for (let i = 0; i < 6; i++) {
      seedRandom(100 + i);
      const game = newGame(70);
      assert.ok(setDifficulty(game, id));
      const elites = game.mobs.filter((m) => m.def.elite);
      seen += elites.length;
      for (const m of elites) {
        assert.ok(!m.def.isBoss);
        assert.ok(m.def.elite.length >= min && m.def.elite.length <= max);
        assert.equal(new Set(m.def.elite).size, m.def.elite.length);
        assert.equal(m.radius, m.def.radius);
      }
      for (const pack of game.packs) assert.ok(game.mobs.filter((m) => m.pack === pack && m.def.elite).length <= 1);
    }
    assert.ok(seen > 0, id);
  }
  const base = scaleMob(ENEMY_TYPES.ruin_raider, 40, DIFFICULTY_BY_ID.heroic);
  const all = makeElite(base, Object.keys(ELITE_AFFIXES), DIFFICULTY_BY_ID.heroic);
  assert.equal(all.hp, Math.round(Math.round(base.hp * ELITE.hpMult) * ELITE_AFFIXES.armored.hpMult));
  assert.ok(all.speed > base.speed && all.defense > base.defense && all.attackRate < base.attackRate);
  assert.equal(all.minRarity, 'rare');
});

function eliteMob(game, affixes, difficulty = 'nightmare') {
  const mob = game.mobs.find((m) => !m.def.isBoss);
  const d = DIFFICULTY_BY_ID[difficulty];
  const def = makeElite(scaleMob(ENEMY_TYPES[mob.def.id], 44, d), affixes, d);
  Object.assign(mob, { def, hp: def.hp, maxHp: def.hp, x: game.hero.x + 40, y: game.hero.y, dead: false });
  return mob;
}

test('Élite: Vampirico si cura, Esplosivo lascia un preavviso che colpisce o si evita', () => {
  const game = hero(45, 'nightmare');
  const vampire = eliteMob(game, ['vampiric']);
  vampire.hp = vampire.maxHp / 2;
  damageHero(game, 50, vampire);
  assert.ok(vampire.hp > vampire.maxHp / 2);

  const field = [...game.mobs];
  for (const stay of [true, false]) {
    game.mobs = [...field];
    refill(game);
    Object.assign(game.hero, { x: 1440, y: 900, dead: false });
    const bomb = eliteMob(game, ['explosive']);
    damageMob(game, bomb, 1e12);
    assert.equal(game.blasts.length, 1);
    game.mobs = [];
    game.packs = [];
    if (!stay) game.hero.x += 400;
    const before = game.hero.hp;
    run(game, 1.5);
    assert.equal(game.blasts.length, 0);
    assert.equal(game.hero.hp < before, stay);
  }
});

test('Élite: XP, Frammenti e un drop garantito almeno Raro', () => {
  const game = hero(45, 'nightmare');
  const mob = eliteMob(game, ['swift']);
  const fragments = game.fragments;
  game.drops = [];
  damageMob(game, mob, 1e12);
  assert.ok(game.fragments >= fragments + DIFFICULTY_BY_ID.nightmare.fragments);
  const items = game.drops.filter((d) => d.kind === 'item');
  assert.ok(items.length >= 1);
  assert.ok(items.every((d) => d.item.setId || ['rare', 'epic', 'legendary'].includes(d.item.rarity)));
});

test('Tormento: Set di zona scalati fino a 80, i Set da Dungeon restano nelle spedizioni', () => {
  const game = newGame(80);
  assert.ok(setDifficulty(game, 'torment'));
  const found = new Set();
  for (const type of ['ratkin_king', 'ash_lord']) {
    const def = scaleMob(ENEMY_TYPES[type], 80, DIFFICULTY_BY_ID.torment);
    for (let i = 0; i < 80; i++) {
      game.drops = [];
      game.inventory = [];
      dropLoot(game, { x: 0, y: 0, def });
      for (const { item } of game.drops) {
        assert.equal(item.level, 80);
        assert.ok(!item.fromDungeon && !DUNGEON_SETS[item.setId]);
        if (item.setId) found.add(item.setId);
      }
    }
  }
  assert.deepEqual([...found].sort(), ['ashen', 'ratkin_king']);
});

test('Auto-Smonta Raro ed Epico, con Leggendari, Set e bloccati protetti', () => {
  const game = newGame(30);
  assert.equal(shouldAutoSalvage(game, createItem(game, { rarity: 'epic' })), false, 'spento di default');
  toggleAutoSalvage(game, 'rare');
  toggleAutoSalvage(game, 'epic');
  for (const rarity of ['rare', 'epic']) assert.ok(shouldAutoSalvage(game, createItem(game, { rarity })));
  assert.equal(shouldAutoSalvage(game, createItem(game, { rarity: 'legendary' })), false);
  assert.equal(shouldAutoSalvage(game, createItem(game, { setId: 'ashen' })), false);
  assert.equal(shouldAutoSalvage(game, { ...createItem(game, { rarity: 'epic' }), locked: true }), false);
  game.inventory = [];
  dropItem(game, game.hero, createItem(game, { rarity: 'epic' }), { spread: 0 });
  updateDrops(game, 0.05);
  assert.equal(game.inventory.length, 0);
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.autoSalvage.epic, true);
});

// Vince subito la spedizione: ondate e Boss a zero HP
function clearDungeon(game) {
  assert.ok(enterDungeon(game, 'crypt'));
  for (let i = 0; i < 20 && game.dungeon; i++) {
    for (const m of game.mobs) m.dead = true;
    updateDungeon(game, 0.05);
  }
  assert.equal(game.dungeon, null);
}

test('Ripeti: a zaino pieno va in pausa; lo smontaggio dei premi lo tiene attivo', () => {
  const game = newGame(35);
  toggleRepeat(game);
  game.inventory = Array.from({ length: config.INVENTORY_SIZE - 1 }, () => ({ ...createItem(game, { rarity: 'epic' }), locked: true }));
  clearDungeon(game);
  assert.equal(game.inventory.length, config.INVENTORY_SIZE);
  assert.equal(game.rerun, null);
  assert.ok(game.dungeonRepeat, 'la spunta resta');
  assert.equal(game.toasts.at(-1).title, 'Ripeti in pausa');

  game.inventory = [];
  for (const rarity of ['rare', 'epic']) toggleAutoSalvage(game, rarity);
  const fragments = game.fragments;
  clearDungeon(game);
  assert.ok(game.inventory.every((i) => i.slot === 'relic' || i.setId || i.rarity === 'legendary'));
  assert.ok(game.fragments > fragments);
  assert.ok(game.rerun);
});

// Duello in campo aperto, uscendo dai preavvisi
function duel(game, type, elite) {
  const difficulty = DIFFICULTY_BY_ID[game.difficulty];
  const level = Math.min(80, game.hero.level + (ENEMY_TYPES[type].isBoss ? 2 : 1));
  let def = scaleMob(ENEMY_TYPES[type], level, difficulty);
  if (elite) def = makeElite(def, ['armored'], difficulty);
  const mob = game.mobs.find((m) => Boolean(m.def.isBoss) === Boolean(def.isBoss));
  Object.assign(mob, { def, hp: def.hp, maxHp: def.hp, radius: def.radius, x: 1440, y: 900, homeX: 1440, homeY: 900 });
  mob.timers = Object.fromEntries(['slam', 'cone', 'cast'].filter((k) => def[k]).map((k) => [k, def[k].cooldown]));
  Object.assign(game, { mobs: [mob], packs: [], nodes: [] });
  game.nodeGrid.rebuild([]);
  game.mobGrid.rebuild(game.mobs);
  const me = Object.assign(game.hero, { x: 1340, y: 900 });
  let t = 0;
  for (; t < 90 && !mob.dead && !me.dead; t += 0.05) {
    const tg = mob.telegraph;
    if (tg && isInTelegraph(tg, me)) {
      let a = Math.atan2(me.y - tg.y, me.x - tg.x);
      if (tg.shape === 'cone') a += (Math.sin(a - tg.angle) >= 0 ? 1 : -1) * Math.PI / 2;
      me.x += Math.cos(a) * me.stats.speed * 0.05;
      me.y += Math.sin(a) * me.stats.speed * 0.05;
      me.attackTarget = null;
    } else {
      me.attackTarget = mob;
      const d = Math.hypot(mob.x - me.x, mob.y - me.y);
      for (const id of ['warcry', 'charge', 'whirlwind', 'cleave']) {
        const inRange = id === 'charge' ? d > 140 : id === 'cleave' ? d < SKILL_BY_ID.cleave.range : d < 100;
        if (inRange && isSkillReady(game, id)) castSkill(game, id);
      }
    }
    game.update(0.05);
  }
  return { win: mob.dead, t };
}

test('TTK: a ogni difficoltà i nemici reggono pochi secondi, gli Élite di più, i Boss si battono', () => {
  for (const [difficulty, level] of [['heroic', 30], ['heroic', 40], ['nightmare', 41], ['nightmare', 60], ['torment', 61], ['torment', 80]]) {
    for (const [type, elite, max] of [['ruin_raider', false, 6], ['bone_guardian', false, 8], ['ruin_raider', true, 20], ['ash_lord', false, 60]]) {
      const result = duel(hero(level, difficulty), type, elite);
      const label = `${difficulty} Lv.${level} ${type}${elite ? ' élite' : ''}: ${result.t.toFixed(1)}s`;
      assert.ok(result.win, `${label} sconfitta`);
      assert.ok(result.t < max, label);
    }
  }
});

test('le spedizioni e la mappa: etichette con i livelli veri fuori da Normale', async () => {
  const { getTacticalMap } = await import('../src/game/MapModel.js');
  const game = newGame(70);
  assert.ok(setDifficulty(game, 'torment'));
  assert.ok(getTacticalMap(game).areas.every((a) => /Lv\. [67]\d/.test(a.label)), getTacticalMap(game).areas[0].label);
  assert.equal(EXPEDITIONS.length, 10);
  assert.ok(store.size > 0);
});
