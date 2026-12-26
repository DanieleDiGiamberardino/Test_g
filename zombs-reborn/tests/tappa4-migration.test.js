import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, saveGame, loadGame } from './helpers3b.js';

const { exportSave, importSave, validateImport } = await import('../src/game/SaveTransfer.js');
const { CAMP_KEY, readAccount, updateAccount, emptyAccount } = await import('../src/game/AccountStore.js');
const { milestoneState } = await import('../src/game/MilestoneSystem.js');
const { sanitizeHeroExtras } = await import('../src/game/MigrationTappa4.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const KEY = 'idle_rpg_save_v1';

// Un salvataggio della Tappa 3: senza i campi della Tappa 4, con le vecchie quest avanzate
function oldSave(game) {
  saveGame(game);
  const data = JSON.parse(store.get(KEY));
  for (const field of ['milestones', 'bounties', 'warmth', 'syncMax', 'threat']) delete data[field];
  data.schema = 11;
  data.quest = { index: 99, progress: 0 };
  store.set(KEY, JSON.stringify(data));
  store.delete(CAMP_KEY);
  return data;
}

test('un salvataggio della Tappa 3 si converte con backup e senza ripetere l’XP', () => {
  const game = newGame(24);
  const { xp, level } = oldSave(game).hero;
  assert.ok(loadGame(game));
  assert.ok(store.has(`${KEY}_pre_t4`));
  assert.equal(game.hero.level, level);
  assert.equal(game.hero.xp, xp);
  assert.equal(milestoneState(game, 'm_king'), 'claimable');
  assert.ok(game.milestones.seen.noxp_m_king);
  assert.equal(game.bounties.active.length, 3);
  assert.equal(game.warmth, 0);
  assert.deepEqual(game.camp, emptyAccount());
  const backup = store.get(`${KEY}_pre_t4`);
  saveGame(game);
  loadGame(game);
  assert.equal(store.get(`${KEY}_pre_t4`), backup, 'il backup si scrive una volta sola');
});

test('il Campo Base viaggia con Export e Import', () => {
  const game = newGame(20);
  updateAccount((a) => { a.sigils = 77; a.stations.forge = 3; a.blessings[1] = 'fury'; });
  game.warmth = 250;
  const { json } = exportSave(game);
  store.clear();
  assert.ok(importSave(json).ok);
  assert.equal(readAccount().sigils, 77);
  assert.equal(readAccount().stations.forge, 3);
  assert.equal(readAccount().blessings[1], 'fury');
  assert.equal(JSON.parse(store.get(KEY)).warmth, 250);
});

test('file senza Campo si accettano; un Campo manomesso viene rifiutato senza scrivere', () => {
  const game = newGame(20);
  updateAccount((a) => { a.sigils = 5; });
  const file = JSON.parse(exportSave(game).json);
  delete file.camp;
  assert.ok(importSave(JSON.stringify(file)).ok);
  assert.equal(readAccount().sigils, 5, 'il Campo attuale resta');
  const before = [...store];
  for (const camp of [{ sigils: -1 }, { ...emptyAccount(), stations: { fire: 9 } }, 'x', []]) {
    assert.equal(validateImport(JSON.stringify({ ...file, camp })).ok, false, JSON.stringify(camp));
    assert.equal(importSave(JSON.stringify({ ...file, camp })).ok, false);
  }
  assert.deepEqual([...store], before);
});

test('un Campo illeggibile non viene sovrascritto', () => {
  newGame(20);
  store.set(CAMP_KEY, '{rotto');
  assert.equal(readAccount(), null);
  assert.equal(updateAccount((a) => { a.sigils += 1; }), null);
  assert.equal(store.get(CAMP_KEY), '{rotto');
});

test('dati corrotti della Tappa 4 vengono ripuliti', () => {
  const extras = sanitizeHeroExtras({
    milestones: { done: { m_king: true, m_lord: 'sì' }, claimed: null },
    bounties: { active: [{ id: 'b_slayer', progress: -4 }, 7, null], points: 'molti' },
    warmth: 1e9, syncMax: 'true', threat: { lightshire: 500 },
  });
  assert.deepEqual(extras.milestones.done, { m_king: true });
  assert.deepEqual(extras.bounties.active, [{ id: 'b_slayer', progress: 0 }]);
  assert.equal(extras.bounties.points, 0);
  assert.equal(extras.warmth, 600);
  assert.equal(extras.syncMax, false);
  assert.equal(extras.threat.lightshire, 100);
});
