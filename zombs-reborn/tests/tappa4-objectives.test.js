import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, refill, damageMob, damageHero, saveGame, loadGame, config } from './helpers3b.js';

const { getXpForLevel } = config;
const { MILESTONES } = await import('../src/data/milestones.js');
const { refreshMilestones, claimMilestone, milestoneState, milestoneXp } = await import('../src/game/MilestoneSystem.js');
const { fillBounties, claimBounty, openChest, chestsReady, chestProgress, isOffered } = await import('../src/game/BountySystem.js');
const { BOUNTIES, BOUNTY_BY_ID } = await import('../src/data/bounties.js');
const { startDodge, checkPerfectDodge } = await import('../src/game/DodgeSystem.js');
const { emitCombatEvent } = await import('../src/game/CombatEvents.js');
const { readAccount } = await import('../src/game/AccountStore.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

test('le Pietre Miliari: prima i Boss nell’ordine delle regioni, XP mai oltre un livello', () => {
  assert.equal(MILESTONES.length, 14);
  assert.deepEqual(MILESTONES.slice(0, 6).map((m) => m.id), ['m_king', 'm_lord', 'm_dune', 'm_frost', 'm_obsidian', 'm_heroic']);
  // Col Falò al massimo (+20%), a qualunque livello e in qualunque ordine si riscatti
  for (const m of MILESTONES) {
    assert.equal(m.rewards.xp, undefined, m.id);
    for (let level = 1; level < 80; level++) {
      const game = { hero: { level }, milestones: { seen: {} } };
      assert.ok(milestoneXp(game, m) * 1.2 < getXpForLevel(level), `${m.id} al Lv. ${level}`);
      assert.equal(milestoneXp({ ...game, milestones: { seen: { [`noxp_${m.id}`]: true } } }, m), 0);
    }
  }
});

test('si completano dai fatti di gioco e si riscattano una volta sola', () => {
  const game = newGame(12);
  refreshMilestones(game);
  assert.equal(milestoneState(game, 'm_king'), 'open');
  game.bestiary.ratkin_king = 1;
  game.enhance.weapon = 5;
  refreshMilestones(game);
  for (const id of ['m_king', 'm_awaken']) assert.equal(milestoneState(game, id), 'claimable', id);
  const { gold, xp } = game.hero;
  const bag = game.gold;
  assert.ok(claimMilestone(game, 'm_king'));
  assert.equal(game.gold, bag + 400);
  assert.equal(game.camp.sigils, 5);
  assert.equal(readAccount().sigils, 5);
  assert.ok(game.relicSeen && game.inventory.some((i) => i.slot === 'relic'), 'prima Reliquia garantita');
  assert.equal(claimMilestone(game, 'm_king'), false);
  assert.equal(game.gold, bag + 400);
});

test('la Maestria richiede una Schivata Perfetta o una Parata in Spedizione', () => {
  const game = newGame(30);
  emitCombatEvent(game, 'perfectDodge');
  assert.equal(milestoneState(game, 'm_mastery'), 'open');
  game.dungeon = { metrics: {} };
  emitCombatEvent(game, 'parry', { manual: false });
  assert.equal(milestoneState(game, 'm_mastery'), 'open', 'la parata automatica non conta');
  emitCombatEvent(game, 'parry', { manual: true });
  assert.equal(milestoneState(game, 'm_mastery'), 'claimable');
});

const only = (game, id) => { game.bounties.active = [{ id, progress: 0 }]; return game.bounties.active[0]; };

test('Taglie: tre diverse, filtrate su livello e difficoltà', () => {
  const low = newGame(1);
  fillBounties(low);
  assert.ok(low.bounties.active.every((b) => !BOUNTY_BY_ID[b.id].needs.level && !BOUNTY_BY_ID[b.id].needs.difficulty));
  const high = newGame(70);
  high.bounties.active = [];
  fillBounties(high);
  assert.equal(high.bounties.active.length, 3);
  assert.equal(new Set(high.bounties.active.map((b) => b.id)).size, 3);
  assert.equal(isOffered(low, BOUNTY_BY_ID.b_obelisk), false);
  assert.ok(isOffered(high, BOUNTY_BY_ID.b_obelisk));
  assert.ok(BOUNTIES.every((b) => [1, 2].includes(b.points)));
});

test('Schivata Perfetta e Parata fanno avanzare le Taglie; il Manichino no', () => {
  const game = newGame(30);
  const dodge = only(game, 'b_reflex');
  startDodge(game, { dx: 1, dy: 0 });
  checkPerfectDodge(game, {}, () => true);
  game.hero.dodge.f = game.hero.dodge.startup + 1;
  game.dodgeState.icd = 0;
  checkPerfectDodge(game, {}, () => true);
  assert.ok(dodge.progress >= 1);
  const before = dodge.progress;
  game.dodgeState.icd = 0;
  checkPerfectDodge(game, { harmless: true }, () => true);
  assert.equal(dodge.progress, before, 'il preavviso innocuo non conta');

  const parry = only(game, 'b_parry');
  refill(game);
  game.hero.dodge = null;
  game.hero.parry = { id: 'x', time: 1, window: 1, block: 0.5, counter: { mult: 0 }, stagger: 0, power: 1, manual: true };
  damageHero(game, 50, game.mobs[0]);
  assert.equal(parry.progress, 1);
});

test('riscatto: Punti, Oro e Sigilli; ogni 5 punti il Forziere dà 1 cassa su 3', () => {
  for (const choice of ['gear', 'riches', 'relic']) {
    resetWorld();
    const game = newGame(30);
    for (let i = 0; i < 3; i++) {
      const entry = only(game, 'b_boss');
      assert.equal(claimBounty(game, 'b_boss'), false, 'incompleta');
      entry.progress = 2;
      assert.ok(claimBounty(game, 'b_boss'));
      assert.equal(game.bounties.active.length, 3, 'subito rimpiazzata');
    }
    assert.equal(game.bounties.points, 6);
    assert.equal(chestsReady(game), 1);
    const before = { gold: game.gold, sigils: game.camp.sigils, bag: game.inventory.length };
    assert.ok(openChest(game, choice));
    assert.equal(chestsReady(game), 0);
    assert.equal(chestProgress(game), 1);
    if (choice === 'gear') assert.equal(game.inventory.length, before.bag + 1);
    if (choice === 'riches') assert.ok(game.gold > before.gold);
    if (choice === 'relic') assert.ok(game.camp.sigils > before.sigils);
    assert.equal(openChest(game, choice), false);
  }
});

test('le uccisioni contano, e Taglie e tappe sopravvivono al ricaricamento', () => {
  const game = newGame(12);
  const entry = only(game, 'b_slayer');
  damageMob(game, game.mobs.find((m) => !m.def.isBoss), 1e9);
  assert.equal(entry.progress, 1);
  game.bestiary.ratkin_king = 1;
  refreshMilestones(game);
  claimMilestone(game, 'm_king');
  fillBounties(game);
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.bounties.active.find((b) => b.id === 'b_slayer').progress, 1);
  assert.equal(milestoneState(game, 'm_king'), 'claimed');
  assert.ok(store.size && config);
});

test('migrazione: vecchie quest completate diventano tappe riscattabili senza doppio XP', () => {
  const game = newGame(20);
  saveGame(game);
  const data = JSON.parse(store.get('idle_rpg_save_v1'));
  delete data.milestones;
  delete data.bounties;
  Object.assign(data, { schema: 11, quest: { index: 8, progress: 0 }, lastSavedAt: Date.now() });
  store.set('idle_rpg_save_v1', JSON.stringify(data));
  assert.ok(loadGame(game));
  assert.ok(store.has('idle_rpg_save_v1_pre_t4'));
  for (const id of ['m_king', 'm_lord']) assert.equal(milestoneState(game, id), 'claimable', id);
  const { xp, level } = game.hero;
  assert.ok(claimMilestone(game, 'm_lord'));
  assert.deepEqual([game.hero.xp, game.hero.level], [xp, level]);
  assert.equal(game.quest.index, 8, 'lo storico resta');
  assert.equal(game.bounties.active.length, 3);
});
