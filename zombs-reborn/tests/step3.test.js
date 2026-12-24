import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { Game } = await import('../src/game/Game.js');
const { computeHeroStats, refreshHeroStats } = await import('../src/game/HeroSystem.js');
const { createItem, updateDrops, dropItem, canCollect } = await import('../src/game/LootSystem.js');
const inv = await import('../src/game/InventorySystem.js');
const { affixPool, rollAffix, getAffixQuality, getAffixTier, getItemQuality } = await import('../src/game/AffixSystem.js');
const { getSkillLevel, getSkillPower, castSkill, getSkillCooldown } = await import('../src/game/SkillSystem.js');
const { savePreset, applyPreset } = await import('../src/game/PresetSystem.js');
const { startReforge } = await import('../src/game/ReforgeSystem.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { computeSkillRefund } = await import('../src/game/Migration3b.js');
const config = await import('../src/data/config.js');

const sound = new Proxy({ muted: false }, { get: (t, k) => (k in t ? t[k] : () => {}) });
const fixture = (name) => JSON.parse(fs.readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8'));

function newGame() {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false);
  game.relicDraft = null;
  return game;
}

const bare = (game, slot, extra = {}) => ({ ...createItem(game, { slot }), affixes: [], ...extra });
const give = (game, item) => { game.inventory.push(item); return item; };
const skillKeys = Object.keys(config.AFFIXES).filter((k) => config.AFFIXES[k].skill);

beforeEach(() => store.clear());

test('tier e qualità dell’affisso coprono il range', () => {
  const { min, max } = config.AFFIXES.critDamage;
  const at = (q) => ({ key: 'critDamage', value: min + (max - min) * q });
  assert.equal(getAffixQuality(at(0)), 0);
  assert.equal(getAffixQuality(at(1)), 1);
  assert.equal(getAffixQuality({ key: 'critDamage', value: 9 }), 1);
  const tiers = [[0, 'common'], [0.2, 'uncommon'], [0.4, 'rare'], [0.65, 'epic'], [0.85, 'legendary']];
  for (const [q, rarity] of tiers) assert.equal(getAffixTier(at(q)).id, rarity, `q=${q}`);
  assert.equal(getAffixTier({ key: 'skillCleave', value: 1 }).id, 'rare');
  assert.equal(getAffixTier({ key: 'skillCleave', value: 2 }).id, 'legendary');
});

test('qualità dell’oggetto: media di tiri base e affissi', () => {
  const game = newGame();
  const base = config.SLOT_STATS.armor;
  const scale = config.RARITIES.common.mult * (1 + config.ITEM_LEVEL_SCALING * 19);
  const roll = (mult) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * scale * mult)]));
  const item = bare(game, 'armor', { level: 20 });
  assert.equal(getItemQuality({ ...item, stats: roll(0.9) }), 0);
  assert.equal(getItemQuality({ ...item, stats: roll(1.1) }), 1);
  const { max } = config.AFFIXES.thorns;
  const mixed = { ...item, stats: roll(0.9), affixes: [{ key: 'thorns', value: max }] };
  assert.ok(Math.abs(getItemQuality(mixed) - 1 / 3) < 1e-9);
});

test('affissi skill solo da Epico in su, uno per oggetto', () => {
  const game = newGame();
  for (const rarity of ['uncommon', 'rare']) {
    assert.ok(!affixPool(rarity).some((k) => skillKeys.includes(k)));
  }
  assert.ok(skillKeys.every((k) => affixPool('epic').includes(k)));
  assert.ok(!affixPool('legendary', ['skillCleave']).some((k) => skillKeys.includes(k)));
  let found = 0;
  for (let i = 0; i < 300; i++) {
    const item = createItem(game, { rarity: 'legendary' });
    const skills = item.affixes.filter((a) => skillKeys.includes(a.key));
    assert.ok(skills.length <= 1);
    for (const a of skills) assert.ok([1, 2].includes(a.value));
    found += skills.length;
  }
  assert.ok(found > 0);
  assert.ok([1, 2].includes(rollAffix('skillCharge').value));
});

test('la Riforgia di un Raro non propone affissi skill', () => {
  const game = newGame();
  game.gold = 1e9;
  game.fragments = 1e9;
  const item = give(game, createItem(game, { rarity: 'rare' }));
  for (let i = 0; i < 80; i++) {
    item.reforge = undefined;
    assert.ok(startReforge(game, item.uid, 0));
    assert.ok(!skillKeys.includes(item.reforge.pending.key));
  }
});

test('+skill: livello effettivo oltre il massimo, danno di Fendente e CP', () => {
  const game = newGame();
  const before = computeHeroStats(game);
  const power = getSkillPower(game, 'cleave');
  game.equipped.ring = bare(game, 'ring', { stats: {}, affixes: [{ key: 'skillCleave', value: 2 }] });
  refreshHeroStats(game);
  assert.equal(getSkillLevel(game, 'cleave'), 3);
  assert.ok(Math.abs(getSkillPower(game, 'cleave') - power - 2 * config.SKILL_POWER_PER_LEVEL) < 1e-9);
  assert.ok(game.hero.stats.cp > before.cp);

  const damage = () => {
    const mob = game.mobs.find((m) => !m.def.isBoss);
    Object.assign(mob, { x: game.hero.x + 40, y: game.hero.y, hp: 1e6, maxHp: 1e6, dead: false });
    game.hero.attackTarget = mob;
    game.hero.mana = game.hero.stats.maxMana;
    game.skillCd.cleave = 0;
    game.mobGrid.rebuild(game.mobs);
    const random = Math.random;
    Math.random = () => 0.5;
    try { assert.ok(castSkill(game, 'cleave')); } finally { Math.random = random; }
    return 1e6 - mob.hp;
  };
  const boosted = damage();
  game.equipped.ring = null;
  refreshHeroStats(game);
  assert.ok(boosted > damage());
  assert.ok(getSkillCooldown(game, 'cleave') > 0);
});

test('+skill: Grido di Guerra più forte', () => {
  const game = newGame();
  game.hero.level = 4;
  const cry = () => {
    refreshHeroStats(game);
    Object.assign(game.hero, { mana: game.hero.stats.maxMana, buffTimer: 0, hp: 1 });
    game.skillCd.warcry = 0;
    assert.ok(castSkill(game, 'warcry'));
    return { buff: game.hero.buffPower, heal: game.hero.hp };
  };
  const plain = cry();
  game.equipped.ring = bare(game, 'ring', { stats: {}, affixes: [{ key: 'skillWarcry', value: 2 }] });
  const boosted = cry();
  assert.ok(boosted.buff > plain.buff);
  assert.ok(boosted.heal > plain.heal);
});

test('lucchetto: niente vendita, smontaggio, Auto-Smonta o Vendi Comuni', () => {
  const game = newGame();
  const item = give(game, bare(game, 'helm'));
  const loose = give(game, bare(game, 'boots'));
  inv.toggleLock(game, item.uid);
  inv.sellItem(game, item.uid);
  inv.salvageItem(game, item.uid);
  assert.ok(game.inventory.includes(item));
  game.autoSalvage.common = true;
  assert.equal(inv.shouldAutoSalvage(game, item), false);
  inv.sellCommons(game);
  assert.deepEqual(game.inventory, [item]);
  assert.equal(game.gold, inv.getSellValue(loose));
  inv.toggleLock(game, item.uid);
  inv.sellItem(game, item.uid);
  assert.equal(game.inventory.length, 0);
});

test('zaino pieno: un oggetto bloccato non viene mai venduto', () => {
  const game = newGame();
  const full = () => Array.from({ length: config.INVENTORY_SIZE }, () => bare(game, 'helm', { locked: true }));
  game.inventory = full();
  const kept = [...game.inventory];
  assert.ok(inv.addItem(game, bare(game, 'boots')));
  assert.deepEqual(game.inventory, kept);
  dropItem(game, game.hero, createItem(game, { rarity: 'legendary' }), { spread: 0 });
  assert.equal(canCollect(game, game.drops[0]), false);
  updateDrops(game, 0.05);
  assert.equal(game.drops.length, 1);
  assert.deepEqual(game.inventory, kept);

  game.inventory[0].locked = false;
  assert.ok(inv.addItem(game, createItem(game, { rarity: 'rare' })));
  assert.equal(game.inventory[0].rarity, 'rare');
});

test('freccia upgrade: confronta la Potenza nello stesso slot', () => {
  const game = newGame();
  assert.ok(inv.isUpgrade(game, bare(game, 'helm')));
  assert.equal(inv.isUpgrade(game, { ...game.equipped.weapon }), false);
  assert.ok(inv.isUpgrade(game, bare(game, 'weapon', { stats: { attack: 99 } })));
});

test('preset: swap completo, salvato, e pezzo mancante ignorato', () => {
  const game = newGame();
  const farm = { weapon: game.equipped.weapon, helm: give(game, bare(game, 'helm')) };
  inv.equipItem(game, farm.helm.uid);
  assert.ok(savePreset(game, 0));

  const boss = [give(game, bare(game, 'weapon')), give(game, bare(game, 'helm')), give(game, bare(game, 'ring'))];
  for (const item of boss) inv.equipItem(game, item.uid);
  assert.ok(savePreset(game, 2));

  assert.ok(applyPreset(game, 0));
  assert.equal(game.equipped.weapon, farm.weapon);
  assert.equal(game.equipped.helm, farm.helm);
  assert.equal(game.equipped.ring, null);
  assert.equal(game.inventory.length, 3);
  assert.equal(applyPreset(game, 1), false);

  inv.sellItem(game, boss[1].uid);
  assert.ok(applyPreset(game, 2));
  assert.equal(game.equipped.weapon, boss[0]);
  assert.equal(game.equipped.helm, farm.helm);
  assert.equal(game.equipped.ring, boss[2]);
  const owned = [...game.inventory, ...Object.values(game.equipped)].filter(Boolean);
  assert.equal(new Set(owned.map((i) => i.uid)).size, owned.length);

  saveGame(game);
  const presets = structuredClone(game.presets);
  assert.ok(loadGame(game));
  assert.deepEqual(game.presets, presets);
});

test('migrazione 2B → 3 senza perdite, con backup una sola volta', () => {
  const old = fixture('save-2b');
  store.set('idle_rpg_save_v1', JSON.stringify({ ...old, lastSavedAt: Date.now() }));
  const game = new Game({ sound });
  const unlocked = (item) => item && { ...item, locked: false };
  assert.deepEqual(game.inventory, old.inventory.map(unlocked));
  assert.deepEqual(game.equipped, Object.fromEntries(Object.entries(old.equipped).map(([k, v]) => [k, unlocked(v)])));
  assert.deepEqual(game.presets, [null, null, null]);
  assert.deepEqual(game.paragon, { ...old.paragon, xp: old.hero.xp });
  assert.equal(game.gold, old.gold + computeSkillRefund(old.skillLevels).gold);
  assert.deepEqual(game.dungeonClears, { crypt: 1, den: 1, forge: 1 });
  for (const item of game.inventory) {
    for (const affix of item.affixes) assert.ok(getAffixTier(affix).color);
    assert.ok(getItemQuality(item) >= 0 && getItemQuality(item) <= 1);
  }
  const backup = store.get('idle_rpg_save_v1_pre3');
  assert.equal(JSON.parse(backup).presets, undefined);
  assert.equal(store.has('idle_rpg_save_v1_pre2b'), false);

  game.started = true;
  game.gold += 1000;
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(store.get('idle_rpg_save_v1_pre3'), backup);
});
