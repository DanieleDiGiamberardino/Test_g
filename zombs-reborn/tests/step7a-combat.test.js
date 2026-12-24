import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  sound, seedRandom, resetWorld, restoreRandom, refill, createItem, castSkill, enterDungeon, toggleAuto, hitMob, config, Game, store,
} from './helpers3b.js';

const { initState } = await import('../src/game/GameState.js');
const { applyState, hasState } = await import('../src/game/ComboSystem.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { CLASS_IDS, COMBOS, JUDGEMENT } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function classGame(classId, level = 10, seed = 1) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  initState(game, seed * 1000, classId);
  game.relicDraft = null;
  game.hero.level = level;
  refill(game);
  return game;
}

// Campo aperto, `count` nemici immortali a `distance` dall'eroe
function pack(game, count, distance) {
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900 });
  const mobs = game.mobs.filter((m) => !m.def.isBoss).slice(0, count);
  mobs.forEach((m, i) => {
    const at = { x: 1440 + distance + i * 40, y: 900 };
    Object.assign(m, at, { homeX: at.x, homeY: at.y, hp: 1e7, maxHp: 1e7, state: 'idle' });
  });
  game.mobs = mobs;
  game.packs = [];
  game.mobGrid.rebuild(mobs);
  return mobs;
}

const step = (game, seconds) => { for (let t = 0; t < seconds - 1e-9; t += 0.05) { game.update(0.05); game.relicDraft = null; } };
const texts = (game) => game.floatingTexts.map((t) => t.text);

test('l’attacco a distanza parte come proiettile e colpisce da lontano', () => {
  const game = classGame('archer');
  const [mob] = pack(game, 1, 250);
  game.hero.attackTarget = mob;
  step(game, 0.05);
  assert.equal(game.projectiles.length, 1);
  assert.equal(mob.hp, mob.maxHp, 'non è istantaneo');
  step(game, 0.6);
  assert.ok(mob.hp < mob.maxHp);
  assert.ok(Math.hypot(mob.x - game.hero.x, mob.y - game.hero.y) > 100);
});

test('il Tiro Perforante trapassa, la Palla di Fuoco esplode, le aree battono a intervalli', () => {
  let game = classGame('archer');
  let mobs = pack(game, 3, 120);
  game.hero.swingCooldown = 99;
  game.hero.attackTarget = mobs[0];
  assert.ok(castSkill(game, 'pierce'));
  step(game, 0.6);
  assert.ok(mobs.every((m) => m.hp < m.maxHp));

  game = classGame('mage');
  mobs = pack(game, 2, 150);
  game.hero.swingCooldown = 99;
  game.hero.attackTarget = mobs[0];
  assert.ok(castSkill(game, 'fireball'));
  step(game, 0.6);
  assert.ok(mobs.every((m) => m.hp < m.maxHp && hasState(m, 'burn')));

  game = classGame('archer');
  mobs = pack(game, 1, 300);
  Math.random = () => 0.5;
  game.hero.swingCooldown = 99;
  game.hero.attackTarget = mobs[0];
  // Fermo sotto la pioggia: si contano i colpi
  mobs[0].def = { ...mobs[0].def, speed: 0 };
  assert.ok(castSkill(game, 'rain'));
  let ticks = 0;
  let hp = mobs[0].hp;
  for (let i = 0; i < 70; i++) {
    game.hero.swingCooldown = 99;
    step(game, 0.05);
    if (mobs[0].hp < hp) ticks++;
    hp = mobs[0].hp;
  }
  assert.equal(ticks, 5);
  assert.equal(game.areas.length, 0);
});

test('cambiando zona proiettili e aree spariscono; dal villaggio non si spara', () => {
  const game = classGame('mage', 12);
  const [mob] = pack(game, 1, 200);
  game.hero.attackTarget = mob;
  step(game, 0.05);
  assert.equal(game.projectiles.length, 1);
  assert.ok(travelTo(game, 'valscura'));
  assert.equal(game.projectiles.length + game.areas.length, 0);

  const home = classGame('mage');
  const target = home.mobs[0];
  Object.assign(home.hero, { x: 1440, y: 2320, attackTarget: null });
  Object.assign(target, { x: 1560, y: 2320, homeX: 1560, homeY: 2320 });
  home.mobGrid.rebuild(home.mobs);
  assert.equal(castSkill(home, 'fireball'), false);
  step(home, 0.05);
  assert.equal(home.projectiles.length, 0);
});

test('AFK a distanza: attacca, usa le skill e arretra dai nemici vicini', () => {
  for (const classId of ['mage', 'archer', 'cleric']) {
    const game = classGame(classId);
    const [mob] = pack(game, 1, 30);
    mob.state = 'chase';
    toggleAuto(game, true);
    // Il nemico sta a destra: arretrare (o balzare) porta a sinistra
    step(game, 0.1);
    assert.ok(game.hero.x < 1440, `${classId} arretra`);
    step(game, 4);
    assert.ok(mob.hp < mob.maxHp, classId);
    assert.ok(Object.values(game.skillCd).some((cd) => cd > 0), `${classId} usa le skill`);
  }
  assert.equal(classGame('warrior').hero.kite ?? null, null);
});

test('il Chierico in AFK si cura quando gli HP scendono', () => {
  const game = classGame('cleric');
  const [mob] = pack(game, 1, 100);
  mob.def = { ...mob.def, damage: 0 };
  game.hero.hp = game.hero.stats.maxHp * 0.4;
  toggleAuto(game, true);
  step(game, 1);
  assert.ok(game.skillCd.healwave > 0);
  assert.ok(game.hero.hp > game.hero.stats.maxHp * 0.55);
});

test('Frantumazione, Detonazione, Breccia: innesco, esplosione, ricarica per bersaglio', () => {
  const cases = [
    ['frozen', 'fireball', 'mage', COMBOS.shatter],
    ['burn', 'chain', 'mage', COMBOS.ignite],
    ['mark', 'charge', 'warrior', COMBOS.breach],
  ];
  for (const [state, skillId, classId, combo] of cases) {
    const game = classGame(classId);
    const [mob] = pack(game, 1, 80);
    applyState(mob, state);
    hitMob(game, mob, 1, { skillId });
    assert.ok(texts(game).includes(combo.name), combo.name);
    assert.equal(hasState(mob, state), false, 'lo stato si consuma');
    applyState(mob, state);
    hitMob(game, mob, 1, { skillId });
    assert.equal(texts(game).filter((t) => t === combo.name).length, 1, 'ricarica interna');
    step(game, 3.2);
    applyState(mob, state);
    hitMob(game, mob, 1, { skillId });
    assert.ok(texts(game).includes(combo.name), 'di nuovo dopo la ricarica');
  }
});

test('un colpo non detona il proprio stato e un branco dà una sola esplosione', () => {
  const game = classGame('mage');
  const mobs = pack(game, 3, 80);
  hitMob(game, mobs[0], 1, { skillId: 'fireball' });
  assert.ok(hasState(mobs[0], 'burn'));
  assert.ok(!texts(game).includes(COMBOS.shatter.name));
  mobs.forEach((m) => applyState(m, 'frozen'));
  for (const m of mobs) hitMob(game, m, 1, { skillId: 'fireball' });
  assert.equal(texts(game).filter((t) => t === COMBOS.shatter.name).length, 1);
  assert.ok(mobs.every((m) => m.sunder > 0));
});

test('la Breccia alza i danni subiti; il Giudizio Sacro ridà Mana dentro il Cerchio', () => {
  const game = classGame('cleric');
  const [mob] = pack(game, 1, 80);
  applyState(mob, 'mark');
  hitMob(game, mob, 1, { skillId: 'hammer' });
  assert.ok(mob.breach > 0);

  applyState(mob, 'consecrated');
  game.hero.mana = 0;
  mob.comboCd = {};
  hitMob(game, mob, 1, { skillId: 'hammer' });
  assert.ok(texts(game).includes(JUDGEMENT.name));
  assert.equal(game.hero.mana, JUDGEMENT.mana);
});

// Duello col Re dei Ratkin in AFK, gear Non Comune
function kingDuel(classId, seed) {
  seedRandom(seed * 77);
  const game = classGame(classId, 7, seed);
  for (const { id } of config.ITEM_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: 'uncommon', level: 4 });
  refill(game);
  const king = game.mobs.find((m) => m.def.id === 'ratkin_king');
  Object.assign(game, { mobs: [king], packs: [] });
  game.quest = { index: 4, progress: 0 };
  Object.assign(game.hero, { x: king.x, y: king.y + 220 });
  game.mobGrid.rebuild(game.mobs);
  toggleAuto(game, true);
  let t = 0;
  for (; t < 120 && !king.dead && !game.hero.dead; t += 0.05) step(game, 0.05);
  assert.ok(king.dead, `${classId} batte il Re (seed ${seed})`);
  return t;
}

test('equilibrio Solo: le 4 classi abbattono il boss di Lightshire in tempi vicini', () => {
  const ttk = Object.fromEntries(CLASS_IDS.map((id) => [id, [1, 2, 3, 4, 5].reduce((sum, seed) => sum + kingDuel(id, seed), 0) / 5]));
  for (const id of CLASS_IDS) {
    assert.ok(ttk[id] / ttk.warrior > 0.7 && ttk[id] / ttk.warrior < 1.35, `${id}: ${ttk[id].toFixed(1)}s contro ${ttk.warrior.toFixed(1)}s`);
  }
});

test('ogni classe vince la prima spedizione a livello', () => {
  for (const classId of CLASS_IDS) {
    seedRandom(11);
    const game = classGame(classId, 30);
    for (const { id } of config.ITEM_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: 'epic', level: 30 });
    for (const id of Object.keys(game.enhance)) game.enhance[id] = 8;
    refill(game);
    assert.ok(enterDungeon(game, 'crypt'));
    toggleAuto(game, true);
    for (let t = 0; t < 95 && game.dungeon; t += 0.05) step(game, 0.05);
    assert.ok(game.dungeonClears.crypt, classId);
  }
});
