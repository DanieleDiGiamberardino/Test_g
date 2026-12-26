// Tappa 6A.2: classe dei drop (Smart-Party), implicite d'arma, pulizia dei dati, Reliquie in percentuale
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, refill, createItem, dummy, near, damageMob } from './helpers3b.js';
import { coopGame } from './helpers-coop.js';

const { classWeights, CLASS_IMPLICITS } = await import('../src/data/classLoot.js');
const { stampClass, rollClass } = await import('../src/game/ClassLoot.js');
const { cleanClassFields } = await import('../src/game/ClassFields.js');
const { clampItem } = await import('../src/coop/HeroImport.js');
const { normalizeItem } = await import('../src/game/ItemData.js');
const { refreshHeroStats } = await import('../src/game/HeroStats.js');
const { setSetting } = await import('../src/core/Settings.js');
const { createRelic } = await import('../src/game/RelicSystem.js');
const { equipItem } = await import('../src/game/InventorySystem.js');
const { RNG } = await import('../src/core/RNG.js');

beforeEach(resetWorld);
afterEach(() => { restoreRandom(); setSetting('allClassLoot', false); });

const weights = (own, party) => classWeights(own, party);
const weapon = (game, rarity = 'legendary') => createItem(game, { slot: 'weapon', rarity, level: 30 });

test('pesi Smart-Party: 85/15, 60/30/10, 55/35/10', () => {
  near(weights('warrior', ['warrior']).warrior, 0.85);
  near(weights('warrior', ['warrior', 'warrior']).mage, 0.05);
  const duo = weights('warrior', ['warrior', 'mage']);
  assert.deepEqual([duo.warrior, duo.mage, duo.archer, duo.cleric], [0.6, 0.3, 0.05, 0.05]);
  assert.deepEqual(weights('warrior', ['warrior', 'warrior', 'mage']), duo);
  const trio = weights('warrior', ['warrior', 'mage', 'cleric']);
  assert.deepEqual([trio.warrior, trio.mage, trio.cleric, trio.archer], [0.55, 0.175, 0.175, 0.1]);
  for (const w of [duo, trio]) near(Object.values(w).reduce((a, b) => a + b), 1);
});

function share(game, samples = 20000) {
  const rng = new RNG(99);
  const count = { warrior: 0, mage: 0, archer: 0, cleric: 0 };
  for (let i = 0; i < samples; i++) count[rollClass(game, rng)] += 1 / samples;
  return count;
}

test('tiri: Solo 85%, con il toggle 25% ciascuna, in Trio dal punto di vista di ognuno', () => {
  const solo = newGame();
  assert.ok(Math.abs(share(solo).warrior - 0.85) < 0.01);
  setSetting('allClassLoot', true);
  assert.ok(Object.values(share(solo)).every((v) => Math.abs(v - 0.25) < 0.01));
  const squad = coopGame([['warrior', 30], ['mage', 30], ['cleric', 30]]);
  squad.party.runAs('h2', () => {
    const got = share(squad);
    assert.ok(Math.abs(got.mage - 0.55) < 0.015, 'in squadra il toggle non conta');
    assert.ok(Math.abs(got.archer - 0.1) < 0.01);
  });
});

test('la classe non sposta Math.random; arma, nome e implicita coerenti', () => {
  const game = newGame();
  const item = weapon(game);
  Math.random = () => assert.fail('il generatore è proprio');
  stampClass(game, item);
  assert.ok(CLASS_IMPLICITS[item.classId].some((i) => i.key === item.implicit.key));
  assert.ok(item.power);
  restoreRandom();
  const helm = stampClass(game, createItem(game, { slot: 'helm', rarity: 'legendary', level: 30 }));
  assert.equal(helm.classId, undefined);
  const ring = stampClass(game, createItem(game, { slot: 'ring', rarity: 'epic', level: 30 }));
  assert.equal(ring.classId, undefined);
  const own = stampClass(game, createItem(game, { slot: 'ring', rarity: 'legendary', level: 30 }), { own: true });
  assert.equal(own.classId, 'warrior');
  assert.equal(own.implicit, undefined);
});

test('implicita: vale per la sua classe, spenta per le altre', () => {
  const game = newGame();
  const item = { ...weapon(game), classId: 'warrior', affixes: [], implicit: { key: 'defensePct', value: 0.08 } };
  game.equipped.weapon = { ...item, implicit: undefined };
  refreshHeroStats(game);
  const base = game.hero.stats.defense;
  game.equipped.weapon = item;
  refreshHeroStats(game);
  assert.ok(game.hero.stats.defense > base);
  game.equipped.weapon = { ...item, classId: 'mage' };
  refreshHeroStats(game);
  assert.equal(game.hero.stats.defense, base);
});

test('pulizia di salvataggi e import: valori nei tetti, potere solo della classe giusta', () => {
  const game = newGame();
  const item = { ...weapon(game), classId: 'mage', implicit: { key: 'aoePct', value: 9 }, power: 'longCry' };
  for (const clean of [cleanClassFields(item), normalizeItem(item), clampItem(item)]) {
    assert.equal(clean.implicit.value, 0.1);
    assert.equal(clean.power, undefined);
  }
  assert.equal(cleanClassFields({ ...item, implicit: { key: 'crit', value: 0.04 } }).implicit, undefined);
  assert.equal(cleanClassFields({ ...item, classId: 'bard' }).classId, undefined);
  const epic = { ...item, rarity: 'epic', power: 'frozenChain' };
  assert.equal(cleanClassFields(epic).power, undefined);
  assert.equal(cleanClassFields({ ...item, slot: 'helm' }).classId, undefined);
  // Le armi dei salvataggi vecchi restano come sono
  const old = weapon(game);
  assert.deepEqual(cleanClassFields(old), old);
});

test('Cuore di Ferro e Calice Ematico in percentuale, con il Grado', () => {
  const game = newGame();
  const base = game.hero.stats.maxHp;
  const wear = (id, grade) => {
    const relic = createRelic(game, id, grade);
    game.inventory.push(relic);
    equipItem(game, relic.uid);
  };
  wear('iron_heart', 1);
  assert.ok(Math.abs(game.hero.stats.maxHp - base * 1.12) <= 1);
  wear('iron_heart', 5);
  assert.ok(Math.abs(game.hero.stats.maxHp - base * 1.24) <= 1);
  for (const [grade, pct] of [[1, 0.03], [5, 0.06]]) {
    wear('vampirism', grade);
    refill(game);
    const mob = dummy(game);
    Object.assign(mob, { hp: 1 });
    game.hero.hp = 1;
    damageMob(game, mob, 50);
    assert.ok(Math.abs(game.hero.hp - 1 - game.hero.stats.maxHp * pct) <= 1, `grado ${grade}`);
  }
});
