// Audit C: le cure dosate del Chierico riguardano solo l'AFK in spedizione; Golem giocabile nella sua zona
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config, castSkill } from './helpers3b.js';
import { referenceGame } from './helpers-tappa3.js';

const { enterDungeon, scaleEnemy } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { autoCast } = await import('../src/game/AutoCast.js');
const { scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { EXPEDITION_BY_ID: EXP, ENEMY_TYPES } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

// Chierico ferito al `pct` degli HP con un nemico a tiro; ogni prova riparte da skill pronte
function wounded(pct, { afk, dungeon = true } = {}) {
  const game = referenceGame(EXP.crypt, 1, 1, 'cleric');
  if (dungeon) assert.ok(enterDungeon(game, 'crypt'));
  else Object.assign(game.hero, { x: 1440, y: 900 });
  const mob = game.mobs[0];
  if (afk) toggleAuto(game, true);
  Object.assign(mob, { x: game.hero.x + 90, y: game.hero.y, hp: 1e12, maxHp: 1e12, state: 'chase' });
  game.mobs = [mob];
  game.mobGrid.rebuild(game.mobs);
  const reset = (hp = pct) => {
    for (const id of Object.keys(game.skillCd)) game.skillCd[id] = 0;
    Object.assign(game.hero, { hp: game.hero.stats.maxHp * hp, mana: game.hero.stats.maxMana, attackTarget: mob });
  };
  reset();
  return { game, reset };
}
const healed = (game) => game.skillCd.healwave > 0;

test('Chierico AFK in spedizione: cura solo sotto il 40% e non più di una volta ogni 13 s', () => {
  const { game, reset } = wounded(0.5, { afk: true });
  autoCast(game);
  assert.equal(healed(game), false);
  reset(0.3);
  autoCast(game);
  assert.equal(healed(game), true);
  reset(0.3);
  game.time += 12;
  autoCast(game);
  assert.equal(healed(game), false);
  reset(0.3);
  game.time += 1.1;
  autoCast(game);
  assert.equal(healed(game), true);
});

test('Chierico: fuori dalle spedizioni l’AFK cura come prima, e a mano la cura resta piena e senza attesa', () => {
  const open = wounded(0.6, { afk: true, dungeon: false });
  autoCast(open.game);
  assert.equal(healed(open.game), true);

  const { game, reset } = wounded(0.3, { afk: true });
  autoCast(game);
  reset(0.3);
  const { maxHp } = game.hero.stats;
  assert.ok(castSkill(game, 'healwave', { manual: true }), 'subito dopo quella dell’AFK');
  const { healPct } = config.SKILL_BY_ID.healwave;
  assert.equal(healPct, 0.22);
  assert.ok(game.hero.hp - maxHp * 0.3 >= maxHp * healPct * 0.99);
});

test('Golem di Basalto: più morbido nella zona, invariato nelle spedizioni', () => {
  assert.ok(scaleToLevel(ENEMY_TYPES.basalt_golem, 29).defense < scaleToLevel(ENEMY_TYPES.frost_brute, 29).defense);
  assert.equal(scaleEnemy(ENEMY_TYPES.basalt_golem, EXP.forge).defense, Math.round(32 * (1 + 0.2 * (EXP.forge.level - 1))));
});
