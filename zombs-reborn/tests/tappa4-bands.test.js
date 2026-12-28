import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, saveGame, loadGame, store, config } from './helpers3b.js';

const {
  setDifficulty, areaLevels, zoneLevels, riskOf, isDifficultyUnlocked, toggleSyncMax,
} = await import('../src/game/DifficultySystem.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { readAccount } = await import('../src/game/AccountStore.js');
const { ZONES } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function at(level, difficulty) {
  const game = newGame(level);
  game.bestiary.ash_lord = 1;
  game.dungeonClears.citadel = 1;
  assert.ok(setDifficulty(game, difficulty), difficulty);
  return game;
}

test('le fasce sono fisse per zona: non seguono il livello dell’eroe', () => {
  const expected = {
    normal: [[1, 7], [7, 13]], heroic: [[30, 32], [32, 34]], nightmare: [[41, 44], [45, 48]], torment: [[61, 64], [65, 68]],
  };
  for (const [id, [light, vals]] of Object.entries(expected)) {
    for (const level of [61, 80]) {
      const game = id === 'normal' ? newGame(level) : at(level, id);
      assert.deepEqual(zoneLevels(game, ZONES.lightshire), light, id);
      assert.deepEqual(zoneLevels(game, ZONES.valscura), vals, id);
      for (const zone of [ZONES.lightshire, ZONES.valscura]) {
        const boss = zone.spawns.find((s) => config.ENEMY_TYPES[s.type].isBoss);
        assert.equal(areaLevels(game, boss)[0], zoneLevels(game, zone)[1], 'il Boss sta al tetto');
        const field = zone.spawns.filter((s) => s !== boss)
          .sort((a, b) => Math.hypot(a.x - zone.village.x, a.y - zone.village.y) - Math.hypot(b.x - zone.village.x, b.y - zone.village.y));
        if (id !== 'normal') field.reduce((prev, s) => { assert.ok(areaLevels(game, s)[0] >= prev, s.id); return areaLevels(game, s)[0]; }, 0);
      }
    }
  }
});

test('Sincronizza Lv. 80: solo in Tormento al cap, scala Lightshire e sopravvive al ricaricamento', () => {
  assert.equal(toggleSyncMax(at(79, 'torment')), false);
  assert.equal(toggleSyncMax(at(80, 'nightmare')), false);
  const game = at(80, 'torment');
  assert.ok(toggleSyncMax(game));
  assert.deepEqual(zoneLevels(game, ZONES.lightshire), [80, 80]);
  assert.deepEqual(zoneLevels(game, ZONES.valscura), [65, 68]);
  assert.ok(game.mobs.every((m) => m.def.level === 80));
  saveGame(game);
  assert.ok(loadGame(game));
  assert.ok(game.syncMax && game.mobs.every((m) => m.def.level === 80));
});

test('sblocco account: un alt accede dal livello minimo della fascia (Eroica dal 25)', () => {
  const game = newGame(60);
  saveGame(game);
  assert.deepEqual(readAccount().unlocked, ['heroic', 'nightmare', 'torment']);
  const account = readAccount();
  for (const [id, floor] of [['heroic', 25], ['nightmare', 41], ['torment', 61]]) {
    assert.equal(isDifficultyUnlocked({ level: floor - 1, account }, id), id === 'heroic' ? false : floor - 1 >= { nightmare: 45, torment: 60 }[id], id);
    assert.ok(isDifficultyUnlocked({ level: floor, account }, id), id);
  }
  assert.equal(isDifficultyUnlocked({ level: 41 }, 'nightmare'), false, 'senza account non basta');
  assert.ok(store.has('idle_rpg_camp_v1'));
});

test('indicatore di rischio e viaggio con la fascia vera', () => {
  assert.equal(riskOf(25, [33, 34]), 'danger');
  assert.equal(riskOf(31, [33, 34]), 'ideal');
  assert.equal(riskOf(39, [33, 34]), 'easy');
  const game = at(61, 'torment');
  assert.ok(travelTo(game, 'valscura'));
  assert.equal(game.lastBanner.eyebrow, 'LIVELLO CONSIGLIATO 65–68');
});
