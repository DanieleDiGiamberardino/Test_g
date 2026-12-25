// Tappa 3B: Auto-Equip a un clic
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, refill } from './helpers3b.js';

const auto = await import('../src/game/AutoEquipSystem.js');
const { bagHtml } = await import('../src/ui/role/BagSection.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const make = (game, slot, stats, extra = {}) => ({
  uid: game.nextUid++, slot, rarity: 'rare', level: 1, name: `${slot} ${game.nextUid}`, stats, affixes: [], locked: false, ...extra,
});

function bare(level = 30) {
  const game = newGame(level);
  for (const slot of Object.keys(game.equipped)) game.equipped[slot] = null;
  game.inventory = [];
  refill(game);
  return game;
}

const button = (game) => /<button[^>]*data-action="autoequip"[^>]*>/.exec(bagHtml(game))[0];

test('un solo pulsante, nessun blocco Set né Annulla', () => {
  const game = bare();
  const html = bagHtml(game);
  assert.equal(html.match(/data-action="autoequip"/g).length, 1);
  assert.doesNotMatch(html, /Mantieni|Annulla|equip-banner/);
  assert.match(button(game), /disabled/);
});

test('il pulsante torna attivo appena arriva un pezzo superiore, Leggendari compresi', () => {
  const game = bare();
  game.equipped.helm = make(game, 'helm', { defense: 50 });
  refill(game);
  game.inventory.push(make(game, 'helm', { defense: 10 }));
  assert.match(button(game), /disabled/);
  const legendary = make(game, 'helm', { defense: 400 }, { rarity: 'legendary', locked: true });
  game.inventory.push(legendary);
  assert.doesNotMatch(button(game), /disabled/);
  const cp = game.hero.stats.cp;
  assert.ok(auto.applyAutoEquip(game));
  assert.equal(game.equipped.helm, legendary);
  assert.ok(game.hero.stats.cp > cp);
  assert.match(button(game), /disabled/);
  assert.equal(game.toasts.at(-1).ms, 2000);
});
