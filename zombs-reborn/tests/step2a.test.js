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
const { computeHeroStats, refreshHeroStats, damageHero, gainXp } = await import('../src/game/HeroSystem.js');
const { createItem, dropItem, updateDrops, canCollect, dropLoot } = await import('../src/game/LootSystem.js');
const { addItem, equipItem, toggleAutoSalvage } = await import('../src/game/InventorySystem.js');
const { enhanceSlot } = await import('../src/game/EnhanceSystem.js');
const { learnTalent, resetTalents, getFreePoints } = await import('../src/game/TalentSystem.js');
const { updateProcs } = await import('../src/game/TalentProcs.js');
const { castSkill, getSkillCost, getSkillCooldown } = await import('../src/game/SkillSystem.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { orderAt } = await import('../src/game/InteractionSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { computeSkillRefund } = await import('../src/game/Migration3b.js');
const config = await import('../src/data/config.js');

const sound = new Proxy({ muted: false }, { get: (t, k) => (k in t ? t[k] : () => {}) });

function newGame() {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false);
  return game;
}

const bare = (game, slot, extra = {}) => ({
  ...createItem(game, { slot, rarity: 'common' }), affixes: [], ...extra,
});

function run(game, seconds) {
  for (let t = 0; t < seconds; t += 0.05) {
    game.update(0.05);
  }
}

beforeEach(() => store.clear());

test('affissi per rarità, distinti e nel range', () => {
  const game = newGame();
  config.RARITY_ORDER.forEach((rarity, count) => {
    const item = createItem(game, { rarity });
    assert.equal(item.affixes.length, count);
    assert.equal(new Set(item.affixes.map((a) => a.key)).size, count);
    for (const { key, value } of item.affixes) {
      const { min, max } = config.AFFIXES[key];
      assert.ok(value >= min - 1e-9 && value <= max + 1e-9, `${key}=${value}`);
    }
  });
});

test('le stat sommano gli affissi e rispettano i tetti', () => {
  const game = newGame();
  const base = computeHeroStats(game);
  game.equipped.ring = bare(game, 'ring', { affixes: [{ key: 'cdr', value: 0.9 }, { key: 'lifesteal', value: 0.9 }, { key: 'atkSpeed', value: 0.5 }] });
  const s = computeHeroStats(game);
  assert.equal(s.lifesteal, config.STAT_CAPS.lifesteal);
  assert.ok(Math.abs(s.cooldownMult - (1 - config.STAT_CAPS.cdr)) < 1e-9);
  assert.ok(Math.abs(s.attackCooldown - base.attackCooldown / 1.5) < 1e-9);
  assert.ok(s.cp > base.cp);
});

test('set 2/4 e 4/4', () => {
  const game = newGame();
  const piece = (slot) => createItem(game, { slot, setId: 'ratkin_king', level: 7 });
  game.equipped.helm = piece('helm');
  refreshHeroStats(game);
  assert.equal(game.hero.stats.cleaveBleed, false);
  game.equipped.armor = piece('armor');
  refreshHeroStats(game);
  assert.equal(game.hero.stats.cleaveBleed, true);
  assert.equal(getSkillCost(game, 'whirlwind'), config.SKILL_BY_ID.whirlwind.mana);
  game.equipped.pants = piece('pants');
  game.equipped.boots = piece('boots');
  refreshHeroStats(game);
  assert.equal(getSkillCost(game, 'whirlwind'), Math.round(config.SKILL_BY_ID.whirlwind.mana * 0.7));
  assert.equal(game.hero.stats.whirlwindPull, true);
  assert.equal(game.equipped.boots.rarity, 'legendary');
  assert.equal(game.equipped.boots.affixes.length, 4);
});

test('Fendente sanguina col set, il Turbine attira i nemici', () => {
  const game = newGame();
  const mob = game.mobs.find((m) => m.def.id === 'wolf');
  Object.assign(game.hero, { x: mob.x - 60, y: mob.y, level: 5 });
  for (const slot of ['helm', 'armor', 'pants', 'boots']) game.equipped[slot] = createItem(game, { slot, setId: 'ratkin_king' });
  refreshHeroStats(game);
  game.hero.mana = game.hero.stats.maxMana;
  game.mobGrid.rebuild(game.mobs);
  game.hero.attackTarget = mob;
  assert.ok(castSkill(game, 'cleave'));
  assert.ok(mob.dead || mob.bleed);
  mob.x = game.hero.x + 180;
  mob.y = game.hero.y;
  mob.dead = false;
  mob.hp = mob.maxHp;
  game.mobGrid.rebuild(game.mobs);
  castSkill(game, 'whirlwind');
  assert.ok(Math.abs(mob.x - game.hero.x) < 180);
});

test('il Re lascia i pezzi mancanti del set', () => {
  const game = newGame();
  const king = game.mobs.find((m) => m.def.isBoss);
  const random = Math.random;
  Math.random = () => 0.01;
  try {
    for (let i = 0; i < 4; i++) dropLoot(game, king);
  } finally {
    Math.random = random;
  }
  const slots = game.drops.filter((d) => d.item?.setId).map((d) => d.item.slot);
  assert.deepEqual([...slots].sort(), ['armor', 'boots', 'helm', 'pants']);
});

test('Enhance: costi, bonus sulle stat base, Risvegli e cambio oggetto', () => {
  const game = newGame();
  game.gold = 1e8;
  game.fragments = 1e5;
  const before = computeHeroStats(game);
  const weaponAtk = game.equipped.weapon.stats.attack;
  const cost = config.getEnhanceCost(0);
  assert.ok(enhanceSlot(game, 'weapon'));
  assert.equal(game.gold, 1e8 - cost.gold);
  assert.equal(game.fragments, 1e5 - cost.fragments);
  for (let i = 1; i < 5; i++) enhanceSlot(game, 'weapon');
  assert.equal(game.enhance.weapon, 5);
  assert.equal(game.hero.stats.attack, Math.round(before.attack + weaponAtk * 0.3));
  assert.ok(Math.abs(game.hero.stats.crit - before.crit - 0.05) < 1e-9);
  game.inventory.push(bare(game, 'weapon'));
  equipItem(game, game.inventory.at(-1).uid);
  assert.equal(game.enhance.weapon, 5);
  // Il tetto segue il livello dell'eroe
  for (const [level, cap] of [[9, 5], [10, 8], [20, 10], [30, 13], [45, 15], [60, 18], [75, 20]]) {
    game.hero.level = level;
    for (let i = 0; i < 40; i++) enhanceSlot(game, 'weapon');
    assert.equal(game.enhance.weapon, cap, `Lv. ${level}`);
  }
  assert.equal(config.ENHANCE.maxLevel, 20);
  // Chi era già oltre tiene livello e bonus, ma non sale
  game.hero.level = 12;
  game.enhance.weapon = 15;
  const { attack } = computeHeroStats(game);
  assert.equal(enhanceSlot(game, 'weapon'), false);
  assert.equal(game.enhance.weapon, 15);
  game.enhance.weapon = 8;
  assert.ok(computeHeroStats(game).attack < attack);
});

test('Talenti: punti per livello, prerequisiti e reset gratuito', () => {
  const game = newGame();
  assert.equal(getFreePoints(game), 0);
  assert.equal(learnTalent(game, 'berserker_1a'), false, 'nessun punto');
  gainXp(game, 200000);
  const points = getFreePoints(game);
  assert.ok(points > 0);
  assert.equal(learnTalent(game, 'berserker_2a'), false, 'prima il gradino sotto');
  assert.ok(learnTalent(game, 'berserker_1a'));
  assert.equal(getFreePoints(game), points - 1);
  const { gold } = game;
  assert.ok(resetTalents(game));
  assert.equal(game.gold, gold);
  assert.equal(getFreePoints(game), points);
});

test('scudo sotto il 35% e spine', () => {
  const game = newGame();
  game.talents = { ranks: { bulwark_2a: 3 }, choices: {} };
  game.equipped.ring = bare(game, 'ring', { affixes: [{ key: 'thorns', value: 0.12 }] });
  refreshHeroStats(game);
  const mob = game.mobs.find((m) => m.def.id === 'wolf');
  const hpBefore = mob.hp;
  damageHero(game, 20, mob);
  assert.ok(mob.hp < hpBefore, 'le spine del gear');
  // Guardia Alzata: lo scudo arriva da solo in combattimento
  game.hero.combatTimer = 4;
  updateProcs(game, 0.05);
  assert.ok(game.hero.shield > 0);
  const { hp } = game.hero;
  damageHero(game, 10, mob);
  assert.equal(game.hero.hp, hp);
});

test('auto-smonta solo i filtri attivi, mai i protetti', () => {
  const game = newGame();
  toggleAutoSalvage(game, 'common');
  toggleAutoSalvage(game, 'legendary');
  assert.equal(game.autoSalvage.legendary, undefined);
  dropItem(game, game.hero, createItem(game, { rarity: 'common' }), { spread: 0 });
  dropItem(game, game.hero, createItem(game, { rarity: 'legendary' }), { spread: 0 });
  updateDrops(game, 0.05);
  assert.equal(game.inventory.length, 1);
  assert.equal(game.inventory[0].rarity, 'legendary');
  assert.equal(game.fragments, config.RARITIES.common.fragments);
});

test('zaino pieno: i protetti non vengono mai venduti in automatico', () => {
  const game = newGame();
  game.inventory = Array.from({ length: config.INVENTORY_SIZE }, () => createItem(game, { rarity: 'rare' }));
  const epic = createItem(game, { rarity: 'epic' });
  assert.ok(addItem(game, epic));
  assert.ok(game.inventory.includes(epic));

  game.inventory = Array.from({ length: config.INVENTORY_SIZE }, () => createItem(game, { rarity: 'epic' }));
  dropItem(game, game.hero, createItem(game, { rarity: 'legendary' }), { spread: 0 });
  assert.equal(canCollect(game, game.drops[0]), false);
  updateDrops(game, 0.05);
  assert.equal(game.drops.length, 1);

  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.drops.filter((d) => d.item?.rarity === 'legendary').length, 1);
});

test('migrazione di un salvataggio di Fase 1', () => {
  const old = JSON.parse(fs.readFileSync(new URL('./fixtures/save-fase1.json', import.meta.url), 'utf8'));
  old.lastSavedAt = Date.now();
  store.set('idle_rpg_save_v1', JSON.stringify(old));
  const game = new Game({ sound });
  assert.equal(game.hasSave, true);
  assert.equal(game.hero.level, old.hero.level);
  const refund = computeSkillRefund(old.skillLevels);
  assert.equal(game.gold, old.gold + refund.gold);
  assert.equal(game.fragments, old.fragments + refund.fragments);
  assert.equal(game.inventory.filter((i) => i.slot !== 'relic').length, old.inventory.length);
  assert.equal(game.equipped.ring.name, old.equipped.ring.name);
  assert.deepEqual(game.equipped.ring.affixes, []);
  assert.deepEqual(game.quest, old.quest);
  // Dallo Step 9 gli artefatti sono Reliquie: la prima equipaggiata, le altre nello zaino
  const relics = [game.equipped.relic, ...game.inventory.filter((i) => i.slot === 'relic')];
  assert.deepEqual(relics.map((r) => r.relicId), old.progression.relics);
  assert.equal(game.enhance.weapon, 0);
  assert.deepEqual(game.talents, { ranks: {}, choices: {} });
  assert.deepEqual(game.autoSalvage, { common: false, uncommon: false, rare: false, epic: false });
  assert.ok(store.has('idle_rpg_save_v1_pre2a'));
});

test('salva e ricarica senza perdite', () => {
  const game = newGame();
  gainXp(game, 20000);
  game.gold = 5000;
  game.fragments = 500;
  enhanceSlot(game, 'armor');
  assert.ok(learnTalent(game, 'berserker_1a'));
  game.equipped.ring = bare(game, 'ring', { affixes: [{ key: 'cdr', value: 0.05 }] });
  toggleAutoSalvage(game, 'uncommon');
  game.equipped.helm = createItem(game, { slot: 'helm', setId: 'ratkin_king' });
  refreshHeroStats(game);
  saveGame(game);
  const snapshot = JSON.stringify([game.enhance, game.talents, game.autoSalvage, game.equipped, game.hero.stats]);
  assert.ok(loadGame(game));
  assert.equal(JSON.stringify([game.enhance, game.talents, game.autoSalvage, game.equipped, game.hero.stats]), snapshot);
  assert.ok(getSkillCooldown(game, 'cleave') < config.SKILL_BY_ID.cleave.cooldown);
});

test('clic: terreno ignorato, mob inseguito, drop raccolto, NPC apre le quest', () => {
  const game = newGame();
  assert.equal(orderAt(game, game.hero.x + 120, game.hero.y + 120), false);
  assert.equal(game.hero.moveTarget, null);

  const elder = config.ZONE.npcs[0];
  assert.ok(orderAt(game, elder.x, elder.y));
  run(game, 2);
  assert.equal(game.panel, 'quest');
  assert.equal(game.hero.order, null);
  game.panel = null;

  dropItem(game, { x: game.hero.x + 180, y: game.hero.y }, createItem(game, { rarity: 'rare' }), { spread: 0 });
  toggleAuto(game, true);
  assert.ok(orderAt(game, game.drops[0].x, game.drops[0].y));
  run(game, 3);
  assert.equal(game.inventory.length, 1);

  toggleAuto(game, false);
  gainXp(game, 5000);
  const mob = game.mobs.find((m) => m.def.id === 'ratkin');
  Object.assign(game.hero, { x: mob.x - 200, y: mob.y });
  assert.ok(orderAt(game, mob.x, mob.y));
  run(game, 8);
  assert.ok(mob.dead);
});

test('dieci minuti di AFK con gear e talenti senza errori', () => {
  const game = newGame();
  gainXp(game, 20000);
  game.talents = { ranks: { berserker_1a: 4, berserker_1b: 2, bulwark_1a: 2, warlord_1a: 2 }, choices: {} };
  for (const slot of ['helm', 'armor', 'pants', 'boots']) game.equipped[slot] = createItem(game, { slot, setId: 'ratkin_king', level: 7 });
  refreshHeroStats(game);
  toggleAuto(game, true);
  run(game, 600);
  assert.ok(game.kills > 20, `kills=${game.kills}`);
  assert.ok(Number.isFinite(game.hero.hp) && Number.isFinite(game.hero.stats.cp));
});
