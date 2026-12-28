// Guida di Campagna: regione, luogo, punto e consigli per tutte le Pietre Miliari
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom } from './helpers3b.js';

const { MILESTONES, MILESTONE_BY_ID } = await import('../src/data/milestones.js');
const { guideFor, campaignGuide, guideLine, guideNotes } = await import('../src/game/CampaignGuide.js');
const { getObjectiveMobType } = await import('../src/game/ObjectiveGuide.js');
const { ZONES } = await import('../src/data/config.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const stone = (id) => MILESTONE_BY_ID[id];
const line = (game, id) => guideLine(guideFor(game, stone(id)));

test('tutte le tappe dicono dove andare, a ogni livello e da ogni regione', () => {
  const game = newGame(1);
  for (const level of [1, 7, 20, 30, 60, 80]) {
    for (const zone of Object.keys(ZONES)) {
      Object.assign(game.hero, { level });
      game.currentZone = zone;
      for (const m of MILESTONES) {
        const guide = guideFor(game, m);
        assert.ok(guide.place, m.id);
        if (guide.region && !guide.blocked) assert.ok(guide.point || guide.exit || guide.training || guide.note, `${m.id} da ${zone} al ${level}`);
        if (guide.blocked) assert.ok(guide.note, `${m.id}: regione chiusa, si dice perché`);
        assert.ok(guideNotes(guide).every((n) => typeof n === 'string' && !/undefined|null/.test(n)), m.id);
      }
    }
  }
});

test('Boss: regione e tana, varco se è altrove, livello se si è deboli', () => {
  const game = newGame(1);
  assert.equal(line(game, 'm_king'), 'Lightshire → Tana del Re');
  const low = guideFor(game, stone('m_king'));
  assert.deepEqual([low.low, low.training.id, low.target], [true, 'ratkin_warren', low.training]);
  assert.ok(guideNotes(low).some((n) => n.startsWith('Preparati: Lv. ')));
  game.hero.level = 13;
  assert.equal(line(game, 'm_lord'), 'Rovine di Valscura → Trono di Cenere');
  const far = guideFor(game, stone('m_lord'));
  assert.equal(far.exit.id, 'gate_valscura');
  assert.equal(far.target, far.exit);
  game.currentZone = 'valscura';
  const near = guideFor(game, stone('m_lord'));
  assert.deepEqual([near.point.x, near.point.y, near.exit], [1440, 420, null]);
});

test('Spedizioni, pannelli e difficoltà', () => {
  const game = newGame(30);
  assert.equal(line(game, 'm_expedition'), 'Lightshire → Cripta del Sapiente');
  assert.equal(line(game, 'm_awaken'), 'Forgia → Enhance');
  assert.match(guideFor(game, stone('m_nightboss')).note, /Incubo/);
  assert.match(guideFor(game, stone('m_hunter')).note, /Tormento/);
  Object.assign(game.dungeonClears, { crypt: 1, den: 1, forge: 1, ossuary: 1 });
  assert.equal(line(game, 'm_torment'), 'Lightshire → Cittadella del Titano');
});

test('da riscattare o in spedizione non indica nulla; la guida non cambia l’obiettivo dell’AFK', () => {
  const game = newGame(1);
  const goal = getObjectiveMobType(game);
  assert.ok(campaignGuide(game));
  assert.equal(getObjectiveMobType(game), goal);
  game.milestones.done.m_king = true;
  assert.equal(campaignGuide(game), null);
  game.milestones.done.m_king = false;
  game.dungeon = {};
  assert.equal(campaignGuide(game), null);
});
