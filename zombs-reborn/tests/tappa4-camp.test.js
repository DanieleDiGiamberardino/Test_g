import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, saveGame, loadGame, config } from './helpers3b.js';

const { getZone } = await import('../src/game/ZoneSystem.js');
const { updateCamp, openStation, upgradeStation, stationLevel } = await import('../src/game/CampSystem.js');
const { forgeItem, forgeCost } = await import('../src/game/ForgeSystem.js');
const { transmute, chooseBlessing, spareRelics } = await import('../src/game/AltarSystem.js');
const { createRelic } = await import('../src/game/RelicSystem.js');
const { readAccount, updateAccount, loadAccount } = await import('../src/game/AccountStore.js');
const { interactNearby } = await import('../src/game/InteractionSystem.js');
const { refreshHeroStats } = await import('../src/game/HeroStats.js');
const { listActiveBuffs } = await import('../src/game/BuffSystem.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const rich = (game) => {
  game.gold = 1e9;
  game.fragments = 1e6;
  game.camp = updateAccount((a) => { a.sigils = 1000; });
};
const stand = (game, spot) => { game.hero.x = spot.x; game.hero.y = spot.y; };
// Un secondo eroe in memoria senza perdere quanto salvato (`newGame` svuota lo storage)
const keeping = (make) => {
  const saved = [...store];
  const made = make();
  store.clear();
  for (const [k, v] of saved) store.set(k, v);
  loadAccount(made);
  return made;
};
const inCamp = (level = 20) => {
  const game = newGame(level);
  game.inMenu = false;
  stand(game, getZone(game).camp.fire);
  return game;
};

test('le stazioni stanno in un anello stretto attorno al Falò, in entrambe le aree sicure', () => {
  const game = inCamp();
  for (const zone of Object.values(config.ZONES)) {
    // La Stalla è un edificio a parte, sul bordo del villaggio
    const { fire, dummy, stable, ...ring } = zone.camp;
    assert.equal(Boolean(stable), zone.id === 'lightshire');
    if (stable) assert.ok(Math.hypot(stable.x - fire.x, stable.y - fire.y) < zone.village.radius - 60);
    for (const p of [...Object.values(ring), zone.stash, zone.portal]) {
      assert.ok(Math.hypot(p.x - fire.x, p.y - fire.y) <= 140, zone.id);
    }
  }
  stand(game, getZone(game).camp.altar);
  assert.ok(interactNearby(game));
  assert.equal(game.panel, 'camp');
  assert.equal(game.campTab, 'altar');
});

test('Calore del Falò: si accende da vicino, vale XP e Oro senza CP e scorre solo fuori', () => {
  const game = inCamp();
  const { cp, xpPct, goldPct } = game.hero.stats;
  updateCamp(game, 1);
  assert.ok(!(game.warmth > 0));
  updateCamp(game, 0.6);
  assert.equal(game.warmth, 600);
  assert.ok(Math.abs(game.hero.stats.xpPct - xpPct - 0.08) < 1e-9);
  assert.ok(Math.abs(game.hero.stats.goldPct - goldPct - 0.05) < 1e-9);
  assert.equal(game.hero.stats.cp, cp);
  assert.ok(listActiveBuffs(game).some((b) => b.id === 'campfire' && b.category === 'major'));
  game.fireTimer = 0;
  stand(game, getZone(game).camp.board);
  updateCamp(game, 100);
  assert.equal(game.warmth, 600, 'nel villaggio il tempo è fermo');
  game.hero.x += 2000;
  game.panel = 'camp';
  updateCamp(game, 100);
  assert.equal(game.warmth, 500);
  assert.equal(game.panel, null, 'uscendo il Campo si chiude');
  updateCamp(game, 600);
  assert.equal(game.warmth, 0);
  assert.equal(game.hero.stats.xpPct, xpPct);
});

test('i potenziamenti costano Oro e Sigilli, arrivano al Lv. 5 e valgono per tutti gli slot', () => {
  const game = inCamp();
  assert.equal(upgradeStation(game, 'fire'), false, 'senza Sigilli');
  rich(game);
  const gold = game.gold;
  for (let i = 0; i < 4; i++) assert.ok(upgradeStation(game, 'fire'));
  assert.equal(upgradeStation(game, 'fire'), false);
  assert.equal(stationLevel(game, 'fire'), 5);
  assert.ok(game.gold < gold);
  assert.equal(readAccount().sigils, 1000 - 175);
  const other = keeping(() => newGame(1));
  assert.equal(other.camp.stations.fire, 5);
});

test('Forgia Mirata: slot esatto al livello dell’eroe; zaino pieno o fondi scarsi non spendono', () => {
  const game = inCamp(20);
  openStation(game, 'forge');
  game.gold = 1e9;
  game.fragments = 100;
  for (const { id } of config.GEAR_SLOTS) {
    const item = forgeItem(game, id, 'standard');
    assert.equal(item.slot, id);
    assert.equal(item.level, 20);
    assert.ok(['rare', 'epic'].includes(item.rarity), item.rarity);
  }
  const epic = forgeItem(game, 'ring', 'epic');
  assert.ok(['epic', 'legendary'].includes(epic.rarity));
  assert.equal(game.fragments, 100 - forgeCost(game, 'epic').fragments);
  const { gold } = game;
  game.gold = 0;
  assert.equal(forgeItem(game, 'ring', 'standard'), false);
  game.gold = gold;
  while (game.inventory.length < config.INVENTORY_SIZE) game.inventory.push({ ...epic, uid: game.nextUid++ });
  assert.equal(forgeItem(game, 'ring', 'standard'), false);
  assert.equal(game.gold, gold);
  assert.equal(game.inventory.length, config.INVENTORY_SIZE);
});

test('Trasmutazione: risorse o due doppie danno una Reliquia mancante', () => {
  const game = inCamp();
  rich(game);
  const first = transmute(game, 'resources');
  assert.equal(first.slot, 'relic');
  assert.equal(game.camp.sigils, 985);
  assert.equal(game.fragments, 1e6 - 120);
  assert.equal(transmute(game, 'duplicates'), false, 'niente doppie');
  const a = createRelic(game, first.relicId, 3);
  const b = createRelic(game, first.relicId);
  game.inventory.push(a, b);
  assert.equal(spareRelics(game).length, 2);
  const made = transmute(game, 'duplicates');
  assert.notEqual(made.relicId, first.relicId);
  const copies = game.inventory.filter((i) => i.relicId === first.relicId);
  assert.deepEqual(copies.map((i) => i.grade), [3], 'resta la copia migliore');
});

test('Benedizioni: dal Lv. 2, una per eroe, più forti con l’Altare', () => {
  const game = inCamp();
  rich(game);
  assert.equal(chooseBlessing(game, 'hunter'), false);
  upgradeStation(game, 'altar');
  const before = { ...game.hero.stats };
  assert.ok(chooseBlessing(game, 'hunter'));
  assert.ok(Math.abs(game.hero.stats.dropRate - before.dropRate - 0.08) < 1e-9);
  assert.ok(chooseBlessing(game, 'guardian'));
  assert.equal(game.hero.stats.dropRate, before.dropRate);
  assert.ok(game.hero.stats.maxHp > before.maxHp);
  assert.ok(chooseBlessing(game, 'fury'));
  upgradeStation(game, 'altar');
  refreshHeroStats(game);
  assert.ok(Math.abs(game.hero.stats.eliteDamage - 0.09) < 1e-9);
  assert.ok(Math.abs(game.hero.stats.bossDamage - before.bossDamage - 0.09) < 1e-9);
});

test('il calore si salva con l’eroe', () => {
  const game = inCamp();
  updateCamp(game, 2);
  saveGame(game);
  const other = keeping(() => newGame(1));
  loadGame(other);
  assert.equal(other.warmth, 600);
  assert.ok(other.hero.stats.xpPct >= 0.08);
});
