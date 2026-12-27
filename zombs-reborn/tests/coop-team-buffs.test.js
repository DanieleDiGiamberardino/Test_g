// Tappa 6A.1: buff di squadra senza accumuli, Set cooperativi, kill condivise
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { restoreRandom } from './helpers3b.js';
import { coopGame, openField, member, hero, step } from './helpers-coop.js';

const { spawnArea } = await import('../src/game/ProjectileSystem.js');
const { sumBuffStats, applyBuff, listActiveBuffs } = await import('../src/game/BuffSystem.js');
const { shareCastBuffs } = await import('../src/coop/TeamBuffs.js');
const { onSetHit, onSetSkill } = await import('../src/game/SetEffects.js');
const { damageMob } = await import('../src/game/CombatSystem.js');
const { SKILL_BY_ID, SET_TUNING } = await import('../src/data/config.js');

afterEach(restoreRandom);

function squad(specs = [['warrior', 30], ['cleric', 30], ['cleric', 30]]) {
  const game = coopGame(specs);
  openField(game);
  game.mobs = [];
  return game;
}

const as = (game, id, fn) => game.party.runAs(id, fn);
const temp = (game, id) => as(game, id, () => sumBuffStats(game));
const banner = (game, id, aura, mods, duration = 5) => as(game, id, () => spawnArea(game, {
  x: game.hero.x, y: game.hero.y, radius: 200, duration, interval: 0.5, aura: { id: aura, mods },
}));
const cast = (game, id, skillId, variant = SKILL_BY_ID[skillId].variants[0], power = 1) => (
  as(game, id, () => shareCastBuffs(game, SKILL_BY_ID[skillId], variant, power)));
const dummy = (x, y, extra = {}) => ({ x, y, radius: 10, hp: 1e9, maxHp: 1e9, hitFlash: 0, def: { id: 'wolf', defense: 0, level: 30, xp: 1, gold: [1, 1], dropChance: 0, color: '#fff', accent: '#fff' }, ...extra });

test('due aure ATK non si sommano: vale la più alta, e quando scade resta l’altra', () => {
  const game = squad();
  banner(game, 'h1', 'warbanner', { damagePct: 0.25 }, 1.5);
  banner(game, 'h2', 'lightbanner', { damagePct: 0.2, defensePct: 0.2 });
  step(game, 0.6);
  for (const id of ['h1', 'h2', 'h3']) {
    assert.equal(temp(game, id).damagePct, 0.25, id);
    assert.equal(temp(game, id).defensePct, 0.2, id);
  }
  step(game, 2);
  assert.equal(temp(game, 'h1').damagePct, 0.2);
});

test('due copie della stessa aura tengono la più forte senza trascinarla dopo la scadenza', () => {
  const game = squad();
  banner(game, 'h1', 'warbanner', { damagePct: 0.3 }, 1.5);
  banner(game, 'h2', 'warbanner', { damagePct: 0.18 });
  step(game, 0.6);
  assert.equal(temp(game, 'h3').damagePct, 0.3);
  step(game, 2);
  assert.equal(temp(game, 'h3').damagePct, 0.18);
});

test('Grido e Inno arrivano agli alleati nel raggio, non oltre', () => {
  const game = squad();
  cast(game, 'h1', 'warcry');
  cast(game, 'h2', 'fervorhymn');
  const got = temp(game, 'h3');
  // Grido in Furia: +45% Attacco e +25% velocità; l’Inno dà altro, quindi si somma
  assert.ok(Math.abs(got.damagePct - 0.45) < 1e-9);
  assert.equal(got.atkSpeed, 0.25);
  assert.deepEqual([got.speedPct, got.cdr, got.manaRegen], [0.2, 0.15, 4]);
  as(game, 'h3', () => { game.buffs = {}; });
  hero(game, 'h3').x += 900;
  cast(game, 'h1', 'warcry');
  assert.equal(temp(game, 'h3').damagePct, undefined);
});

test('Grido proprio più Grido ricevuto: un Grido solo', () => {
  const game = squad([['warrior', 30], ['warrior', 30]]);
  const before = as(game, 'h2', () => hero(game, 'h2').stats.damagePct);
  as(game, 'h2', () => {
    const h = game.hero;
    Object.assign(h, { buffTimer: 8, buffPower: 0.45, buffVariant: game.skillVariants.warcry });
  });
  cast(game, 'h1', 'warcry', SKILL_BY_ID.warcry.variants[0], 1);
  assert.equal(temp(game, 'h2').damagePct, 0);
  assert.ok(Math.abs(hero(game, 'h2').stats.damagePct - before - 0.45) < 1e-9);
});

test('Set dell’Eclissi: agli alleati una volta sola, anche con due portatori', () => {
  const game = squad();
  for (const [id, skill] of [['h1', 'warcry'], ['h2', 'fervorhymn']]) {
    hero(game, id).stats.eclipse = true;
    cast(game, id, skill);
  }
  assert.equal(as(game, 'h3', () => game.buffs.eclipse.mods.damagePct), SET_TUNING.eclipse.attack);
  assert.equal(Object.keys(as(game, 'h3', () => game.buffs.eclipse.from)).length, 2);
  // Chi ha il proprio Eclissi attivo non lo conta due volte, e ne vede un’icona sola
  as(game, 'h1', () => {
    game.hero.stats.eclipse = true;
    onSetSkill(game);
    // L’Inno non dà danno e l’Eclissi del compagno non si aggiunge alla propria
    assert.equal(sumBuffStats(game).damagePct || 0, 0);
    assert.equal(listActiveBuffs(game).filter((b) => b.id === 'eclipse').length, 1);
  });
});

test('il proprio lancio su un buff ricevuto torna di squadra quando scade', () => {
  const game = squad();
  cast(game, 'h2', 'fervorhymn');
  as(game, 'h1', () => {
    applyBuff(game, 'fervorhymn', { duration: 1, mods: { speedPct: 0.3, manaRegen: 6 } });
    assert.equal(game.buffs.fervorhymn.team, false);
  });
  step(game, 1.2);
  as(game, 'h1', () => {
    assert.equal(game.buffs.fervorhymn.team, true);
    assert.equal(game.buffs.fervorhymn.mods.speedPct, 0.2);
  });
});

test('Set del Vuoto: i colpi alleati contano, per un solo portatore', () => {
  const game = squad();
  const boom = [];
  for (const id of ['h1', 'h2']) {
    hero(game, id).stats.voidBurst = true;
    hero(game, id).voidHits = 0;
  }
  hero(game, 'h1').stats.attack = 500;
  const mob = dummy(1440, 900);
  for (let i = 0; i < 9; i++) as(game, 'h3', () => onSetHit(game, mob, { isCrit: false }));
  boom.push(hero(game, 'h1').voidHits, hero(game, 'h2').voidHits);
  assert.deepEqual(boom, [9, 0]);
  // Il portatore che colpisce conta solo per sé
  as(game, 'h2', () => onSetHit(game, mob, { isCrit: false }));
  assert.deepEqual([hero(game, 'h1').voidHits, hero(game, 'h2').voidHits], [9, 1]);
});

test('una kill di Campagna vale per tutta la squadra', () => {
  const game = squad();
  as(game, 'h1', () => damageMob(game, dummy(1440, 900, { hp: 1 }), 50));
  for (const id of ['h1', 'h2', 'h3']) {
    assert.equal(member(game, id).kills, 1, id);
    assert.equal(member(game, id).out.events.filter((e) => e.type === 'kill').length, 1, id);
  }
});
