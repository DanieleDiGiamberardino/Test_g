// Step 9: Reliquie, economia Oro/Frammenti, migrazione 8 → 9
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, sound, resetWorld, restoreRandom, newGame, refill, createItem, dummy, damageMob, saveGame, loadGame, config, Game } from './helpers3b.js';

const { createRelic, upgradeRelic, getRelicEffects, rollRelicDrop } = await import('../src/game/RelicSystem.js');
const { equipItem, toggleAutoSalvage, shouldAutoSalvage, sellCommons, addItem, salvageItem } = await import('../src/game/InventorySystem.js');
const { depositItem, withdrawItem, readStash } = await import('../src/game/StashSystem.js');
const { enhanceSlot, previewEnhance } = await import('../src/game/EnhanceSystem.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { updateDrops } = await import('../src/game/LootSystem.js');
const { sanitizePresets, applyPreset } = await import('../src/game/PresetSystem.js');
const { RELICS, RELIC_GRADES, RELIC_DROP, ENHANCE, GEAR_SLOTS, ITEM_SLOTS, INVENTORY_SIZE, getEnhanceCost } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const give = (game, id, grade) => {
  const item = createRelic(game, id, grade);
  game.inventory.push(item);
  return item;
};

test('7° slot: la Reliquia si equipaggia e agisce solo da indossata', () => {
  assert.equal(ITEM_SLOTS.length, 7);
  assert.equal(GEAR_SLOTS.length, 6);
  const game = newGame();
  const base = game.hero.stats.maxHp;
  const heart = give(game, 'iron_heart');
  refill(game);
  assert.equal(game.hero.stats.maxHp, base, 'nello zaino non agisce');
  equipItem(game, heart.uid);
  assert.equal(game.equipped.relic.relicId, 'iron_heart');
  assert.equal(game.hero.stats.maxHp, base + 60);
  // Una sola alla volta: la nuova manda la vecchia nello zaino
  equipItem(game, give(game, 'midas').uid);
  assert.equal(game.hero.stats.maxHp, base);
  assert.ok(game.inventory.some((i) => i.relicId === 'iron_heart'));
  near(getRelicEffects(game).goldDrop, 0.5);
});

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('Grado I → V con i Frammenti: crescono solo i pregi', () => {
  const game = newGame();
  const glass = give(game, 'glass_heart');
  equipItem(game, glass.uid);
  game.fragments = 0;
  assert.equal(upgradeRelic(game, glass.uid), false);
  game.fragments = 1000;
  while (upgradeRelic(game, glass.uid));
  assert.equal(glass.grade, RELIC_GRADES.max);
  assert.equal(game.fragments, 1000 - RELIC_GRADES.cost.reduce((a, b) => a + b, 0));
  near(getRelicEffects(game).heroDmgBonus, 1.2);
  near(getRelicEffects(game).hpMult, 0.65);
});

test('protetta da Auto-Smonta, vendita dei Comuni e zaino pieno; lo smontaggio manuale resta', () => {
  const game = newGame();
  const midas = give(game, 'midas');
  toggleAutoSalvage(game, 'rare');
  assert.equal(shouldAutoSalvage(game, createRelic(game, 'tesla_coil')), false);
  sellCommons(game);
  assert.ok(game.inventory.includes(midas), 'Comune ma protetta');
  while (game.inventory.length < INVENTORY_SIZE) game.inventory.push(createItem(game, { rarity: 'rare' }));
  assert.ok(addItem(game, createItem(game, { rarity: 'legendary' })));
  assert.ok(game.inventory.includes(midas));
  game.fragments = 0;
  salvageItem(game, midas.uid);
  assert.equal(game.fragments, RELIC_DROP.salvage.common);
});

test('Baule Condiviso: deposito e ritiro conservano il Grado', () => {
  const game = newGame(10);
  const { village } = config.ZONES.lightshire;
  Object.assign(game.hero, { x: village.x, y: village.y });
  const relic = give(game, 'vampirism', 3);
  assert.ok(depositItem(game, relic.uid));
  assert.equal(readStash().items[0].grade, 3);
  assert.ok(withdrawItem(game, readStash().items[0].stashId));
  assert.equal(game.inventory.at(-1).relicId, 'vampirism');
  assert.equal(game.inventory.at(-1).grade, 3);
});

test('primo boss: Reliquia garantita a terra, nessun blocco del gioco', () => {
  const game = newGame();
  damageMob(game, dummy(game, 45, true), 1e9);
  const drop = game.drops.find((d) => d.item?.slot === 'relic');
  assert.ok(drop);
  assert.equal(game.isBlocked(), false);
  assert.ok(game.relicSeen);
  updateDrops(game, 0.05);
  Object.assign(game.hero, { x: drop.x, y: drop.y });
  updateDrops(game, 0.05);
  assert.ok(game.inventory.some((i) => i.slot === 'relic'));
});

test('smart drop: prima le mancanti, poi i doppioni diventano Frammenti', () => {
  const game = newGame();
  const ids = Object.keys(RELICS);
  game.relicSeen = true;
  // Ogni tiro riuscito porta una Reliquia che ancora manca
  for (let i = 0; i < 2000 && game.inventory.length < ids.length; i++) {
    const item = rollRelicDrop(game, 'dungeon');
    if (item) game.inventory.push(item);
  }
  assert.equal(new Set(game.inventory.map((i) => i.relicId)).size, ids.length);
  const { fragments } = game;
  for (let i = 0; i < 100; i++) assert.equal(rollRelicDrop(game, 'dungeon'), null);
  assert.ok(game.fragments > fragments);
});

test('preset salvati prima dello Step 9 non tolgono la Reliquia', () => {
  const game = newGame();
  equipItem(game, give(game, 'midas').uid);
  const old = Object.fromEntries(GEAR_SLOTS.map((s) => [s.id, game.equipped[s.id]?.uid ?? null]));
  game.presets = sanitizePresets([old]);
  assert.ok(applyPreset(game, 0));
  assert.equal(game.equipped.relic.relicId, 'midas');
});

test('Enhance: i livelli ordinari costano solo Oro, i Risvegli anche Frammenti', () => {
  const game = newGame();
  for (let level = 0; level < ENHANCE.maxLevel; level++) {
    const awakening = (level + 1) % 5 === 0;
    assert.equal(getEnhanceCost(level).fragments > 0, awakening, `+${level + 1}`);
    if (level) assert.ok(getEnhanceCost(level).gold > getEnhanceCost(level - 1).gold);
  }
  game.gold = 1e7;
  game.fragments = 0;
  for (let i = 0; i < 4; i++) assert.ok(enhanceSlot(game, 'weapon'));
  assert.equal(enhanceSlot(game, 'weapon'), false, 'il Risveglio vuole ◆');
  game.fragments = getEnhanceCost(4).fragments;
  assert.ok(enhanceSlot(game, 'weapon'));
  assert.equal(game.fragments, 0);
});

test('anteprima Enhance: prima e dopo coincidono con il potenziamento vero', () => {
  const game = newGame();
  game.gold = 1e7;
  game.enhance.weapon = 3;
  game.equipped.weapon = createItem(game, { slot: 'weapon', rarity: 'epic', level: 30 });
  refill(game);
  const { before, after } = previewEnhance(game, 'weapon');
  assert.equal(before.attack, game.hero.stats.attack);
  assert.ok(after.attack > before.attack);
  assert.equal(game.enhance.weapon, 3, 'l’anteprima non modifica');
  enhanceSlot(game, 'weapon');
  assert.equal(game.hero.stats.attack, after.attack);
  game.enhance.weapon = ENHANCE.maxLevel;
  assert.equal(previewEnhance(game, 'weapon'), null);
});

test('Boss di zona: Frammenti diretti anche in Normale', () => {
  const game = newGame();
  const { fragments } = game;
  damageMob(game, dummy(game, 45, true), 1e9);
  assert.equal(game.fragments - fragments, config.ZONE_FRAGMENTS.boss);
});

// Salvataggio dello Step 8: senza `schema`, con artefatti e talenti a righe
function legacySave(extra = {}) {
  const game = newGame(30);
  saveGame(game);
  const data = JSON.parse(store.get('idle_rpg_save_v1'));
  delete data.schema;
  delete data.relicSeen;
  delete data.equipped.relic;
  Object.assign(data, {
    progression: { relics: ['tesla_coil', 'midas'], rerolls: 2 }, pendingDrafts: 1, draftCount: 3,
    talents: { r5: 'momentum' }, lastSavedAt: Date.now(), ...extra,
  });
  store.clear();
  store.set('idle_rpg_save_v1', JSON.stringify(data));
  return data;
}

const relicsOf = (game) => [game.equipped.relic, ...game.inventory].filter((i) => i?.slot === 'relic');

test('migrazione 8 → 9: artefatti in Reliquie, talenti rimborsati, backup una volta', () => {
  const old = legacySave();
  const game = new Game({ sound });
  assert.equal(game.equipped.relic.relicId, 'tesla_coil');
  assert.equal(relicsOf(game).length, 3, 'due artefatti più la scelta in sospeso');
  assert.equal(new Set(relicsOf(game).map((r) => r.relicId)).size, 3);
  assert.deepEqual(game.talents, { ranks: {}, choices: {} });
  assert.ok(game.toasts.some((t) => t.title.startsWith('Nuovi Alberi Talenti')));
  const backup = store.get('idle_rpg_save_v1_pre9');
  assert.deepEqual(JSON.parse(backup).progression.relics, old.progression.relics);

  game.started = true;
  assert.ok(saveGame(game));
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).schema, 10);
  assert.ok(loadGame(game));
  assert.equal(relicsOf(game).length, 3, 'nessuna doppia conversione');
  assert.equal(store.get('idle_rpg_save_v1_pre9'), backup);
});

test('un file esportato prima dello Step 9 si importa e migra', () => {
  legacySave();
  const exported = exportSave();
  assert.ok(exported.ok);
  store.clear();
  assert.ok(importSave(exported.json).ok);
  const game = new Game({ sound });
  assert.equal(relicsOf(game).length, 3);
});
