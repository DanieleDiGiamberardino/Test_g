import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, near, seedRandom, newGame, refill, dummy, run, resetWorld, restoreRandom,
  createItem, hitMob, castSkill, enterDungeon, toggleAuto, saveGame, loadGame, config,
} from './helpers3b.js';

const { travelTo, canTravel, getZone } = await import('../src/game/ZoneSystem.js');
const { scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { isInTelegraph } = await import('../src/game/MobAttacks.js');
const { isSkillReady } = await import('../src/game/SkillSystem.js');
const { dropLoot } = await import('../src/game/LootSystem.js');
const { damageHero } = await import('../src/game/HeroSystem.js');
const { onMobKilled, getActiveQuest, checkQuestState, getQuestMobType } = await import('../src/game/QuestSystem.js');
const { isInVillage } = await import('../src/game/WorldSystem.js');

const SLOTS = ['weapon', 'helm', 'armor', 'pants', 'boots', 'ring'];
const { ENEMY_TYPES, ITEM_SETS, BESTIARY, SKILL_BY_ID } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

// Eroe in Valscura con gear Raro del proprio livello, Enhance +3
function ruins(level, seed = 7) {
  seedRandom(seed * 7919 + 1);
  const game = newGame(level);
  for (const slot of SLOTS) game.equipped[slot] = createItem(game, { slot, rarity: 'rare', level });
  for (const key in game.enhance) game.enhance[key] = 3;
  refill(game);
  assert.ok(travelTo(game, 'valscura'));
  return game;
}

// Duello in campo aperto: l'eroe attacca, usa le abilità e (se richiesto) esce dai preavvisi
function duel(type, heroLevel, mobLevel, { dodge = false, seed = 1 } = {}) {
  const game = ruins(heroLevel, seed);
  const mob = game.mobs.find((m) => m.def.id === type);
  const def = scaleToLevel(ENEMY_TYPES[type], mobLevel);
  Object.assign(mob, { def, hp: def.hp, maxHp: def.hp, x: 1440, y: 900, homeX: 1440, homeY: 900 });
  Object.assign(game, { mobs: [mob], packs: [], nodes: [] });
  game.nodeGrid.rebuild([]);
  game.mobGrid.rebuild(game.mobs);
  const hero = Object.assign(game.hero, { x: 1340, y: 900 });
  let t = 0;
  for (; t < 150 && !mob.dead && !hero.dead; t += 0.05) {
    const tg = mob.telegraph;
    if (dodge && tg && isInTelegraph(tg, hero)) {
      let a = Math.atan2(hero.y - tg.y, hero.x - tg.x);
      if (tg.shape === 'cone') a += (Math.sin(a - tg.angle) >= 0 ? 1 : -1) * Math.PI / 2;
      hero.x += Math.cos(a) * hero.stats.speed * 0.05;
      hero.y += Math.sin(a) * hero.stats.speed * 0.05;
      hero.attackTarget = null;
    } else {
      hero.attackTarget = mob;
      const d = Math.hypot(mob.x - hero.x, mob.y - hero.y);
      for (const id of ['warcry', 'charge', 'whirlwind', 'cleave']) {
        const inRange = id === 'charge' ? d > 140 : id === 'cleave' ? d < SKILL_BY_ID.cleave.range : d < 100;
        if (inRange && isSkillReady(game, id)) castSkill(game, id);
      }
    }
    game.update(0.05);
    game.relicDraft = null;
  }
  return { win: mob.dead, t };
}

test('Valscura si sblocca col Re dei Ratkin o al Lv. 8', () => {
  const game = newGame(5);
  assert.equal(canTravel(game, 'valscura'), false);
  assert.equal(travelTo(game, 'valscura'), false);
  game.bestiary.ratkin_king = 1;
  assert.equal(canTravel(game, 'valscura'), true);
  game.bestiary.ratkin_king = 0;
  game.hero.level = 8;
  assert.equal(canTravel(game, 'valscura'), true);
});

test('cambio zona: arrivo al campo, stato delle zone mantenuto, bloccato nel Dungeon', () => {
  const game = newGame(12);
  const wolf = game.mobs[0];
  wolf.hp = 1;
  assert.ok(travelTo(game, 'valscura', { viaGate: true }));
  const { arrive } = getZone(game).exits[0];
  assert.deepEqual([game.hero.x, game.hero.y], [arrive.x, arrive.y]);
  assert.ok(game.mobs.every((m) => getZone(game).spawns.some((s) => s.type === m.def.id)));
  const lord = game.mobs.find((m) => m.def.isBoss);
  lord.dead = true;

  assert.ok(travelTo(game, 'lightshire'));
  assert.ok(isInVillage(game, game.hero.x, game.hero.y));
  assert.ok(game.mobs.includes(wolf));
  assert.equal(wolf.hp, 1);
  assert.ok(travelTo(game, 'valscura'));
  assert.ok(game.mobs.includes(lord) && lord.dead, 'il boss non ricompare viaggiando');

  game.hero.level = 25;
  assert.ok(enterDungeon(game, 'crypt'));
  assert.equal(travelTo(game, 'lightshire'), false);
});

test('nemici scalati per livello nell’intervallo della loro area', () => {
  const game = ruins(12);
  for (const spawn of getZone(game).spawns) {
    const mobs = game.mobs.filter((m) => m.def.id === spawn.type);
    assert.ok(mobs.length > 0, spawn.id);
    for (const { def } of mobs) {
      assert.ok(def.level >= spawn.levels[0] && def.level <= spawn.levels[1], `${spawn.id} Lv.${def.level}`);
      assert.equal(Math.round(def.hp), Math.round(ENEMY_TYPES[spawn.type].hp * 1.12 ** (def.level - 1)));
    }
  }
});

test('TTK: i mob di Valscura cadono in pochi secondi al proprio livello', () => {
  const cases = [['ruin_raider', 10, 4], ['ruin_raider', 13, 4], ['bone_guardian', 15, 8], ['bone_guardian', 18, 8], ['shadow_cultist', 20, 5], ['shadow_cultist', 23, 5]];
  for (const [type, level, max] of cases) {
    const r = duel(type, level, level);
    assert.ok(r.win && r.t <= max, `${type} Lv.${level}: ${r.t.toFixed(1)}s`);
  }
});

test('Signore delle Ceneri: impossibile al Lv. 15, schivando si vince al Lv. 24', () => {
  const fights = (level, dodge) => [1, 2, 3, 4].map((seed) => duel('ash_lord', level, 24, { dodge, seed }));
  assert.equal(fights(15, true).filter((r) => r.win).length, 0);
  const at24 = fights(24, true);
  assert.equal(at24.filter((r) => r.win).length, 4);
  for (const r of at24) assert.ok(r.t > 30 && r.t < 75, `durata ${r.t.toFixed(1)}s`);
  assert.equal(fights(27, false).filter((r) => r.win).length, 4, 'senza schivare bastano 3 livelli in più');
});

test('Set delle Ceneri: il boss lascia prima i pezzi mancanti', () => {
  const game = ruins(24);
  const lord = game.mobs.find((m) => m.def.isBoss);
  const owned = new Set();
  for (let kill = 0; kill < 400 && owned.size < 4; kill++) {
    game.drops = [];
    dropLoot(game, lord);
    for (const { item } of game.drops) {
      if (item?.setId !== 'ashen') continue;
      assert.ok(!owned.has(item.slot), `doppione di ${item.slot} con pezzi ancora mancanti`);
      assert.equal(item.rarity, 'legendary');
      assert.equal(item.level, 24);
      owned.add(item.slot);
      game.inventory.push(item);
    }
  }
  assert.deepEqual([...owned].sort(), Object.keys(ITEM_SETS.ashen.pieces).sort());
  assert.ok(config.EXPEDITIONS.every((e) => e.setId !== 'ashen'), 'le Ceneri restano al boss di zona');
});

function wear(game, count) {
  Object.keys(ITEM_SETS.ashen.pieces).slice(0, count).forEach((slot) => {
    game.equipped[slot] = createItem(game, { slot, level: 24, setId: 'ashen' });
  });
  refill(game);
}

test('Set delle Ceneri 2/4 e 4/4', () => {
  const game = newGame(24);
  wear(game, 1);
  assert.equal(game.hero.stats.chargeDamage, 0);

  wear(game, 2);
  near(game.hero.stats.chargeDamage, 0.35);
  assert.ok(game.hero.stats.ashMark);
  const mob = dummy(game);
  hitMob(game, mob, 1, { mark: game.hero.stats.ashMark });
  near(mob.ash, config.ASH_MARK.duration);
  run(game, 5);
  assert.ok(!(mob.ash > 0), 'il marchio scade');
  assert.equal(game.hero.stats.cryRefund, 0);

  wear(game, 4);
  const base = game.hero.stats.critDamage;
  game.skillCd.cleave = 3;
  game.skillCd.charge = 1;
  castSkill(game, 'warcry');
  near(game.skillCd.cleave, 1);
  near(game.skillCd.charge, 0);
  refill(game);
  near(game.hero.stats.critDamage, base + 0.35);
});

test('quest di Valscura: visita, tre minacce, boss e livello', () => {
  const game = newGame(16);
  const king = config.QUEST_CHAIN.findIndex((q) => q.id === 'q_king');
  game.quest = { index: king + 1, progress: 0 };
  checkQuestState(game);
  assert.equal(getActiveQuest(game).id, 'q_gate');
  travelTo(game, 'valscura');
  assert.equal(getActiveQuest(game).id, 'q_threats');
  assert.equal(getQuestMobType(game), 'bone_guardian', 'il bersaglio più forte che si può affrontare');

  const { targets } = getActiveQuest(game);
  for (let i = 0; i < targets.ruin_raider + 5; i++) onMobKilled(game, 'ruin_raider');
  assert.equal(game.quest.progress, targets.ruin_raider, 'le uccisioni in eccesso non contano');
  for (let i = 0; i < targets.bone_guardian; i++) onMobKilled(game, 'bone_guardian');
  assert.equal(getQuestMobType(game), null, 'i Cultisti sono ancora troppo forti');
  for (let i = 0; i < targets.shadow_cultist; i++) onMobKilled(game, 'shadow_cultist');
  assert.equal(getActiveQuest(game).id, 'q_lord');
  onMobKilled(game, 'ash_lord');
  assert.equal(getActiveQuest(game).id, 'q_abyss');
  game.hero.level = 25;
  checkQuestState(game);
  assert.ok(game.quest.index > config.QUEST_CHAIN.findIndex((q) => q.id === 'q_abyss'));
});

test('Bestiario: le quattro voci di Valscura con i loro bonus', () => {
  const ids = ['ruin_raider', 'bone_guardian', 'shadow_cultist', 'ash_lord'];
  for (const id of ids) assert.ok(BESTIARY.some((e) => e.id === id), id);
  const game = newGame(24);
  const before = { ...game.hero.stats };
  for (const id of ids) game.bestiary[id] = 1000;
  refill(game);
  assert.ok(game.hero.stats.bossDamage > before.bossDamage);
  assert.ok(game.hero.stats.critDamage > before.critDamage);
});

test('AFK in Valscura: 10 minuti senza errori, morte e ritorno al campo', () => {
  const game = ruins(14);
  toggleAuto(game, true);
  run(game, 300);
  assert.ok(game.kills > 30, `uccisioni: ${game.kills}`);
  damageHero(game, 1e9, game.mobs[0]);
  assert.ok(game.hero.dead);
  run(game, 30, () => !game.hero.dead);
  assert.equal(game.currentZone, 'valscura');
  assert.ok(isInVillage(game, game.hero.x, game.hero.y));
  const kills = game.kills;
  run(game, 300);
  assert.ok(game.kills > kills + 30);
});

test('salvataggio: la zona si ricarica e un save 3B viene convertito con backup unico', () => {
  const game = ruins(14);
  saveGame(game);
  const fresh = newGame(1);
  store.clear();
  saveGame(game);
  assert.ok(loadGame(fresh));
  assert.equal(fresh.currentZone, 'valscura');
  assert.ok(fresh.mobs.some((m) => m.def.id === 'ruin_raider'));

  const data = JSON.parse(store.get('idle_rpg_save_v1'));
  delete data.currentZone;
  data.quest = { index: 9, progress: 3 };
  data.bestiary = { wolf: 12 };
  data.gold = 4321;
  store.clear();
  const old = JSON.stringify(data);
  store.set('idle_rpg_save_v1', old);
  const loaded = newGame(1);
  store.set('idle_rpg_save_v1', old);
  assert.ok(loadGame(loaded));
  assert.equal(loaded.currentZone, 'lightshire');
  assert.equal(loaded.quest.index, config.QUEST_CHAIN.findIndex((q) => q.id === 'q_king') + 1);
  assert.equal(loaded.gold, 4321);
  assert.equal(loaded.bestiary.wolf, 12);
  const backup = store.get('idle_rpg_save_v1_pre4');
  assert.ok(backup);
  store.set('idle_rpg_save_v1', JSON.stringify({ ...data, gold: 1 }));
  loadGame(loaded);
  assert.equal(store.get('idle_rpg_save_v1_pre4'), backup);
});
