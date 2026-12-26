// S3A.3 in squadra: Bauli e Santuario valgono per tutti, li decide il server, il client li vede
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom } from './helpers3b.js';
import { coopGame, member, step, match } from './helpers-coop.js';

beforeEach(resetWorld);
afterEach(restoreRandom);

const chest = (game, kind) => game.dungeon.chests.find((c) => c.kind === kind);
const members = (game) => [...game.party.members.values()];

function raid() {
  const game = coopGame([['warrior', 30], ['cleric', 30]]);
  assert.ok(game.startDungeon('crypt'));
  for (const m of members(game)) m.hero.guard = 1e9;
  return game;
}

// Sala ripulita: i Bauli si aprono solo così
function clear(game, room) {
  game.dungeon.rooms[room].active = true;
  for (let i = 0; i < 6; i++) {
    for (const m of game.mobs) if (m.room === room) m.dead = true;
    step(game, 0.05);
  }
  assert.ok(game.dungeon.rooms[room].cleared);
}

test('il tasto E di un eroe apre il Baule per tutta la squadra; il Santuario benedice tutti', () => {
  const game = raid();
  const plain = chest(game, 'ordinary');
  Object.assign(member(game, 'h2').hero, { x: plain.x, y: plain.y });
  game.command('h2', 'INTERACT_DUNGEON', {});
  assert.equal(plain.open, false, 'sala ancora piena');
  clear(game, plain.room);
  Object.assign(member(game, 'h2').hero, { x: plain.x, y: plain.y });
  const gold = members(game).map((m) => game.party.runAs(m.id, () => game.gold));
  game.command('h2', 'INTERACT_DUNGEON', {});
  assert.ok(plain.open);
  members(game).forEach((m, i) => game.party.runAs(m.id, () => {
    assert.equal(game.gold, gold[i], m.id);
    assert.ok(game.sack.gold > 0, m.id);
  }));

  const { shrine } = game.dungeon;
  Object.assign(member(game, 'h1').hero, { x: shrine.x, y: shrine.y });
  game.command('h1', 'INTERACT_DUNGEON', {});
  assert.ok(shrine.used);
  for (const m of members(game)) game.party.runAs(m.id, () => assert.ok(game.buffs[`shrine_${shrine.id}`], m.id));
});

test('il Tesoro dà un pezzo a ciascuno e i Sigilli a tutti solo alla vittoria', () => {
  const game = raid();
  const treasure = chest(game, 'treasure');
  clear(game, treasure.room);
  Object.assign(member(game, 'h1').hero, { x: treasure.x, y: treasure.y });
  const items = members(game).map((m) => m.out.items.length);
  game.command('h1', 'INTERACT_DUNGEON', {});
  assert.ok(treasure.open);
  members(game).forEach((m, i) => {
    assert.equal(m.out.items.length, items[i], m.id);
    assert.equal(m.sack.items.length, 1, m.id);
  });
  const won = members(game).map((m) => m.sack.items[0].uid);
  const sigils = game.dungeon.chestSigils;
  assert.ok(sigils >= 2);
  for (const m of members(game)) assert.equal(m.out.sigils || 0, 0);
  game.dungeon.boss = true;
  game.mobs.length = 0;
  step(game, 0.05);
  for (const m of members(game)) {
    assert.ok(m.out.sigils >= sigils, m.id);
    assert.equal(m.out.summary.totals.sigils, sigils);
    assert.ok(m.out.items.some(({ item }) => item.uid === won[members(game).indexOf(m)]), 'il pezzo del sacco arriva');
    assert.equal(m.sack, null);
  }
});

test('in rete: il client vede Bauli, Santuario e Guardiano; l’apertura passa dal server', () => {
  const { game, players, play } = match([['warrior', 30], ['cleric', 30]]);
  const [first] = players;
  const view = () => first.session.view;
  assert.ok(game.dungeon && view().dungeon);
  assert.deepEqual(view().dungeon.chests, game.dungeon.chests);
  assert.deepEqual(view().dungeon.shrine, game.dungeon.shrine);
  assert.ok(view().mobs.some((m) => m.def.guardian));
  const plain = chest(game, 'ordinary');
  for (const m of members(game)) Object.assign(m.hero, { x: plain.x, y: plain.y, guard: 1e9 });
  clear(game, plain.room);
  for (const m of members(game)) Object.assign(m.hero, { x: plain.x, y: plain.y, guard: 1e9 });
  play(300);
  first.session.command('INTERACT_DUNGEON', {});
  play(600);
  assert.ok(plain.open);
  assert.equal(view().dungeon.chests[0].open, true);
  assert.ok(view().sack.gold > 0);
  assert.equal(view().toasts.filter((t) => t.sub === 'Nel sacco: riscatti alla vittoria').length, 1);
});
