// Ciclo 2: Taglie mirate (`where`), requisiti di regione e indicazioni
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, damageMob, enterDungeon } from './helpers3b.js';
import { coopGame, member } from './helpers-coop.js';

const { BOUNTIES, BOUNTY_BY_ID } = await import('../src/data/bounties.js');
const { isOffered, fillBounties, claimBounty } = await import('../src/game/BountySystem.js');
const { emitCombatEvent } = await import('../src/game/CombatEvents.js');
const { bountyHint, pinnedBounty } = await import('../src/game/BountyGuide.js');
const { payZoneEvent } = await import('../src/game/ZoneEventRewards.js');
const { offerZoneEvent, eventSpots } = await import('../src/game/ZoneEventSystem.js');
const { getObjectiveMobType } = await import('../src/game/ObjectiveGuide.js');
const { openChest } = await import('../src/game/DungeonInteract.js');
const { collectRewards } = await import('../src/coop/CoopRewards.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { ENEMY_TYPES, ZONES } = await import('../src/data/config.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const only = (game, ...ids) => { game.bounties.active = ids.map((id) => ({ id, progress: 0 })); return game.bounties.active; };
const kill = (game, id, extra = {}) => emitCombatEvent(game, 'kill', { mob: { def: { ...ENEMY_TYPES[id], ...extra } } });

test('le nove Taglie storiche tengono id ed evento (Riflessi scende a 5), le nuove hanno id e bersagli veri', () => {
  assert.deepEqual(BOUNTIES.slice(0, 9).map((b) => [b.id, b.event, b.goal, b.points]), [
    ['b_slayer', 'kill', 50, 1], ['b_reflex', 'perfectDodge', 5, 1], ['b_boss', 'boss', 2, 2], ['b_parry', 'parry', 6, 1], ['b_elite', 'elite', 5, 2],
    ['b_expedition', 'expedition', 1, 2], ['b_interrupt', 'interrupt', 3, 2], ['b_obelisk', 'obelisk', 3, 2], ['b_hunter', 'hunter', 1, 2],
  ]);
  assert.ok(BOUNTIES.slice(0, 9).every((b) => !b.where));
  assert.equal(new Set(BOUNTIES.map((b) => b.id)).size, BOUNTIES.length);
  for (const b of BOUNTIES) {
    if (b.where?.id) assert.ok(b.needs.zones.every((z) => ZONES[z].spawns.some((s) => s.type === b.where.id)), b.id);
    if (b.where?.event) assert.ok((b.needs.zones || ['lightshire']).every((z) => eventSpots(z).some((s) => s.event === b.where.event)), b.id);
  }
});

test('Riflessi d’Acciaio: dal Lv. 4, e chi l’aveva già a metà la conclude', () => {
  const game = newGame(3);
  assert.ok(!isOffered(game, BOUNTY_BY_ID.b_reflex));
  game.hero.level = 4;
  assert.ok(isOffered(game, BOUNTY_BY_ID.b_reflex));
  game.hero.level = 1;
  game.bounties.active = [{ id: 'b_reflex', progress: 7 }];
  fillBounties(game);
  assert.deepEqual(game.bounties.active[0], { id: 'b_reflex', progress: 7 });
  assert.ok(claimBounty(game, 'b_reflex'));
});

test('requisiti: regione raggiungibile e livello', () => {
  const low = newGame(1);
  assert.ok(!isOffered(low, BOUNTY_BY_ID.b_cult) && !isOffered(low, BOUNTY_BY_ID.b_dragon) && !isOffered(low, BOUNTY_BY_ID.b_events));
  low.hero.level = 6;
  assert.ok(isOffered(low, BOUNTY_BY_ID.b_purify));
  assert.ok(!isOffered(low, BOUNTY_BY_ID.b_ritual), 'nessuna regione aperta ha un Rituale');
  low.hero.level = 30;
  for (const id of ['b_cult', 'b_priests', 'b_rime', 'b_golems', 'b_dragon', 'b_ritual', 'b_guardian', 'b_treasure']) assert.ok(isOffered(low, BOUNTY_BY_ID[id]), id);
});

test('`where`: conta solo il nemico giusto, varianti comprese', () => {
  const game = newGame(30);
  const [cult, dragon, guardian] = only(game, 'b_cult', 'b_dragon', 'b_guardian');
  kill(game, 'wolf');
  kill(game, 'shadow_cultist');
  kill(game, 'shadow_cultist', { variant: 'pyro_cultist', name: 'Cultista Piromante' });
  assert.equal(cult.progress, 2);
  kill(game, 'ash_lord');
  assert.equal(dragon.progress, 0);
  kill(game, 'frost_dragon');
  assert.equal(dragon.progress, 1);
  assert.equal(guardian.progress, 0);
  kill(game, 'wolf', { guardian: true, elite: ['swift'] });
  assert.equal(guardian.progress, 1);
});

test('Eventi: contano solo a premio incassato', () => {
  const game = newGame(30);
  const [any, stone, ritual] = only(game, 'b_events', 'b_purify', 'b_ritual');
  payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 });
  payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 });
  assert.deepEqual([any.progress, stone.progress, ritual.progress], [1, 1, 0]);
  payZoneEvent(game, { zone: 'valscura', event: 'rituale', level: 7 });
  assert.deepEqual([any.progress, stone.progress, ritual.progress], [2, 1, 1]);
});

test('Solo e squadra contano allo stesso modo Guardiano, Drago e Baule del Tesoro', () => {
  const ids = ['b_guardian', 'b_treasure', 'b_dragon'];
  const play = (game) => {
    assert.ok(game.party ? game.startDungeon('crypt') : enterDungeon(game, 'crypt'));
    damageMob(game, game.mobs.find((m) => m.def.guardian), 1e12);
    const chest = game.dungeon.chests.find((c) => c.kind === 'treasure');
    chest.locked = false;
    openChest(game, chest);
    kill(game, 'dune_dragon');
  };
  const solo = newGame(30);
  only(solo, ...ids);
  play(solo);
  const team = coopGame([['warrior', 30], ['mage', 30]]);
  team.party.runAs('h1', () => play(team));
  const profile = newGame(30);
  only(profile, ...ids);
  const { events } = collectRewards(member(team, 'h1'));
  applyRewards(profile, { events: events.map((e) => (e.id === 'dune_dragon' ? { ...e, dungeon: false } : e)) });
  const counts = (g) => g.bounties.active.map((b) => b.progress);
  assert.deepEqual(counts(profile).slice(0, 2), [1, 1]);
  assert.deepEqual(counts(solo).slice(0, 2), counts(profile).slice(0, 2));
  assert.equal(counts(profile)[2], 1);
  // Il Baule è di tutta la squadra
  assert.ok(collectRewards(member(team, 'h2')).events.some((e) => e.type === 'treasure'));
});

test('le Taglie già attive restano al loro posto', () => {
  const game = newGame(30);
  only(game, 'b_slayer', 'b_boss', 'b_cult');
  game.bounties.active[0].progress = 12;
  fillBounties(game);
  assert.deepEqual(game.bounties.active.map((b) => [b.id, b.progress]), [['b_slayer', 12], ['b_boss', 0], ['b_cult', 0]]);
});

test('indicazione: varco verso la regione, poi l’area; l’obiettivo dell’AFK non cambia', () => {
  const game = newGame(30);
  const goal = getObjectiveMobType(game);
  only(game, 'b_cult');
  assert.equal(pinnedBounty(game).id, 'b_cult');
  assert.equal(bountyHint(game).point.to, 'valscura');
  assert.equal(getObjectiveMobType(game), goal);
  game.currentZone = 'valscura';
  assert.equal(bountyHint(game).label, '➜ Santuario d’Ombra');
  game.bounties.active[0].progress = 10;
  assert.equal(bountyHint(game), null, 'completa: si riscatta');
  only(game, 'b_slayer');
  assert.equal(bountyHint(game), null);

  game.currentZone = 'lightshire';
  only(game, 'b_purify');
  assert.match(bountyHint(game).label, /Evento atteso/);
  const spot = eventSpots('lightshire').find((s) => s.event === 'pietra');
  offerZoneEvent(game, spot.id);
  assert.equal(bountyHint(game).point, spot);
  game.zoneEvent = null;
  payZoneEvent(game, { zone: 'lightshire', event: 'imboscata', level: 5 });
  assert.ok(bountyHint(game).point.to, 'regione in attesa: si va altrove');
});
