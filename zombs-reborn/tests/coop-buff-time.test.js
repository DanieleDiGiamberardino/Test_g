// Co-op: nessun buff deve mai mostrare `NaN`, né appena arriva lo snapshot né se il server non manda la durata
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { sound, restoreRandom } from './helpers3b.js';
import { coopGame, openField, hero, makeSave, step } from './helpers-coop.js';

const { spawnArea } = await import('../src/game/ProjectileSystem.js');
const { listActiveBuffs } = await import('../src/game/BuffSystem.js');
const { buildState } = await import('../src/net/Snapshot.js');
const { applyState, updateTimers } = await import('../src/net/ViewState.js');
const { createView } = await import('../src/net/CoopView.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { secondsLabel, secondsLeft, sweepShare } = await import('../src/ui/BuffHud.js');

afterEach(restoreRandom);

// La vista di h1 appena applicato lo snapshot, prima del fotogramma successivo
function snapshotView(game) {
  const view = createView(importHero(makeSave('cleric', 30), sound), { sound });
  view.youId = 'h1';
  const state = game.party.runAs('h1', () => buildState(game, game.party.members.get('h1')));
  applyState(view, state, { seed: game.worldSeed, cards: new Map(), tick: game.tick });
  // Posizione predetta: `updateViewFrame` la scrive solo al fotogramma
  Object.assign(view.hero, { x: hero(game, 'h1').x, y: hero(game, 'h1').y });
  return view;
}

function assertClean(view, id) {
  const buff = listActiveBuffs(view).find((b) => b.id === id);
  assert.ok(buff, `manca ${id}`);
  for (const b of listActiveBuffs(view)) {
    assert.ok(Number.isFinite(b.time) && Number.isFinite(b.duration), `${b.id}: ${b.time}/${b.duration}`);
    assert.doesNotMatch(`${secondsLabel(b.time)}|${secondsLeft(b.time)}|${sweepShare(b.time, b.duration)}`, /NaN|undefined/);
  }
  return buff;
}

test('Cerchio Consacrato: i secondi ci sono già allo snapshot', () => {
  const game = coopGame([['cleric', 30], ['warrior', 30], ['cleric', 30]]);
  openField(game);
  game.mobs = [];
  game.party.runAs('h1', () => spawnArea(game, {
    x: game.hero.x, y: game.hero.y, radius: 120, duration: 6, interval: 0.5, style: 'consecrate',
  }));
  step(game, 0.5);
  const view = snapshotView(game);
  const early = assertClean(view, 'consecrated_ground').time;
  assert.ok(early > 5 && early <= 6, String(early));
  updateTimers(view, game.tick);
  assert.equal(assertClean(view, 'consecrated_ground').time, early);
});

test('veleno di spedizione: il server non manda la durata, l’HUD la lascia vuota', () => {
  const game = coopGame([['cleric', 30], ['warrior', 30]]);
  const view = snapshotView(game);
  view.dungeon = { poison: {} };
  const poison = assertClean(view, 'poison');
  assert.equal(secondsLabel(poison.time), '');
  assert.equal(secondsLeft(poison.time), '');
  // Se c'è anche il morso di un nemico, i suoi secondi valgono
  view.hero.venom = { time: 2.4 };
  assert.equal(secondsLabel(assertClean(view, 'poison').time), 3);
});

test('il formatter non scrive mai NaN', () => {
  for (const bad of [undefined, null, NaN, Infinity, '4', -1, 0]) {
    assert.equal(secondsLabel(bad), '', String(bad));
    assert.equal(secondsLeft(bad), '', String(bad));
    assert.equal(sweepShare(bad, 6), 1, String(bad));
  }
  assert.equal(sweepShare(3, NaN), 1);
  assert.equal(secondsLabel(3.2), 4);
  assert.equal(secondsLabel(120), '');
  assert.equal(secondsLeft(3.25), 'Restano 3.3s');
  assert.equal(sweepShare(3, 6), '0.500');
});
