import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, newGame, resetWorld, restoreRandom, damageMob, config } from './helpers3b.js';

const { getTacticalMap, toggleMap } = await import('../src/game/MapModel.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { healHero } = await import('../src/game/HeroSystem.js');
const { updateEffects, addFloatingText, clearEffects } = await import('../src/game/Effects.js');
const { spawnFx, updateFx } = await import('../src/game/VisualFx.js');
const { dropItem, createItem } = await import('../src/game/LootSystem.js');
const { createTrackerState, UI_PREFS_KEY } = await import('../src/ui/questTrackerState.js');
const { buildMapLabels } = await import('../src/ui/MapPanel.js');
const { boxesOverlap, LAYOUT_SIZE } = await import('../src/ui/mapLayout.js');
const { SLOT_SVGS, SKILL_SVGS, RELIC_SVGS, BEAST_SVGS, UI_SVGS } = await import('../src/ui/icons.js');

const { ZONES, ENEMY_TYPES, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES } = { ...config, ...(await import('../src/data/fx.js')) };
beforeEach(resetWorld);
afterEach(restoreRandom);

function at(zoneId, level = 24) {
  // Si viaggia al cap e poi si prende il livello voluto: le regioni nuove hanno soglie di accesso
  const game = newGame(30);
  if (zoneId !== 'lightshire') assert.ok(travelTo(game, zoneId));
  game.hero.level = level;
  return game;
}

const marked = (model, mark = 'primary') => [...model.areas, ...model.pois].filter((a) => a.quest === mark).map((a) => a.id);

test('Mappa: aree e luoghi di Lightshire vengono da zones.js ed enemies.js', () => {
  const model = getTacticalMap(at('lightshire', 1));
  const zone = ZONES.lightshire;
  assert.deepEqual(model.areas.map((a) => [a.id, a.x, a.y]), zone.spawns.map((s) => [s.id, s.x, s.y]));
  assert.deepEqual(model.areas.map((a) => a.label), ['Ratkin Lv. 1', 'Ratkin Lv. 1', 'Lupi Lv. 4', 'Re dei Ratkin Lv. 7']);
  assert.deepEqual(model.pois.map((p) => p.label), ['Villaggio', 'Portale Mitico', 'Portale di Lightshire', 'Varco di Valscura', 'Pista del Deserto', 'Anziano Aldo', 'Guardia Brina']);
});

test('Mappa: Valscura con le fasce di livello, l’accampamento e il portale del Campo', () => {
  const model = getTacticalMap(at('valscura'));
  assert.deepEqual(model.areas.map((a) => a.label), [
    'Predoni Lv. 7–8', 'Predoni Lv. 8–9', 'Guardiani Lv. 9–10', 'Cultisti Lv. 11–12', 'Signore delle Ceneri Lv. 13',
  ]);
  assert.deepEqual(model.pois.map((p) => p.kind), ['safe', 'portal', 'waypoint', 'exit', 'exit', 'npc']);
  assert.equal(model.pois[0].label, 'Accampamento');
});

test('Mappa: le etichette non si sovrappongono e restano nel riquadro', () => {
  for (const zoneId of Object.keys(ZONES)) {
    for (const level of [8, 12, 24]) {
      resetWorld();
      const labels = buildMapLabels(getTacticalMap(at(zoneId, level)));
      for (const [i, a] of labels.entries()) {
        assert.ok(a.x - a.w / 2 >= 0 && a.x + a.w / 2 <= LAYOUT_SIZE && a.y - a.h / 2 >= 0 && a.y + a.h / 2 <= LAYOUT_SIZE, a.label);
        for (const b of labels.slice(i + 1)) assert.ok(!boxesOverlap(a, b), `${zoneId}/${level}: ${a.label} su ${b.label}`);
      }
    }
  }
});

test('Mappa: la meta della Campagna è sempre in oro, la zona di allenamento è a parte finché serve', () => {
  const training = (model) => marked(model, 'secondary');
  assert.deepEqual(marked(getTacticalMap(at('lightshire', 1))), ['king_lair']);
  assert.deepEqual(training(getTacticalMap(at('lightshire', 1))), ['ratkin_warren']);
  assert.deepEqual(training(getTacticalMap(at('lightshire', 4))), ['wolf_woods']);
  assert.deepEqual(marked(getTacticalMap(at('lightshire', 8))), ['king_lair']);
  assert.deepEqual(training(getTacticalMap(at('lightshire', 8))), []);
  const game = at('valscura', 10);
  game.milestones.done.m_king = game.milestones.claimed.m_king = true;
  assert.deepEqual(marked(getTacticalMap(game)), ['lord_lair']);
  assert.deepEqual(training(getTacticalMap(game)), ['guard_west']);
  game.hero.level = 13;
  assert.deepEqual([marked(getTacticalMap(game)), training(getTacticalMap(game))], [['lord_lair'], []]);
});

test('Mappa: se l’obiettivo è altrove si evidenzia il varco; nel Dungeon non c’è mappa', () => {
  assert.deepEqual(marked(getTacticalMap(at('valscura', 8))), ['gate_lightshire']);
  const game = newGame(30);
  game.dungeon = {};
  assert.equal(getTacticalMap(game), null);
});

test('Mappa: M e N aprono la scheda giusta e lo stesso tasto richiude', () => {
  const game = newGame(5);
  toggleMap(game, 'zone');
  assert.deepEqual([game.panel, game.mapTab], ['map', 'zone']);
  toggleMap(game, 'travel');
  assert.deepEqual([game.panel, game.mapTab], ['map', 'travel']);
  toggleMap(game, 'travel');
  assert.equal(game.panel, null);
});

test('Quest Tracker: espandi e comprimi restano salvati, anche senza storage', () => {
  const state = createTrackerState();
  assert.equal(state.isExpanded(), false);
  assert.equal(state.toggle(), true);
  assert.equal(store.get(UI_PREFS_KEY), '1');
  assert.equal(createTrackerState().isExpanded(), true);
  const broken = createTrackerState({ getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } });
  assert.equal(broken.toggle(), true);
  assert.equal(broken.isExpanded(), true);
});

test('effetti visivi: nessun Math.random e nessun effetto sul combattimento', () => {
  const game = newGame(12);
  clearEffects(game);
  const snapshot = () => JSON.stringify([game.hero.hp, game.hero.xp, game.gold, game.mobs.map((m) => m.hp)]);
  const before = snapshot();
  Math.random = () => { throw new Error('Math.random usato da un effetto visivo'); };
  for (const type of ['crit', 'kill', 'levelup', 'quest']) spawnFx(game, type, 0, 0);
  addFloatingText(game, 0, 0, '1', '#fff', 1, 'crit');
  for (let i = 0; i < 100; i++) updateEffects(game, 0.05);
  updateFx(game, 5);
  assert.equal(game.fx.length, 0);
  assert.equal(snapshot(), before);
});

test('numeri: critico, cure raggruppate e rigenerazione silenziosa', () => {
  const game = newGame(12);
  clearEffects(game);
  damageMob(game, game.mobs[0], 5, { isCrit: true, silent: true });
  assert.equal(game.floatingTexts.at(-1).kind, 'crit');
  assert.ok(TEXT_STYLES.crit.size > TEXT_STYLES.normal.size);
  clearEffects(game);
  game.hero.hp = 10;
  healHero(game, 5, { show: false });
  updateEffects(game, 0.6);
  assert.equal(game.floatingTexts.length, 0);
  healHero(game, 4);
  healHero(game, 3);
  updateEffects(game, 0.6);
  assert.deepEqual(game.floatingTexts.map((t) => [t.text, t.kind]), [['+7', 'heal']]);
  assert.equal(game.hero.hp, 22);
});

test('ogni drop di pregio ha il suo rintocco: Raro, Epico, Leggendario, Set', () => {
  const game = newGame(12);
  const played = [];
  game.sound = new Proxy({}, { get: (t, k) => () => played.push(k) });
  dropItem(game, game.hero, createItem(game, { slot: 'ring', rarity: 'legendary' }));
  dropItem(game, game.hero, createItem(game, { slot: 'helm', setId: 'ashen' }));
  dropItem(game, game.hero, createItem(game, { slot: 'ring', rarity: 'epic' }));
  dropItem(game, game.hero, createItem(game, { slot: 'ring', rarity: 'rare' }));
  dropItem(game, game.hero, createItem(game, { slot: 'ring', rarity: 'common' }));
  assert.deepEqual(played, ['playLegendaryDrop', 'playSetDrop', 'playEpicDrop', 'playRareDrop']);
});

test('ogni slot, skill, artefatto e voce del Bestiario ha un’icona', () => {
  for (const s of ITEM_SLOTS) assert.ok(SLOT_SVGS[s.id], s.id);
  for (const s of SKILLS) assert.ok(SKILL_SVGS[s.id], s.id);
  for (const id of Object.keys(RELICS)) assert.ok(RELIC_SVGS[id], id);
  for (const b of BESTIARY) assert.ok(BEAST_SVGS[b.id], b.id);
  for (const id of ['chevron', 'expand', 'camp', 'gate']) assert.ok(UI_SVGS[id], id);
  for (const def of Object.values(ENEMY_TYPES)) assert.ok(def.shortName, def.id);
});
