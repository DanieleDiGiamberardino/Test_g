// Tappa 3: Active contro AFK, Maestria, determinismo, premi persistiti, Loot Feed e salvataggi
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, damageMob, run, config } from './helpers3b.js';
import { referenceGame, playDungeon, DT } from './helpers-tappa3.js';

const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { pushCommand } = await import('../src/game/CommandQueue.js');
const { advance } = await import('../src/game/FixedStep.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { exportSave, validateImport } = await import('../src/game/SaveTransfer.js');
const { pushCurrency, pushItem, holdEntry, updateLootFeed } = await import('../src/game/LootFeedSystem.js');
const { earnedMastery, createRunMetrics } = await import('../src/game/RunMetrics.js');
const { createItem } = await import('../src/game/LootSystem.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const { EXPEDITIONS, EXPEDITION_BY_ID: EXP } = config;
const SEEDS = Array.from({ length: 12 }, (_, i) => 500 + i);
const SAMPLE = ['crypt', 'citadel', 'throne'];
const runs = (id, ratio, mode) => SEEDS.map((s) => playDungeon(EXP[id], ratio, s, mode));
const winRate = (list) => list.filter((r) => r.won).length / list.length;
const meanTime = (list) => { const w = list.filter((r) => r.won); return w.reduce((a, r) => a + r.time, 0) / w.length; };

test('soglie di Potenza consigliata sulle 10 spedizioni', () => {
  for (const e of EXPEDITIONS) {
    const raw = 4500 * 1.12 ** (e.level - 30) * (e.mode === 'team' ? 1.08 : 1);
    assert.equal(e.recommendedCp, Math.round(raw / 50) * 50, e.id);
  }
});

test('a mano si vince all’80%; in AFK si rischia a pari Potenza e si è al sicuro al 115%', () => {
  for (const id of SAMPLE) {
    assert.ok(winRate(runs(id, 0.8, 'manual')) >= 0.9, `${id}: manuale 80%`);
    const par = winRate(runs(id, 1, 'afk'));
    assert.ok(par > 0.08 && par < 0.67, `${id}: AFK a pari Potenza ${par}`);
    const safe = runs(id, 1.15, 'afk');
    assert.ok(winRate(safe) >= 0.85, `${id}: AFK al 115%`);
    const manual = runs(id, 1.15, 'manual');
    assert.ok(meanTime(manual) <= meanTime(safe) * 0.82, `${id}: ${meanTime(manual)} contro ${meanTime(safe)}`);
    for (const r of safe) assert.equal(r.metrics.perfectDodges + r.metrics.interrupts, 0, 'l’AFK non schiva né interrompe');
  }
});

test('Maestria: conta l’intera spedizione, spegnere l’AFK sul finale non basta', () => {
  const good = { ...createRunMetrics(), elapsed: 60, active: 50, perfectDodges: 3, interrupts: 1 };
  assert.ok(earnedMastery(good));
  assert.equal(earnedMastery({ ...good, active: 30 }), false);
  assert.equal(earnedMastery({ ...good, perfectDodges: 2 }), false);
  assert.equal(earnedMastery({ ...good, interrupts: 0 }), false);

  const game = referenceGame(EXP.crypt, 2, 1);
  assert.ok(enterDungeon(game, 'crypt'));
  toggleAuto(game, true);
  run(game, 30);
  toggleAuto(game, false);
  game.lastManualInput = game.time;
  Object.assign(game.dungeon.metrics, { perfectDodges: 5, interrupts: 3 });
  run(game, 3);
  assert.equal(earnedMastery(game.dungeon.metrics), false);
});

// Vince subito, con le misure volute
function win(game, id, metrics = {}) {
  assert.ok(enterDungeon(game, id));
  while (game.dungeon) {
    Object.assign(game.dungeon.metrics, metrics);
    for (const m of game.mobs) damageMob(game, m, 1e15, { silent: true });
    game.update(DT);
  }
}

test('premi scritti prima del Riepilogo; Maestria +25% e un drop in più', () => {
  const plain = referenceGame(EXP.crypt, 1.2, 1);
  win(plain, 'crypt');
  const base = plain.dungeonSummary;
  assert.equal(base.won, true);
  assert.equal(base.mastery, false);

  const game = referenceGame(EXP.crypt, 1.2, 1);
  let checked = false;
  game.onHudUpdate = (g) => {
    if (!g.dungeonSummary || checked) return;
    checked = true;
    const saved = JSON.parse(store.get('idle_rpg_save_v1'));
    assert.equal(saved.gold, g.gold);
    const uids = new Set([...saved.inventory, ...saved.groundLoot].map((i) => i.uid));
    for (const d of g.dungeonSummary.drops) assert.ok(d.salvaged || uids.has(d.item.uid));
  };
  win(game, 'crypt', { elapsed: 100, active: 95, perfectDodges: 3, interrupts: 1 });
  assert.ok(checked);
  const s = game.dungeonSummary;
  assert.ok(s.mastery);
  assert.equal(s.totals.gold, Math.round(base.totals.gold * 1.25));
  const gear = (x) => x.drops.filter((d) => d.item.slot !== 'relic');
  assert.equal(gear(s).length, gear(base).length + 1);
  assert.ok(gear(s).every((d) => ['rare', 'epic', 'legendary'].includes(d.item.rarity)));
  assert.ok(Object.isFrozen(s) && Object.isFrozen(s.drops[0].item));
});

test('zaino pieno di oggetti protetti: i premi protetti restano a terra e sopravvivono al ricaricamento', () => {
  const game = referenceGame(EXP.crypt, 1.2, 1);
  game.inventory = Array.from({ length: config.INVENTORY_SIZE }, () => ({ ...createItem(game, { rarity: 'common' }), locked: true }));
  assert.ok(enterDungeon(game, 'crypt'));
  // Tiri bassi: i premi sono pezzi del Set, quindi protetti
  Math.random = () => 0.01;
  while (game.dungeon) {
    for (const m of game.mobs) damageMob(game, m, 1e15, { silent: true });
    game.update(DT);
  }
  const sets = game.dungeonSummary.drops.filter((d) => d.item.setId).map((d) => d.item.uid);
  assert.ok(sets.length > 0);
  assert.ok(loadGame(game));
  const ground = new Set(game.drops.map((d) => d.item?.uid));
  assert.ok(sets.every((uid) => ground.has(uid)));
});

test('morte in AFK: Ripeti spento, nessuna perdita e diagnosi', () => {
  const game = referenceGame(EXP.crypt, 0.5, 2);
  game.dungeonRepeat = true;
  const before = { level: game.hero.level, equipped: JSON.stringify(game.equipped), bag: game.inventory.length };
  assert.ok(enterDungeon(game, 'crypt'));
  toggleAuto(game, true);
  run(game, 185, () => !game.dungeon);
  const s = game.dungeonSummary;
  assert.equal(s.won, false);
  assert.equal(s.cause.wasAfk, true);
  assert.ok(s.cause.hit.damage > 0 && s.cause.hit.label);
  assert.equal(s.cause.safeCp, Math.round(EXP.crypt.recommendedCp * 1.15));
  assert.equal(game.dungeonRepeat, false);
  assert.equal(game.rerun, null);
  assert.deepEqual({ level: game.hero.level, equipped: JSON.stringify(game.equipped), bag: game.inventory.length }, before);
});

// Stessa partita, frame diversi: AFK più ordini fissati al tick
function replay(nextFrame, ticks = 1500) {
  const game = referenceGame(EXP.citadel, 1.1, 7);
  assert.ok(enterDungeon(game, 'citadel'));
  toggleAuto(game, true);
  for (let t = 60; t < ticks; t += 150) {
    pushCommand(game, 'dodge', { dx: t % 300 ? 1 : -1, dy: 0.4 }, { tick: game.tick + t });
    pushCommand(game, 'cast', { skillId: 'cleave' }, { tick: game.tick + t + 40 });
  }
  const goal = game.tick + ticks;
  const step = game.update.bind(game);
  let snapshot = null;
  game.update = (dt) => {
    step(dt);
    if (game.tick !== goal) return;
    snapshot = JSON.stringify({
      hero: [game.hero.x, game.hero.y, game.hero.hp, game.hero.mana], gold: game.gold, dodge: game.dodgeState,
      mobs: game.mobs.map((m) => [m.x, m.y, m.hp]), telegraphs: game.dungeon?.telegraphs.map((o) => [o.key, o.time]),
      rng: game.dungeon?.rng.state, hitstop: game.hitstopSeq, next: Math.random(),
    });
  };
  while (!snapshot) advance(game, nextFrame());
  return snapshot;
}

test('60Hz, 120Hz e frame irregolari danno lo stesso stato', () => {
  const reference = replay(() => 1 / 60);
  assert.equal(replay(() => 1 / 120), reference);
  let s = 99;
  assert.equal(replay(() => { s = (s * 16807) % 2147483647; return 0.004 + (s % 1000) / 22000; }), reference);
});

test('Loot Feed: valute accorpate entro 2,5s, 5 righe, pausa al passaggio', () => {
  const game = referenceGame(EXP.crypt, 1, 1);
  pushCurrency(game, 'gold', 10);
  updateLootFeed(game, 2);
  pushCurrency(game, 'gold', 5);
  assert.equal(game.lootFeed.entries.length, 1);
  assert.equal(game.lootFeed.entries[0].amount, 15);
  updateLootFeed(game, 3);
  pushCurrency(game, 'gold', 5);
  assert.equal(game.lootFeed.entries.length, 2);
  for (let i = 0; i < 7; i++) pushItem(game, createItem(game, { rarity: i ? 'rare' : 'legendary' }));
  assert.equal(game.lootFeed.entries.length, 5);
  const [first] = game.lootFeed.entries;
  holdEntry(game, first.id, true);
  updateLootFeed(game, 10);
  assert.deepEqual(game.lootFeed.entries.map((e) => e.id), [first.id]);
});

test('salvataggio e trasferimento: nessuno stato transitorio, i 4 slot restano validi', () => {
  const game = referenceGame(EXP.crypt, 1.2, 1);
  win(game, 'crypt');
  saveGame(game);
  const saved = JSON.parse(store.get('idle_rpg_save_v1'));
  for (const key of ['dodgeState', 'lootFeed', 'dungeonSummary', 'commands', 'hitstopSeq', 'tick']) assert.equal(saved[key], undefined, key);
  assert.ok(loadGame(game));
  assert.equal(game.dungeonSummary, null);
  assert.equal(game.dodgeState.charges, 2);
  assert.equal(game.dungeonClears.crypt, 1);
  const out = exportSave(game);
  assert.ok(out.ok && validateImport(out.json).ok);
});
