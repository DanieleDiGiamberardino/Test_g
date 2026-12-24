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
const { computeHeroStats, refreshHeroStats, gainXp, damageHero } = await import('../src/game/HeroSystem.js');
const { createItem, rollRarity } = await import('../src/game/LootSystem.js');
const { addItem } = await import('../src/game/InventorySystem.js');
const { learnStar, resetStars, getStarPoints, getXpNeeded } = await import('../src/game/ParagonSystem.js');
const { registerKill } = await import('../src/game/BestiarySystem.js');
const { startReforge, resolveReforge, getReforgeCost } = await import('../src/game/ReforgeSystem.js');
const { enterDungeon, abandonDungeon, scaleEnemy } = await import('../src/game/DungeonSystem.js');
const { getDungeonModifiers } = await import('../src/game/DungeonModifiers.js');
const { damageMob } = await import('../src/game/CombatSystem.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { orderAt } = await import('../src/game/InteractionSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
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

function run(game, seconds, until = () => false) {
  for (let t = 0; t < seconds && !until(); t += 0.05) {
    game.update(0.05);
    game.relicDraft = null;
  }
}

// Eroe di fine gioco: Lv. 30 con set del Re e potenziamenti
function maxHero(game) {
  gainXp(game, 200000);
  for (const slot of ['helm', 'armor', 'pants', 'boots']) game.equipped[slot] = createItem(game, { slot, setId: 'ratkin_king', level: 30 });
  game.equipped.weapon = createItem(game, { slot: 'weapon', rarity: 'legendary', level: 30 });
  for (const slot of Object.keys(game.enhance)) game.enhance[slot] = 10;
  refreshHeroStats(game);
  game.hero.hp = game.hero.stats.maxHp;
}

function loadRaw(data) {
  store.clear();
  store.set('idle_rpg_save_v1', JSON.stringify({ ...data, lastSavedAt: Date.now() }));
  return new Game({ sound });
}

beforeEach(() => store.clear());

test('curva XP: invariata fino a 10, poi ×1,10', () => {
  assert.equal(config.getXpForLevel(5), Math.round(90 * 1.42 ** 4));
  assert.equal(config.getXpForLevel(10), Math.round(90 * 1.42 ** 9));
  assert.equal(config.getXpForLevel(11), Math.round(90 * 1.42 ** 9 * 1.1));
  let total = 0;
  for (let l = 1; l < config.MAX_HERO_LEVEL; l++) total += config.getXpForLevel(l);
  assert.ok(total > 100000 && total < 150000, `totale=${total}`);
});

test('Lv. 30: l’XP in eccesso diventa Paragon e le Stelle alzano le stat', () => {
  const game = newGame();
  gainXp(game, 200000);
  assert.equal(game.hero.level, 30);
  assert.ok(game.paragon.level > 0);
  assert.equal(getXpNeeded(game), config.getParagonXp(game.paragon.level));
  assert.ok(game.hero.xp < getXpNeeded(game));

  const level = game.paragon.level;
  gainXp(game, config.getParagonXp(level));
  assert.equal(game.paragon.level, level + 1);
  assert.equal(game.hero.level, 30);

  const before = computeHeroStats(game);
  assert.ok(learnStar(game, 'star_attack'));
  assert.ok(learnStar(game, 'star_hp'));
  assert.ok(game.hero.stats.maxHp > before.maxHp);
  assert.ok(Math.abs(game.hero.stats.attackPct - 0.01) < 1e-9);
  assert.equal(getStarPoints(game), game.paragon.level - 2);

  game.gold = 1e6;
  assert.ok(resetStars(game));
  assert.equal(getStarPoints(game), game.paragon.level);
  assert.equal(game.hero.stats.maxHp, before.maxHp);

  game.paragon.level = 100;
  for (let i = 0; i < 40; i++) learnStar(game, 'star_speed');
  assert.equal(game.paragon.ranks.star_speed, 30);
});

test('Bestiario: bonus a ogni soglia, maestria e toast', () => {
  const game = newGame();
  for (const entry of config.BESTIARY) {
    const [key, per] = Object.entries(entry.bonus)[0];
    const start = computeHeroStats(game)[key];
    let stars = 0;
    for (let kills = 1; kills <= entry.tiers.at(-1); kills++) {
      registerKill(game, entry.id);
      if (kills !== entry.tiers[stars]) continue;
      stars += 1;
      assert.ok(Math.abs(game.hero.stats[key] - start - per * stars) < 1e-9, `${entry.id} stella ${stars}`);
      assert.match(game.toasts.at(-1).title, new RegExp(`${'★'.repeat(stars)}$`));
    }
    assert.equal(stars, 5);
  }
  assert.ok(Math.abs(game.hero.stats.hpPct - config.BESTIARY.length * config.BESTIARY_MASTERY.bonus.hpPct) < 1e-9);
});

test('il Magic Find rende più frequenti le rarità alte', () => {
  const rate = (mf) => {
    let hits = 0;
    for (let i = 0; i < 40000; i++) if (['rare', 'epic', 'legendary'].includes(rollRarity('common', mf))) hits++;
    return hits / 40000;
  };
  assert.ok(rate(1) > rate(0) * 1.4);
});

test('Riforgia: lock dell’affisso, costo crescente, tieni vecchio o nuovo', () => {
  const game = newGame();
  game.gold = 1e6;
  game.fragments = 1e5;
  const item = createItem(game, { rarity: 'epic' });
  game.inventory.push(item);
  const original = structuredClone(item.affixes);
  const first = getReforgeCost(item);

  assert.ok(startReforge(game, item.uid, 1));
  assert.equal(game.gold, 1e6 - first.gold);
  assert.equal(game.fragments, 1e5 - first.fragments);
  assert.deepEqual(item.affixes, original);
  assert.ok(![original[0].key, original[2].key].includes(item.reforge.pending.key));
  assert.equal(startReforge(game, item.uid, 1), false, 'prima va scelto');

  assert.ok(resolveReforge(game, item.uid, false));
  assert.deepEqual(item.affixes, original);
  assert.equal(startReforge(game, item.uid, 0), false, 'gli altri affissi sono bloccati');

  const second = getReforgeCost(item);
  assert.ok(second.gold > first.gold && second.fragments > first.fragments);
  assert.ok(startReforge(game, item.uid, 1));
  const { pending } = item.reforge;

  // La proposta sopravvive al ricaricamento
  assert.ok(loadGame(game));
  const loaded = game.inventory.find((i) => i.uid === item.uid);
  assert.deepEqual(loaded.reforge, { index: 1, count: 2, pending });
  assert.ok(resolveReforge(game, item.uid, true));
  assert.deepEqual(loaded.affixes[1], pending);
  assert.equal(new Set(loaded.affixes.map((a) => a.key)).size, 3);

  const uncommon = createItem(game, { rarity: 'uncommon' });
  game.inventory.push(uncommon);
  assert.equal(startReforge(game, uncommon.uid, 0), false);
});

test('Dungeon: vittoria, premi e mondo ripristinato', () => {
  const game = newGame();
  maxHero(game);
  game.quest = { index: 0, progress: 0 };
  const world = { mobs: game.mobs, nodes: game.nodes, packs: game.packs };
  const { gold, fragments, bossKills, pendingDrafts } = game;
  assert.equal(enterDungeon(game, 2), false, 'tier bloccato');
  assert.ok(enterDungeon(game, 1));
  assert.notEqual(game.mobs, world.mobs);
  assert.equal(game.nodes.length, 0);
  toggleAuto(game, true);
  run(game, 95, () => !game.dungeon);
  assert.equal(game.dungeon, null);
  assert.equal(game.bestTier, 1);
  assert.equal(game.mobs, world.mobs);
  assert.equal(game.nodes, world.nodes);
  assert.equal(game.gold, gold + config.DUNGEON_REWARDS.gold(1));
  assert.ok(game.fragments >= fragments + config.DUNGEON_REWARDS.fragments(1));
  assert.ok(game.inventory.length >= 2);
  assert.ok(game.inventory.every((i) => ['rare', 'epic', 'legendary'].includes(i.rarity)));
  assert.equal(game.bestiary.mythic_boss, 1);
  assert.equal(game.bossKills, bossKills);
  assert.equal(game.pendingDrafts, pendingDrafts);
  assert.deepEqual(game.quest, { index: 0, progress: 0 });
  assert.equal(game.hero.x, config.ZONE.village.x);
  assert.equal(game.auto.enabled, true);
});

test('Dungeon: sconfitta, timeout e abbandono senza penalità', () => {
  const game = newGame();
  game.gold = 500;
  const inventory = game.inventory.length;
  game.hero.level = config.DUNGEON.unlockLevel;
  refreshHeroStats(game);
  const check = () => {
    assert.equal(game.dungeon, null);
    assert.equal(game.bestTier, 0);
    assert.equal(game.gold, 500);
    assert.equal(game.inventory.length, inventory);
    assert.equal(game.hero.dead, false);
    assert.equal(game.hero.hp, game.hero.stats.maxHp);
    assert.equal(game.hero.y, config.ZONE.village.y);
    assert.equal(game.auto.defeats.length, 0);
    assert.ok(game.mobs.length > 20);
  };

  enterDungeon(game, 1);
  damageHero(game, 1e6);
  run(game, 0.1);
  check();

  enterDungeon(game, 1);
  game.dungeon.time = 0.04;
  run(game, 0.1);
  check();

  enterDungeon(game, 1);
  abandonDungeon(game);
  check();
});

test('Dungeon: scala, modificatori e salvataggio a metà run', () => {
  const game = newGame();
  const wolf = config.ENEMY_TYPES.wolf;
  assert.equal(enterDungeon(game, 1), false, 'sotto il Lv. 25 il portale è chiuso');
  game.hero.level = config.DUNGEON.unlockLevel;
  assert.ok(scaleEnemy(wolf, 5).hp > scaleEnemy(wolf, 1).hp * 2);
  assert.ok(scaleEnemy(wolf, 5).damage > scaleEnemy(wolf, 1).damage);
  assert.equal(getDungeonModifiers(game.worldSeed, 4).length, 1);
  assert.equal(new Set(getDungeonModifiers(game.worldSeed, 5)).size, 2);
  assert.deepEqual(getDungeonModifiers(game.worldSeed, 7), getDungeonModifiers(game.worldSeed, 7));

  Object.assign(game.hero, { x: config.ZONE.village.x + 40, y: config.ZONE.village.y });
  enterDungeon(game, 1);
  saveGame(game);
  const saved = JSON.parse(store.get('idle_rpg_save_v1'));
  assert.equal(saved.hero.x, config.ZONE.village.x + 40);
  assert.ok(loadGame(game));
  assert.equal(game.dungeon, null);
  assert.ok(game.nodes.length > 0);
});

test('Dungeon: ogni modificatore ha effetto', () => {
  const game = newGame();
  maxHero(game);
  enterDungeon(game, 1);
  game.dungeon.modifiers = ['explosive', 'frenzy', 'boss_regen', 'poison'];
  const [first, second] = game.mobs;
  second.hp = second.maxHp * 0.2;
  damageMob(game, first, 1e6);
  assert.equal(game.dungeon.hazards.length, 1);
  damageHero(game, 50, second);
  assert.ok(game.dungeon.poison);
  run(game, 0.1);
  assert.ok(second.frenzied);
  assert.ok(second.def.speed > config.ENEMY_TYPES.ratkin.speed);
  assert.equal(second.def.level, config.DUNGEON.level);
  const hp = game.hero.hp;
  Object.assign(game.hero, { x: first.x, y: first.y });
  game.mobs.forEach((m) => { m.stun = 99; });
  game.hero.swingCooldown = 99;
  run(game, 1.2);
  assert.ok(game.hero.hp < hp);
  assert.equal(game.dungeon.hazards.length, 0);
});

test('clic sul Portale: l’eroe ci cammina e apre il pannello', () => {
  const game = newGame();
  assert.ok(orderAt(game, config.ZONE.portal.x, config.ZONE.portal.y));
  run(game, 2, () => game.panel === 'dungeon');
  assert.equal(game.panel, 'dungeon');
});

test('migrazione 2A → 2B senza perdite, con backup', () => {
  const old = fixture('save-2a');
  const game = loadRaw(old);
  // La nuova curva richiede meno XP: quella già accumulata vale un livello in più
  assert.equal(game.hero.level, old.hero.level + 1);
  assert.equal(game.hero.xp, old.hero.xp - config.getXpForLevel(old.hero.level));
  const refund = computeSkillRefund(old.skillLevels);
  assert.equal(game.gold, old.gold + refund.gold);
  assert.equal(game.fragments, old.fragments + refund.fragments);
  // Dallo Step 3 ogni oggetto caricato ha anche `locked: false`
  const unlocked = (item) => item && { ...item, locked: false };
  assert.deepEqual(game.equipped, Object.fromEntries(Object.entries(old.equipped).map(([k, v]) => [k, unlocked(v)])));
  assert.deepEqual(game.inventory, old.inventory.map(unlocked));
  assert.deepEqual(game.enhance, old.enhance);
  assert.deepEqual(game.talents, {}, 'vecchi talenti azzerati');
  assert.deepEqual(game.autoSalvage, old.autoSalvage);
  assert.deepEqual(game.quest, old.quest);
  assert.deepEqual(game.paragon, { level: 0, ranks: {} });
  assert.deepEqual(game.bestiary, { ratkin_king: old.bossKills });
  assert.equal(game.bestTier, 0);
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1_pre2b')).hero.level, old.hero.level);
});

test('migrazione: eroe oltre il 30 e Fase 1', () => {
  const old = fixture('save-2a');
  old.hero = { ...old.hero, level: 33, xp: 100 };
  old.talents = { bas_hp: 5, bas_def: 5, fury_speed: 5, fury_crit: 5, war_mana: 5, war_cdr: 5, bas_leech: 2 };
  const game = loadRaw(old);
  assert.equal(game.hero.level, 30);
  let excess = 100;
  for (let l = 30; l < 33; l++) excess += config.getXpForLevel(l);
  let total = game.hero.xp;
  for (let l = 0; l < game.paragon.level; l++) total += config.getParagonXp(l);
  assert.equal(total, excess);
  assert.deepEqual(game.talents, {}, 'punti restituiti');

  const fase1 = loadRaw(fixture('save-fase1'));
  assert.equal(fase1.hasSave, true);
  assert.deepEqual(fase1.paragon, { level: 0, ranks: {} });
  assert.ok(store.has('idle_rpg_save_v1_pre2a') && store.has('idle_rpg_save_v1_pre2b'));
});

test('zaino pieno di Rari: un drop inferiore non ne fa vendere nessuno', () => {
  const game = newGame();
  game.inventory = Array.from({ length: config.INVENTORY_SIZE }, () => createItem(game, { rarity: 'rare' }));
  const uids = game.inventory.map((i) => i.uid);
  for (const rarity of ['common', 'uncommon']) {
    const gold = game.gold;
    addItem(game, createItem(game, { rarity, level: 30 }));
    assert.deepEqual(game.inventory.map((i) => i.uid), uids);
    assert.ok(game.gold > gold, 'venduto il nuovo');
  }
});
