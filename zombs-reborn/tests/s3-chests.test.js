// S3A.3: Baule sul percorso, Baule del Tesoro col Guardiano, Sigilli solo alla vittoria, Santuari
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config, saveGame } from './helpers3b.js';
import { referenceGame, DT } from './helpers-tappa3.js';

const { enterDungeon, abandonDungeon } = await import('../src/game/DungeonSystem.js');
const { openChest, useShrine, updateChests, updateShrine } = await import('../src/game/DungeonInteract.js');
const { updateRooms } = await import('../src/game/DungeonRooms.js');
const { Save } = await import('../src/core/Save.js');
const { sackText } = await import('../src/ui/DungeonHud.js');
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

// Vittoria immediata: Boss e rinforzi spariti
function victory(game) {
  game.dungeon.boss = true;
  game.mobs.length = 0;
  game.update(DT);
  assert.equal(game.dungeon, null);
}

// Le sale di quel Baule ripulite davvero: nemici morti e stato aggiornato dal gioco
function clearRoom(game, room) {
  game.dungeon.rooms[room].active = true;
  for (let i = 0; i < 10 && !game.dungeon.rooms[room].cleared; i++) {
    for (const m of game.mobs) if (m.room === room) m.dead = true;
    updateRooms(game);
  }
  updateChests(game);
}

test('a sala non ripulita i Bauli restano chiusi, a mano e in AFK', () => {
  for (const id of ['crypt', 'den', 'forge', 'citadel', 'throne']) {
    const game = inDungeon(id);
    for (const c of game.dungeon.chests) {
      stand(game, c);
      updateChests(game);
      game.auto.enabled = true;
      updateChests(game);
      game.auto.enabled = false;
      const empty = !game.mobs.some((m) => m.room === c.room) && !game.dungeon.rooms[c.room].queue.length;
      assert.equal(empty, false, `${id}: il ${c.kind} sta in una sala con nemici`);
      interactNearby(game);
      assert.equal(c.open, false, `${id} ${c.kind}`);
    }
    assert.equal(game.sack, null);
  }
});

test('il Baule sul percorso si apre una volta a sala ripulita e paga solo alla vittoria', () => {
  const game = inDungeon();
  const plain = chest(game, 'ordinary');
  clearRoom(game, plain.room);
  assert.equal(findTarget(game, plain.x, plain.y).kind, 'chest');
  stand(game, plain);
  const { gold, fragments } = game;
  assert.ok(interactNearby(game));
  assert.ok(plain.open);
  assert.deepEqual([game.gold, game.fragments], [gold, fragments], 'niente subito');
  assert.equal(game.toasts.at(-1).sub, 'Nel sacco: riscatti alla vittoria');
  const { sack } = game;
  assert.equal(sackText(sack), `Nel sacco: ${sack.gold} Oro • ${sack.fragments} ◆`);
  assert.equal(openChest(game, plain), false);
  assert.equal(interactNearby(game), false);
  victory(game);
  const { totals } = game.dungeonSummary;
  assert.equal(game.sack, null);
  assert.equal(game.gold - gold, totals.gold);
  assert.ok(totals.gold > sack.gold && totals.fragments > sack.fragments, 'il Riepilogo somma sacco e vittoria');
});

test('il Tesoro resta chiuso finché vive il Guardiano Élite; poi dà un pezzo Raro o migliore', () => {
  const game = inDungeon();
  const treasure = chest(game, 'treasure');
  const boss = guardian(game);
  assert.ok(boss && boss.def.elite.length && boss.room === treasure.room);
  assert.equal(openChest(game, treasure), false);
  assert.equal(treasure.open, false);
  clearRoom(game, treasure.room);
  assert.ok(boss.dead);
  const owned = game.inventory.length;
  assert.ok(openChest(game, treasure));
  assert.equal(game.inventory.length, owned, 'il pezzo è nel sacco');
  const [item] = game.sack.items;
  assert.notEqual(item.rarity, 'common');
  assert.match(sackText(game.sack), /1 oggetto • Sigilli$/);
  assert.ok(game.dungeon.chestSigils >= 2 && game.dungeon.chestSigils <= 4);
  victory(game);
  assert.ok(game.inventory.some((i) => i.uid === item.uid) || game.dungeonSummary.drops.some((d) => d.item.uid === item.uid && d.salvaged));
});

test('abbandono, morte e tempo scaduto perdono il sacco; i Sigilli arrivano solo con la vittoria', () => {
  const ways = {
    abbandono: abandonDungeon,
    morte: (game) => { Object.assign(game.hero, { dead: true, respawnTimer: 9 }); game.update(DT); },
    tempo: (game) => { game.dungeon.time = 0; game.update(DT); },
  };
  for (const [name, quit] of Object.entries(ways)) {
    resetWorld();
    const lose = inDungeon();
    chest(lose, 'treasure').locked = false;
    const before = [lose.gold, lose.fragments, lose.inventory.length, sigilsNow()];
    openChest(lose, chest(lose, 'treasure'));
    assert.ok(lose.sack.gold > 0);
    quit(lose);
    assert.equal(lose.dungeon, null, name);
    assert.deepEqual([lose.gold, lose.fragments, lose.inventory.length, sigilsNow()], before, name);
    assert.equal(lose.sack, null);
    assert.equal(lose.lastBanner.sub, 'Bottino del sacco perduto');
  }

  resetWorld();
  const win = inDungeon();
  chest(win, 'treasure').locked = false;
  openChest(win, chest(win, 'treasure'));
  const sigils = win.dungeon.chestSigils;
  const start = sigilsNow();
  victory(win);
  assert.equal(sigilsNow(), start + sigils);
  assert.equal(win.dungeonSummary.totals.sigils, sigils);
});

test('abbandonare non cura: si esce con la vita con cui si era entrati', () => {
  const game = referenceGame(EXP.crypt, 2, 3);
  game.hero.hp = game.hero.stats.maxHp * 0.1;
  enterDungeon(game, 'crypt');
  assert.equal(game.hero.hp, game.hero.stats.maxHp);
  saveGame(game);
  assert.ok(Save.load(1).hero.hp < game.hero.stats.maxHp * 0.11, 'nemmeno ricaricando la pagina');
  abandonDungeon(game);
  assert.ok(Math.abs(game.hero.hp / game.hero.stats.maxHp - 0.1) < 0.01);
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
