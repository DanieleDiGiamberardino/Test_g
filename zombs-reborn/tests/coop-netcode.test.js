import test from 'node:test';
import assert from 'node:assert/strict';
import { match, netRoom, makeSave } from './helpers-coop.js';
import { store } from './helpers3b.js';

const { NET, EXPEDITION_BY_ID } = await import('../src/data/config.js');
const { rewindTicks } = await import('../src/coop/LagComp.js');
const { Interpolation } = await import('../src/net/Interpolation.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { Game } = await import('../src/game/Game.js');
const { Save, slotKeys } = await import('../src/core/Save.js');
const { damageHero } = await import('../src/game/HeroSystem.js');

const DUO = [['warrior', 30], ['cleric', 30]];

const invulnerable = (game) => { for (const m of game.party.members.values()) m.hero.guard = 1e9; };

test('predizione: stesso percorso del server, 0 px di deriva', () => {
  const { players, game, play } = match(DUO, { latency: 50, jitter: 0 });
  invulnerable(game);
  const me = players[1];
  const id = me.session.you;
  play(1000);
  const path = [[1, 0], [1, 1], [0, 1], [-1, 0], [0, 0], [0, -1]];
  let worst = 0;
  for (const [x, y] of path) {
    me.input = { x, y };
    play(500, () => { worst = Math.max(worst, me.session.prediction.lastError); });
  }
  me.session.command('DODGE', { dx: 1, dy: 0 });
  play(700, () => { worst = Math.max(worst, me.session.prediction.lastError); });
  assert.ok(worst < 1e-6, `deriva ${worst}`);
  me.input = { x: 0, y: 0 };
  play(800);
  const server = game.party.members.get(id).hero;
  assert.ok(Math.hypot(server.x - me.session.view.hero.x, server.y - me.session.view.hero.y) < 0.5);
});

test('predizione con jitter: il movimento è immediato e si riallinea senza scatti', () => {
  const { players, game, play } = match(DUO, { latency: 50, jitter: 20 });
  invulnerable(game);
  const me = players[0];
  play(500);
  const { x } = me.session.view.hero;
  me.input = { x: -1, y: 0 };
  play(50);
  assert.ok(me.session.view.hero.x < x, 'si muove prima della risposta del server');
  let previous = me.session.view.hero.x;
  play(1500, () => {
    assert.ok(Math.abs(me.session.view.hero.x - previous) <= NET.smooth.limit);
    previous = me.session.view.hero.x;
  });
  me.input = { x: 0, y: 0 };
  play(800);
  const server = game.party.members.get(me.session.you).hero;
  assert.ok(Math.abs(server.x - me.session.view.hero.x) < 1);
});

test('interpolazione: 100 ms indietro, a metà strada tra due snapshot', () => {
  const interp = new Interpolation();
  for (let tick = 0; tick <= 30; tick += 3, interp.advance(0.05)) interp.push(tick, { m: { 1: { x: tick * 2, y: 0 } } });
  assert.ok(Math.abs(interp.renderTick - (33 - NET.interpDelay * NET.tickRate)) < 1e-6);
  assert.ok(Math.abs(interp.at('m', '1').x - interp.renderTick * 2) < 1e-9);
  assert.equal(interp.at('m', '9'), null);
});

test('la vista segue la partita: spedizione, alleati, nemici; non salva nulla', () => {
  store.clear();
  const { players, game, play } = match([['warrior', 30], ['cleric', 30], ['mage', 30]]);
  invulnerable(game);
  play(1500);
  const { view } = players[2].session;
  assert.equal(view.dungeon.id, 'crypt');
  assert.equal(view.allies.size, 2);
  assert.deepEqual([...view.allies.values()].map((a) => a.classId).sort(), ['cleric', 'warrior']);
  assert.equal(view.mobs.length, game.mobs.length);
  assert.ok(view.mobs.every((m) => m.def.name && Number.isFinite(m.x)));
  assert.equal(view.started, false);
});

test('Favor the Defender: la schivata partita in tempo annulla il colpo, fino a 150 ms di RTT', () => {
  assert.equal(rewindTicks({ rtt: 150, jitter: 20 }), 7);
  assert.equal(rewindTicks({ rtt: 2000, jitter: 0 }), NET.rewindMax);
  for (const [latency, dodges] of [[75, true], [75, false]]) {
    const { players, game, play } = match(DUO, { latency, jitter: 0 });
    // Nessun altro danno: resta solo il colpo sotto esame
    game.mobs.length = 0;
    game.dungeon.wave = 0;
    play(2500);
    game.mobs.length = 0;
    const me = players[0];
    const ctx = game.party.members.get(me.session.you);
    assert.ok(Math.abs(ctx.lag.rtt - latency * 2) < 25);
    ctx.hero.hp = ctx.hero.stats.maxHp;
    const before = ctx.hero.hp;
    game.party.runAs(ctx.id, () => damageHero(game, 500, null, { telegraph: true, heavy: true }));
    assert.equal(ctx.hero.hp, before, 'colpo in sospeso');
    if (dodges) me.session.command('DODGE', { dx: 1, dy: 0 });
    play(500);
    if (dodges) assert.equal(ctx.hero.hp, before);
    else assert.ok(ctx.hero.hp < before);
  }
});

test('i premi arrivano una volta sola e si salvano sul solo slot attivo prima del Riepilogo', () => {
  const { players, game, play } = match(DUO);
  invulnerable(game);
  play(500);
  // Spedizione vinta: boss raggiunto e abbattuto
  game.dungeon.boss = true;
  game.mobs.length = 0;
  play(600);
  assert.equal(game.dungeon, null);
  const me = players[1];
  const withSummary = me.rewards.filter((r) => r.summary);
  assert.equal(withSummary.length, 1);
  assert.equal(withSummary[0].summary.won, true);

  const payload = makeSave('cleric', 30);
  store.set(slotKeys(2)[0], '{"intatto":1}');
  store.set('idle_rpg_stash', 'intatto');
  Save.slot = 1;
  const profile = new Game({ sound: players[1].session.view.sound });
  assert.ok(profile.started);
  const gold = profile.gold;
  for (const data of me.rewards) applyRewards(profile, data);
  assert.ok(profile.gold > gold);
  assert.equal(profile.dungeonClears.crypt, 1);
  assert.equal(profile.dungeonSummary.won, true);
  const saved = Save.load();
  assert.equal(saved.gold, profile.gold);
  assert.equal(saved.dungeon.cleared.crypt, 1);
  assert.equal(store.get(slotKeys(2)[0]), '{"intatto":1}');
  assert.equal(store.get('idle_rpg_stash'), 'intatto');
  assert.doesNotMatch(JSON.stringify(saved), /token|room|reconnect/i);
  for (const drop of profile.dungeonSummary.drops) {
    if (!drop.salvaged) assert.ok(profile.inventory.some((i) => i.uid === drop.item.uid));
  }
  assert.equal(payload.slot, 1);
  assert.ok(EXPEDITION_BY_ID.crypt);
});

test('rientro dal client: ricollega da solo col token e riparte dallo stato pieno', () => {
  const { players, game, server, play } = match(DUO);
  invulnerable(game);
  const me = players[1].session;
  me.transport.close();
  assert.equal(me.status, 'reconnecting');
  play(2500);
  assert.equal(me.status, 'joined');
  assert.equal(server.members.get(me.you).connected, true);
  assert.equal(me.view.allies.size, 1);
});

test('stanza inesistente: la sessione lo dice e non insiste', () => {
  const room = netRoom();
  const p = room.player('mage', 20);
  p.session.connect({ action: 'join', code: 'ZZZZZZ' });
  room.play(600);
  assert.equal(p.session.error.code, 'not_found');
  assert.notEqual(p.session.status, 'joined');
});
