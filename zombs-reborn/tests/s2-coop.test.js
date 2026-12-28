// S2 in squadra: Sopravvivenza autorevole, sella condivisa, combo eseguite dal server
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { coopGame, hero, member, step, openField, makeSave } from './helpers-coop.js';
import { restoreRandom, sound } from './helpers3b.js';

const { knockDown, respawnAtCamp } = await import('../src/coop/Revive.js');
const { collectRewards } = await import('../src/coop/CoopRewards.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { buildState } = await import('../src/net/Snapshot.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { RoomSim } = await import('../server/RoomSim.js');
const { REVIVE } = await import('../src/data/config.js');
afterEach(restoreRandom);

function team(specs = [['warrior', 30], ['mage', 30]]) {
  const game = coopGame(specs);
  game.survivalOn = true;
  openField(game);
  game.mobs = [];
  game.packs = [];
  return game;
}

test('il server accende la Sopravvivenza', () => {
  const room = { settings: { difficulty: 'normal', zone: 'lightshire', activity: 'campaign' }, members: new Map(), leader: null };
  assert.equal(new RoomSim(room, { seed: 1 }).game.survivalOn, true);
});

test('rianimato conserva metà; Campo con R azzera; il valore arriva al profilo', () => {
  const game = team();
  const down = member(game, 'h2');
  down.survival = 60;
  game.party.runAs('h2', () => { hero(game, 'h2').hp = 0; hero(game, 'h2').dead = true; knockDown(game, down); });
  step(game, 6, () => game.command('h1', 'REVIVE_HOLD', { target: 'h2' }));
  assert.equal(down.down, null);
  assert.equal(down.survival, 30);
  const reward = collectRewards(down);
  assert.equal(reward.survival, 30);

  game.party.runAs('h2', () => knockDown(game, down));
  down.down.wait = REVIVE.campDelay;
  game.party.runAs('h2', () => assert.ok(respawnAtCamp(game, down)));
  assert.equal(down.survival, 0);
  assert.equal(collectRewards(down).survival, 0);
});

test('UPDATE_HERO con un salvataggio vecchio non riscrive il valore del server', () => {
  const game = team();
  member(game, 'h1').survival = 55;
  const payload = makeSave('warrior', 30, { tweak: (g) => { g.survival = 5; g.skillCombos = [['cleave', 'charge', 'fireball'], ['cleave', 'cleave']]; } });
  assert.ok(game.updateHero('h1', importHero(payload, sound)));
  assert.equal(member(game, 'h1').survival, 55);
  assert.deepEqual(member(game, 'h1').skillCombos, [['cleave', 'charge'], ['cleave']]);
});

test('applyRewards scrive la Sopravvivenza sul profilo, nei limiti', () => {
  const game = team();
  const profile = game;
  game.party.runAs('h1', () => {
    applyRewards(profile, { survival: 900 });
    assert.equal(profile.survival, 100);
  });
});

test('i comandi di combattimento contano come input manuale per la Sopravvivenza', () => {
  const game = team();
  const mage = member(game, 'h2');
  game.time = 100;
  mage.lastManualInput = 0;
  game.command('h2', 'BASIC_TARGET', { x: hero(game, 'h2').x + 40, y: hero(game, 'h2').y });
  assert.equal(mage.lastManualInput, game.time);
  for (const type of ['CAST_SKILL', 'DODGE', 'PARRY', 'CAST_COMBO']) {
    mage.lastManualInput = 0;
    game.command('h2', type, { skillId: 'fireball', index: 0, dx: 0, dy: 0 });
    assert.equal(mage.lastManualInput, game.time, type);
  }
});

test('TOGGLE_MOUNT: la sella arriva negli snapshot di tutti e la schivata la toglie', () => {
  const game = team();
  member(game, 'h1').camp.mounts.owned = ['lightshire'];
  game.command('h1', 'TOGGLE_MOUNT');
  step(game, 0.1);
  assert.equal(hero(game, 'h1').mount, 'lightshire');
  assert.equal(hero(game, 'h2').mount, null);
  assert.equal(buildState(game, member(game, 'h2')).h.h1.mt, 'lightshire');
  game.command('h1', 'DODGE', { dx: 1, dy: 0 });
  step(game, 0.1);
  assert.equal(hero(game, 'h1').mount, null);
});

test('CAST_COMBO: il server esegue la catena che conosce, ignorando indici inventati', () => {
  const game = team();
  member(game, 'h1').skillCombos = [['cleave', 'whirlwind'], []];
  game.command('h1', 'CAST_COMBO', { index: 7 });
  game.command('h1', 'CAST_COMBO', { index: 1 });
  step(game, 0.1);
  assert.equal(member(game, 'h1').skillCd.cleave, 0);
  game.command('h1', 'CAST_COMBO', { index: 0 });
  step(game, 0.6);
  assert.ok(member(game, 'h1').skillCd.cleave > 0 && member(game, 'h1').skillCd.whirlwind > 0);
});
