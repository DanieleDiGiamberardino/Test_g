// Tappa 6A.4: ingresso a partita in corso, ritorno in lobby, TP, filtro per distanza ed Effetti Alleati
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { store, config } from './helpers3b.js';
import { netRoom, hello } from './helpers-coop.js';

const { buildState } = await import('../src/net/Snapshot.js');
const { drainFx, fxFor } = await import('../server/fxRecorder.js');
const { allyAlpha } = await import('../src/game/render/allyAlpha.js');
const { setSetting, reloadSettings } = await import('../src/core/Settings.js');
const { NET, TEAM_TP } = config;

// Client grezzi su server vero: crea, poi (se serve) avvia e fa entrare
function squad(count = 2, setup = null) {
  const room = netRoom({ latency: 20, jitter: 0 });
  const clients = [room.client()];
  hello(clients[0], 'create', 'warrior', 30);
  room.run(200);
  const { code } = clients[0].last('WELCOME').room;
  const enter = (classId = 'cleric', level = 30) => {
    const c = room.client();
    hello(c, 'join', classId, level, { code });
    room.run(200);
    clients.push(c);
    return c;
  };
  for (let i = 1; i < count; i++) enter();
  const server = () => room.hub.rooms.get(code);
  const start = () => {
    if (setup) clients[0].send(setup);
    for (const c of clients) c.send({ t: 'READY', ready: true });
    room.run((NET.countdown + 1) * 1000);
  };
  const game = () => server().sim.game;
  const ids = () => clients.map((c) => c.last('WELCOME').you);
  const ctx = (i) => game().party.members.get(ids()[i]);
  return { ...room, clients, enter, server, start, game, ids, ctx, code };
}
let seq = 0;
const cmd = (c, type, payload = {}) => { seq += 1; c.send({ t: 'CMD', seq, ct: seq, type, payload }); };
const dungeon = { t: 'SETUP', activity: 'dungeon', expedition: 'crypt' };

test('si entra a Campagna in corso: eroe al Campo, snapshot pieno, Level Sync ricalcolato', () => {
  const net = squad(2);
  net.start();
  const before = net.ctx(0).syncKey;
  const late = net.enter('mage', 8);
  assert.equal(late.last('ERROR'), undefined);
  assert.equal(net.game().party.size, 3);
  assert.equal(late.all('SNAP')[0].full, 1);
  assert.ok(late.last('STASH'));
  assert.ok(net.ctx(0).syncKey && before);
  assert.equal(net.ctx(2).hero.dead, false);
  assert.equal(net.clients[0].last('ROOM').room.players.length, 3);
});

test('a Spedizione in corso non si entra', () => {
  const net = squad(2, dungeon);
  net.start();
  assert.ok(net.game().dungeon);
  const late = net.enter('mage', 30);
  assert.equal(late.last('ERROR').code, 'running');
  assert.equal(net.server().members.size, 2);
});

test('Torna in Lobby: solo il Leader, premi consegnati, Baule conservato, si riparte', () => {
  const net = squad(2, dungeon);
  net.start();
  net.clients[1].send({ t: 'LOBBY' });
  net.run(200);
  assert.ok(net.server().sim, 'un non Leader non chiude la partita');
  net.clients[0].send({ t: 'STASH_PUT', eid: 'e1', item: { uid: 1, slot: 'helm', rarity: 'rare', level: 20, name: 'Elmo', stats: { defense: 3 }, affixes: [] } });
  net.run(200);
  net.clients[0].send({ t: 'LOBBY' });
  net.run(300);
  assert.equal(net.server().sim, null);
  assert.equal(net.clients[1].last('ROOM').room.state, 'lobby');
  assert.ok(net.clients[1].all('REWARD').some((m) => m.data.summary), 'la spedizione abbandonata arriva nel riepilogo');
  assert.equal(net.server().stash.items.length, 1);
  assert.ok([...net.server().members.values()].every((m) => !m.ready && !m.sent));
  net.start();
  assert.ok(net.server().sim);
});

test('TP: 80 px dal compagno, ricarica, protezione fino alla prima azione manuale', () => {
  const net = squad(2);
  net.start();
  const me = net.ctx(0);
  const ally = net.ctx(1);
  const far = () => { me.hero.x = ally.hero.x + 700; me.hero.y = ally.hero.y; };
  const gap = () => Math.hypot(me.hero.x - ally.hero.x, me.hero.y - ally.hero.y);
  far();
  cmd(net.clients[0], 'TP', { target: net.ids()[1] });
  net.run(100);
  assert.ok(gap() > 20 && gap() < TEAM_TP.distance + 40, `distanza ${gap()}`);
  assert.ok(me.hero.guard > 1.5);
  far();
  cmd(net.clients[0], 'TP', { target: net.ids()[1] });
  net.run(100);
  assert.ok(gap() > 600, 'in ricarica non si salta');
  cmd(net.clients[0], 'MOVE_VEC', { x: 0, y: 0 });
  net.run(100);
  assert.ok(me.hero.guard > 0, 'il battito a zero non toglie la protezione');
  cmd(net.clients[0], 'CAST_SKILL', { skillId: 'cleave' });
  net.run(100);
  assert.equal(me.hero.guard, 0);
});

test('TP rifiutato: su se stessi, su chi è a terra o scollegato, in Spedizione', () => {
  const net = squad(2);
  net.start();
  const game = net.game();
  const [mine, other] = net.ids();
  const tp = (target) => { net.ctx(0).tpReady = 0; const x = net.ctx(0).hero.x; game.command(mine, 'TP', { target }); return net.ctx(0).hero.x !== x; };
  net.ctx(0).hero.x += 500;
  assert.equal(tp(mine), false);
  net.ctx(1).down = { bleed: 10, progress: 0, pause: 0, wait: 0, out: false };
  assert.equal(tp(other), false);
  net.ctx(1).down = null;
  net.ctx(1).connected = false;
  assert.equal(tp(other), false);
  net.ctx(1).connected = true;
  assert.equal(tp(other), true);
  const inside = squad(2, dungeon);
  inside.start();
  const x = inside.ctx(0).hero.x;
  inside.game().command(inside.ids()[0], 'TP', { target: inside.ids()[1] });
  assert.equal(inside.ctx(0).hero.x, x);
});

test('oltre 900 px niente pozze, esplosioni ed effetti; i colpi dei compagni sono marcati', () => {
  const net = squad(2);
  net.start();
  const game = net.game();
  const me = net.ctx(0);
  const ally = net.ids()[1];
  const spot = (dx) => ({ x: me.hero.x + dx, y: me.hero.y, radius: 40, time: 2, delay: 2, duration: 2 });
  game.pools = [spot(100), spot(2000)];
  game.blasts = [spot(100), spot(2000)];
  game.projectiles = [{ id: 1, x: me.hero.x, y: me.hero.y, vx: 0, vy: 0, size: 4, owner: ally }];
  game.areas = [{ id: 2, ...spot(0), owner: ally }, { id: 3, ...spot(0), owner: ally, aura: { id: 'x', mods: {} } }];
  const state = buildState(game, me);
  assert.equal(Object.keys(state.pl).length, 1);
  assert.equal(Object.keys(state.bl).length, 1);
  assert.equal(state.pr[1].al, 1);
  assert.deepEqual([state.ar[2].al, state.ar[3].al], [1, undefined]);

  game.floatingTexts = [
    { x: me.hero.x, y: me.hero.y, text: '10', color: '#fff', kind: 'damage', by: ally },
    { x: me.hero.x, y: me.hero.y, text: '+5', color: '#4ade80', kind: 'heal', by: ally },
    { x: me.hero.x, y: me.hero.y, text: '-3', color: '#f87171', kind: 'hurt', by: 0 },
    { x: me.hero.x + 2000, y: me.hero.y, text: '9', color: '#fff', kind: 'damage', by: ally },
  ];
  const seen = fxFor(drainFx(game), game, me);
  assert.deepEqual(seen.map((e) => [e[3], e[6]]), [['10', 1], ['+5', undefined], ['-3', undefined]]);
});

test('in partita gli effetti nascono col nome di chi li produce; quelli nemici restano neutri', () => {
  const net = squad(2);
  net.start();
  const game = net.game();
  const [mine, other] = net.ids();
  game.rings = [];
  game.party.runAs(other, () => game.rings.push({ x: 0, y: 0, radius: 1, color: '#fff', life: 1, maxLife: 1 }));
  assert.equal(game.rings[0].by, other);
  game.party.hostile = true;
  game.party.runAs(mine, () => game.rings.push({ x: 0, y: 0, radius: 1, color: '#fff', life: 1, maxLife: 1 }));
  game.party.hostile = false;
  assert.equal(game.rings[1].by, 0);
});

test('Effetti Alleati: tre scelte, 40% di base, ciò che è proprio resta pieno', () => {
  store.clear();
  assert.equal(reloadSettings().allyFx, 'reduced');
  assert.equal(allyAlpha({ ally: true }), 0.4);
  assert.equal(allyAlpha({}), 1);
  setSetting('allyFx', 'support');
  assert.equal(allyAlpha({ ally: true }), 0);
  setSetting('allyFx', 'full');
  assert.equal(reloadSettings().allyFx, 'full');
  assert.equal(allyAlpha({ ally: true }), 1);
  setSetting('allyFx', 'boh');
  assert.equal(reloadSettings().allyFx, 'reduced');
});
