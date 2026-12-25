// Tappa 1: Auto-Equip, pulizia dello zaino, Auto-Cast selettivo a mano
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, sound, resetWorld, restoreRandom, newGame, refill, createItem, dummy, run, saveGame, loadGame, toggleAuto, config, Game,
} from './helpers3b.js';

const auto = await import('../src/game/AutoEquipSystem.js');
const batch = await import('../src/game/BatchInventorySystem.js');
const { toggleSkillAutoCast, updateManualAutoCast, holdManualCast } = await import('../src/game/ManualAutoCast.js');
const { equipItem, getSellValue, getSalvageValue } = await import('../src/game/InventorySystem.js');
const { savePreset, applyPreset } = await import('../src/game/PresetSystem.js');
const { createRelic } = await import('../src/game/RelicSystem.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { getSetCounts } = await import('../src/game/BonusSystem.js');
const { STAT_CAPS, CLASS_IDS, INVENTORY_SIZE, getClass } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

// Oggetto con stat scelte a mano, fuori dai tiri casuali
function make(game, slot, stats, extra = {}) {
  return {
    uid: game.nextUid++, slot, rarity: 'rare', level: 1, name: `${slot} ${game.nextUid}`,
    stats, affixes: [], locked: false, ...extra,
  };
}

function bare(level = 30) {
  const game = newGame(level);
  for (const slot of Object.keys(game.equipped)) game.equipped[slot] = null;
  game.inventory = [];
  refill(game);
  return game;
}

const wear = (game, ...items) => {
  for (const item of items) game.equipped[item.slot] = item;
  refill(game);
};
const carry = (game, ...items) => { game.inventory.push(...items); return items; };
const uids = (game) => Object.fromEntries(Object.entries(game.equipped).map(([k, v]) => [k, v?.uid ?? null]));

// --- Auto-Equip ---

test('Auto-Equip: l’Enhance dello slot inverte il confronto', () => {
  // Le Stat base scalano entrambe: con gli affissi (che non scalano) l'ordine si ribalta
  const game = bare();
  const worn = make(game, 'helm', { defense: 10 }, { affixes: [{ key: 'bossDamage', value: 0.6 }] });
  const other = make(game, 'helm', { defense: 25 });
  wear(game, worn);
  carry(game, other);
  assert.equal(auto.planAutoEquip(game).changes.length, 0);
  game.enhance.helm = 19;
  refill(game);
  assert.equal(auto.planAutoEquip(game).changes[0]?.to, other);
});

test('Auto-Equip: il Critico oltre il 75% non conta', () => {
  const game = bare();
  const ring = make(game, 'ring', { crit: 0.74 });
  const moreCrit = make(game, 'ring', { crit: 0.95 });
  const attack = make(game, 'ring', { crit: 0.7, attack: 6 });
  wear(game, ring);
  carry(game, moreCrit, attack);
  assert.ok(auto.applyAutoEquip(game));
  assert.equal(game.equipped.ring, attack);
  assert.ok(game.hero.stats.crit <= STAT_CAPS.crit);
});

const setPiece = (game, slot, setId, defense) => make(game, slot, { defense }, { setId, rarity: 'legendary' });

test('Auto-Equip: i Set 2/4 e 4/4 restano, con scambi incrociati', () => {
  const slots = ['helm', 'armor', 'pants', 'boots'];
  const four = bare();
  wear(four, ...slots.map((s) => setPiece(four, s, 'ashen', 10)));
  carry(four, make(four, 'helm', { defense: 500 }));
  assert.equal(auto.planAutoEquip(four).changes.length, 0, 'non rompe il 4/4');
  assert.equal(auto.planAutoEquip(four, { preserveSets: false }).changes.length, 1);

  // 2/4 su elmo e armatura: il nuovo pezzo di Set sui pantaloni libera l'elmo per quello forte
  const two = bare();
  wear(two, setPiece(two, 'helm', 'ashen', 10), setPiece(two, 'armor', 'ashen', 10), make(two, 'pants', { defense: 10 }));
  const [strongHelm, setPants] = carry(two, make(two, 'helm', { defense: 400 }), setPiece(two, 'pants', 'ashen', 30));
  assert.ok(auto.applyAutoEquip(two));
  assert.equal(two.equipped.helm, strongHelm);
  assert.equal(two.equipped.pants, setPants);
  assert.equal(getSetCounts(two.equipped).ashen, 2);
});

test('Auto-Equip: Reliquia intoccata, fromStash sotto livello escluso, locked indossabile', () => {
  const game = bare(10);
  const relic = createRelic(game, 'iron_heart');
  const better = createRelic(game, 'iron_heart', 5);
  wear(game, relic);
  const [, stash, locked] = carry(game, better,
    make(game, 'helm', { defense: 900 }, { level: 40, fromStash: true }),
    make(game, 'helm', { defense: 50 }, { locked: true }));
  auto.applyAutoEquip(game);
  assert.equal(game.equipped.relic, relic);
  assert.equal(game.equipped.helm, locked);
  assert.equal(locked.locked, true);
  assert.ok(game.inventory.includes(stash));
});

test('Auto-Equip: applica e annulla, i preset restano validi', () => {
  const game = bare();
  wear(game, make(game, 'weapon', { attack: 10 }));
  carry(game, make(game, 'weapon', { attack: 50 }), make(game, 'boots', { defense: 5 }));
  savePreset(game, 0);
  const before = uids(game);
  const bag = game.inventory.map((i) => i.uid);
  const cp = game.hero.stats.cp;

  assert.ok(auto.applyAutoEquip(game));
  assert.ok(game.hero.stats.cp > cp);
  assert.equal(game.lastAutoEquipUndo.changes.length, 2);
  assert.ok(auto.undoAutoEquip(game));
  assert.deepEqual(uids(game), before);
  assert.deepEqual(game.inventory.map((i) => i.uid).sort(), bag.sort());
  assert.equal(game.hero.stats.cp, cp);
  assert.equal(auto.undoAutoEquip(game), false);

  // Il preset salvato trova ancora i suoi pezzi dopo uno scambio
  auto.applyAutoEquip(game);
  applyPreset(game, 0);
  assert.equal(game.equipped.weapon.uid, before.weapon);
  assert.equal(game.lastAutoEquipUndo, null);

  // Una modifica manuale toglie l'Annulla
  auto.applyAutoEquip(game);
  equipItem(game, bag[0] === before.weapon ? bag[1] : before.weapon);
  assert.equal(auto.canUndoAutoEquip(game), false);
});

// --- Selezione e azioni di massa ---

test('Auto-Pin: le sette protezioni', () => {
  const game = bare();
  wear(game, make(game, 'helm', { defense: 100 }));
  const weak = (extra, stats = { defense: 1 }) => make(game, 'helm', stats, extra);
  const inPreset = weak();
  wear(game, inPreset);
  savePreset(game, 1);
  wear(game, make(game, 'helm', { defense: 100 }));
  const plain = weak();
  const special = weak({ affixes: [{ key: 'goldPct', value: 0.1 }] });
  const skill = weak({ affixes: [{ key: 'skillCleave', value: 1 }] });
  carry(game, plain, special, skill, inPreset,
    weak({ locked: true }), weak({ setId: 'ashen' }), weak({ rarity: 'legendary' }),
    weak({}, { defense: 100 }), weak({}, { defense: 200 }), createRelic(game, 'midas'));
  assert.deepEqual(batch.findInferiorItems(game), [plain.uid]);
  assert.deepEqual(batch.findInferiorItems(game, { protectSpecial: false }), [plain.uid, special.uid, skill.uid]);
});

test('Auto-Pin: con lo slot vuoto protegge il migliore', () => {
  const game = bare(10);
  const [best, twin, worse, locked] = carry(game,
    make(game, 'boots', { defense: 20 }), make(game, 'boots', { defense: 20 }),
    make(game, 'boots', { defense: 5 }), make(game, 'boots', { defense: 900 }, { level: 40, fromStash: true }));
  const found = batch.findInferiorItems(game);
  assert.deepEqual(found, [worse.uid]);
  assert.ok(![best.uid, twin.uid, locked.uid].some((u) => found.includes(u)));

  // L'unico pezzo di uno slot scoperto non si tocca
  game.inventory = [worse];
  assert.deepEqual(batch.findInferiorItems(game), []);
});

test('selezione: pin a mano, bloccati, protezione e conferma dei pezzi rari', () => {
  const game = bare();
  wear(game, make(game, 'helm', { defense: 100 }));
  const [plain, special, rare, locked] = carry(game,
    make(game, 'helm', { defense: 1 }),
    make(game, 'helm', { defense: 1 }, { affixes: [{ key: 'xpPct', value: 0.05 }] }),
    make(game, 'helm', { defense: 1 }, { rarity: 'legendary' }),
    make(game, 'helm', { defense: 1 }, { locked: true }));
  game.panel = 'role';
  batch.startSelection(game);
  assert.deepEqual(batch.getSelection(game), [plain.uid]);
  batch.togglePin(game, locked.uid);
  batch.togglePin(game, plain.uid);
  assert.deepEqual(batch.getSelection(game), []);
  batch.togglePin(game, rare.uid);
  batch.toggleProtectSpecial(game);
  assert.deepEqual(batch.getSelection(game), [special.uid, rare.uid], 'le scelte a mano restano');

  assert.equal(batch.requestBatch(game, 'salvage'), 0);
  assert.equal(game.batch.confirm, 'salvage');
  assert.equal(game.inventory.length, 4);
  assert.equal(batch.requestBatch(game, 'salvage'), 2);
  assert.equal(game.batch, null);
  assert.deepEqual(game.inventory, [plain, locked]);
});

test('vendita e smontaggio massivi: totali esatti, bonus Frammenti, bloccati ed equipaggiati salvi', () => {
  for (const kind of ['sell', 'salvage']) {
    const game = bare();
    const worn = make(game, 'helm', { defense: 100 });
    wear(game, worn);
    game.hero.stats.fragmentPct = 0.5;
    const items = carry(game, make(game, 'helm', { defense: 1 }, { level: 7 }), make(game, 'armor', { defense: 1 }, { rarity: 'epic' }));
    const [locked] = carry(game, make(game, 'helm', { defense: 1 }, { locked: true }));
    const wanted = [...items.map((i) => i.uid), locked.uid, worn.uid];
    const preview = batch.previewBatch(game, wanted);
    assert.equal(preview.count, 2);
    assert.equal(preview.gold, items.reduce((s, i) => s + getSellValue(i), 0));
    assert.equal(preview.fragments, items.reduce((s, i) => s + getSalvageValue(game, i), 0));
    assert.equal(preview.fragments, Math.round(8 * 1.5) + Math.round(20 * 1.5));

    const { gold, fragments } = game;
    const done = kind === 'sell' ? batch.executeBatchSell(game, wanted) : batch.executeBatchSalvage(game, wanted);
    assert.equal(done, 2);
    assert.equal(game.gold - gold, kind === 'sell' ? preview.gold : 0);
    assert.equal(game.fragments - fragments, kind === 'salvage' ? preview.fragments : 0);
    assert.deepEqual(game.inventory, [locked]);
    assert.equal(game.equipped.helm, worn);
    assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).inventory.length, 1);
  }
});

// --- Auto-Cast a mano ---

function fighter(classId, distance) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  game.hero.level = 30;
  Object.assign(game.hero, { x: 1440, y: 900 });
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  refill(game);
  const mob = dummy(game, distance);
  game.hero.attackTarget = null;
  return { game, mob };
}

// Quali skill partono in un passo
function fired(game) {
  updateManualAutoCast(game, 0.05);
  return getClass(game.hero.classId).skills.map((s) => game.skillCd[s.id] > 0);
}
const allOn = (game) => { game.skillAutoCast = [true, true, true, true]; };

test('Auto-Cast: spento non lancia nulla; acceso parte per tutte le classi', () => {
  for (const classId of CLASS_IDS) {
    const { game } = fighter(classId, 60);
    assert.deepEqual(fired(game), [false, false, false, false], classId);
    allOn(game);
    assert.ok(fired(game).some(Boolean), classId);
  }
});

test('Auto-Cast: mai al villaggio, mai senza bersagli a portata', () => {
  for (const classId of CLASS_IDS) {
    const { game, mob } = fighter(classId, 900);
    allOn(game);
    assert.deepEqual(fired(game), [false, false, false, false], `${classId} lontano`);
    const { village } = config.ZONES.lightshire;
    Object.assign(game.hero, { x: village.x, y: village.y, hp: 1 });
    Object.assign(mob, { x: village.x + 60, y: village.y });
    assert.deepEqual(fired(game), [false, false, false, false], `${classId} al villaggio`);
  }
});

test('Auto-Cast: Carica e Balzo seguono la distanza e non contrastano il WASD', () => {
  for (const [distance, expected] of [[60, false], [200, true], [500, false]]) {
    const { game } = fighter('warrior', distance);
    toggleSkillAutoCast(game, 1);
    assert.equal(fired(game)[1], expected, `Carica a ${distance}px`);
  }
  for (const [distance, expected] of [[60, true], [200, false]]) {
    const { game } = fighter('archer', distance);
    toggleSkillAutoCast(game, 3);
    assert.equal(fired(game)[3], expected, `Balzo a ${distance}px`);
  }
  const { game } = fighter('warrior', 200);
  toggleSkillAutoCast(game, 1);
  game.keys.w = true;
  assert.equal(fired(game)[1], false);
});

test('Auto-Cast: Onda Curativa a soglia HP e pausa dopo un input manuale', () => {
  for (const [distance, hp, expected] of [[900, 0.69, true], [900, 0.8, false], [60, 0.89, true], [60, 0.95, false]]) {
    const { game } = fighter('cleric', distance);
    toggleSkillAutoCast(game, 2);
    game.hero.hp = game.hero.stats.maxHp * hp;
    assert.equal(fired(game)[2], expected, `${distance}px, ${hp}`);
  }
  const { game } = fighter('mage', 100);
  allOn(game);
  holdManualCast(game);
  assert.deepEqual(fired(game), [false, false, false, false]);
});

test('Auto-Cast: l’AFK non cambia', () => {
  const simulate = (flags) => {
    resetWorld();
    const { game } = fighter('warrior', 60);
    game.skillAutoCast = flags;
    toggleAuto(game, true);
    run(game, 8);
    return [game.kills, game.hero.mana, Math.round(game.hero.x), Math.random()];
  };
  assert.deepEqual(simulate([true, true, true, true]), simulate([false, false, false, false]));
});

test('Auto-Cast: salvato per slot, compatibile coi vecchi save e con l’esportazione', () => {
  const game = newGame();
  toggleSkillAutoCast(game, 2);
  game.autoEquipKeepSets = false;
  saveGame(game);
  game.createHero(2, { classId: 'mage' });
  assert.deepEqual(game.skillAutoCast, [false, false, false, false]);
  toggleSkillAutoCast(game, 0);
  game.selectHero(1);
  assert.deepEqual(game.skillAutoCast, [false, false, true, false]);
  assert.equal(game.autoEquipKeepSets, false);

  const { json } = exportSave(game);
  store.clear();
  assert.ok(importSave(json).ok);
  assert.ok(loadGame(game));
  assert.deepEqual(game.skillAutoCast, [false, false, true, false]);

  // Salvataggio dello Step 9: senza le voci nuove, valgono i default
  const old = JSON.parse(store.get('idle_rpg_save_v1'));
  delete old.skillAutoCast;
  delete old.autoEquipKeepSets;
  store.clear();
  store.set('idle_rpg_save_v1', JSON.stringify(old));
  assert.ok(loadGame(game));
  assert.deepEqual(game.skillAutoCast, [false, false, false, false]);
  assert.equal(game.autoEquipKeepSets, true);
  assert.equal(INVENTORY_SIZE, 40);
});
