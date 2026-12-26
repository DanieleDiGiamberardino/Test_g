// S3A.3: Baule sul percorso, Baule del Tesoro col Guardiano, Sigilli solo alla vittoria, Santuari
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config } from './helpers3b.js';
import { referenceGame, DT } from './helpers-tappa3.js';

const { enterDungeon, abandonDungeon } = await import('../src/game/DungeonSystem.js');
const { openChest, useShrine, updateChests, updateShrine } = await import('../src/game/DungeonInteract.js');
const { findTarget, interactNearby } = await import('../src/game/InteractionSystem.js');
const { loadAccount } = await import('../src/game/AccountStore.js');
const { hasBuff, updateBuffs } = await import('../src/game/BuffSystem.js');
const { SHRINES, SHRINE_IDS, SHRINE_DURATION } = await import('../src/data/dungeonInteractables.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const { EXPEDITION_BY_ID: EXP } = config;

function inDungeon(id = 'crypt') {
  const game = referenceGame(EXP[id], 2, 3);
  assert.ok(enterDungeon(game, id));
  return game;
}

const chest = (game, kind) => game.dungeon.chests.find((c) => c.kind === kind);
const stand = (game, at) => Object.assign(game.hero, { x: at.x, y: at.y });
const guardian = (game) => game.mobs.find((m) => m.def.guardian);
const sigilsNow = () => { const holder = {}; loadAccount(holder); return holder.camp.sigils; };

test('il Baule sul percorso si apre con [E] o col clic e paga subito una sola volta', () => {
  const game = inDungeon();
  const plain = chest(game, 'ordinary');
  assert.equal(findTarget(game, plain.x, plain.y).kind, 'chest');
  stand(game, plain);
  const { gold, fragments } = game;
  assert.ok(interactNearby(game));
  assert.ok(plain.open && game.gold > gold && game.fragments > fragments);
  const after = game.gold;
  assert.equal(openChest(game, plain), false);
  assert.equal(interactNearby(game), false);
  assert.equal(game.gold, after);
});

test('il Tesoro resta chiuso finché vive il Guardiano Élite; poi dà un pezzo Raro o migliore', () => {
  const game = inDungeon();
  const treasure = chest(game, 'treasure');
  const boss = guardian(game);
  assert.ok(boss && boss.def.elite.length && boss.room === treasure.room);
  assert.equal(openChest(game, treasure), false);
  assert.equal(treasure.open, false);
  boss.dead = true;
  updateChests(game);
  const owned = game.inventory.length;
  assert.ok(openChest(game, treasure));
  assert.equal(game.inventory.length, owned + 1);
  assert.notEqual(game.inventory.at(-1).rarity, 'common');
  assert.ok(game.dungeon.chestSigils >= 2 && game.dungeon.chestSigils <= 4);
});

test('i Sigilli del Tesoro arrivano solo con la vittoria e compaiono nel Riepilogo', () => {
  const lose = inDungeon();
  chest(lose, 'treasure').locked = false;
  openChest(lose, chest(lose, 'treasure'));
  const before = sigilsNow();
  const kept = lose.inventory.length;
  abandonDungeon(lose);
  assert.equal(sigilsNow(), before);
  assert.equal(lose.inventory.length, kept, 'il pezzo del Baule resta');

  resetWorld();
  const win = inDungeon();
  chest(win, 'treasure').locked = false;
  openChest(win, chest(win, 'treasure'));
  const sigils = win.dungeon.chestSigils;
  const start = sigilsNow();
  win.dungeon.boss = true;
  win.mobs.length = 0;
  win.update(DT);
  assert.equal(win.dungeon, null);
  assert.equal(sigilsNow(), start + sigils);
  assert.equal(win.dungeonSummary.totals.sigils, sigils);
});

test('il Santuario è a sorte, si usa una volta e il suo effetto non si accumula né resta', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 30 && seen.size < SHRINE_IDS.length; seed++) {
    resetWorld();
    const game = referenceGame(EXP.crypt, 2, seed);
    enterDungeon(game, 'crypt');
    seen.add(game.dungeon.shrine.id);
  }
  assert.equal(seen.size, SHRINE_IDS.length);

  for (const id of SHRINE_IDS) {
    resetWorld();
    const game = inDungeon();
    game.dungeon.shrine.id = id;
    const base = { ...game.hero.stats };
    assert.ok(useShrine(game));
    assert.ok(hasBuff(game, `shrine_${id}`));
    assert.equal(useShrine(game), false);
    const s = game.hero.stats;
    if (id === 'fury') assert.ok(s.attackCooldown < base.attackCooldown && s.crit > base.crit);
    if (id === 'wind') assert.ok(s.speed > base.speed && s.cooldownMult < base.cooldownMult);
    if (id === 'aegis') {
      assert.equal(game.hero.shield, Math.round(s.maxHp * SHRINES.aegis.shieldPct));
      game.hero.hp = s.maxHp / 2;
      updateShrine(game, 1);
      assert.ok(game.hero.hp > s.maxHp / 2);
    }
    updateBuffs(game, SHRINE_DURATION + 1);
    assert.equal(hasBuff(game, `shrine_${id}`), false);
    assert.equal(game.hero.stats.speed, base.speed);
  }
});

test('l’AFK apre il Baule sul percorso e non entra nell’alcova', () => {
  const game = inDungeon();
  const d = game.dungeon;
  game.auto.enabled = true;
  for (let i = 0; game.dungeon && i < 200 * 60; i++) game.update(DT);
  assert.ok(d.chests[0].open, 'baule aperto');
  assert.equal(d.chests[1].open, false);
  assert.ok(game.dungeonClears.crypt, 'spedizione completata');
});
