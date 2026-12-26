import test from 'node:test';
import assert from 'node:assert/strict';
import { netRoom, hello, makeSave } from './helpers-coop.js';

const { CODE_ALPHABET, NET } = await import('../src/data/config.js');
const { importHero, NAME_MAX } = await import('../src/coop/HeroImport.js');
const { PROTOCOL, normalizeCode } = await import('../src/net/protocol.js');
const { applyDelta } = await import('../src/net/Snapshot.js');

const DUNGEON = { t: 'SETUP', activity: 'dungeon', expedition: 'crypt' };

function lobby(specs, options) {
  const net = netRoom(options);
  const clients = specs.map(() => net.client());
  net.run(200);
  hello(clients[0], 'create', ...specs[0]);
  net.run(300);
  const { code } = clients[0].last('WELCOME').room;
  for (let i = 1; i < specs.length; i++) {
    hello(clients[i], 'join', ...specs[i], { code });
    net.run(300);
  }
  return { ...net, clients, code, room: () => net.hub.rooms.get(code) };
}

function start(specs, setup = DUNGEON, options) {
  const net = lobby(specs, options);
  net.clients[0].send(setup);
  net.run(200);
  for (const c of net.clients) c.send({ t: 'READY', ready: true });
  net.run(3600);
  return net;
}

const TRIO = [['warrior', 30], ['cleric', 34], ['mage', 30]];

test('sanitizzazione: nomi, livelli, statistiche e affissi fuori scala tornano nei limiti', () => {
  const { save } = makeSave('warrior', 30);
  save.name = 'x'.repeat(60);
  save.hero.level = 9999;
  save.equipped.weapon.stats = { attack: 1e12, crit: 40, speed: NaN };
  save.equipped.weapon.affixes = [{ key: 'crit', value: 99 }, { key: 'cdr', value: 50 }, { key: 'finto', value: 1 }];
  save.inventory = [null, 'spazzatura'];
  const fields = importHero({ save, camp: null, slot: 1 }, { muted: true });
  assert.ok(fields.heroName.length <= NAME_MAX);
  assert.equal(fields.hero.level, 80);
  for (const value of Object.values(fields.hero.stats)) if (typeof value === 'number') assert.ok(Number.isFinite(value));
  assert.ok(fields.hero.stats.crit <= 1);
  assert.ok(fields.equipped.weapon.stats.attack < 1e6);
  assert.throws(() => importHero({ save: { hero: 3 } }, {}));
});

test('codici: 6 caratteri senza ambigui; anteprima senza entrare; errori chiari', () => {
  const { clients, client, run, code, room, hub } = lobby([['warrior', 30]]);
  assert.equal(code.length, 6);
  assert.ok([...code].every((c) => CODE_ALPHABET.includes(c)));
  assert.doesNotMatch(CODE_ALPHABET, /[AEIOUL01]/);

  const guest = client();
  run(200);
  guest.send({ t: 'PREVIEW', code: `${code.slice(0, 3)}-${code.slice(3)}`.toLowerCase() });
  run(300);
  const preview = guest.last('PREVIEW').room;
  assert.equal(preview.state, 'lobby');
  assert.equal(preview.players.length, 1);
  assert.equal(preview.players[0].classId, 'warrior');
  assert.equal(room().members.size, 1);
  assert.equal(normalizeCode(' k7m-4r9 '), 'K7M4R9');

  guest.send({ t: 'PREVIEW', code: 'ZZZZZZ' });
  run(300);
  assert.equal(guest.last('ERROR').code, 'not_found');

  clients[0].send({ t: 'REGEN_CODE' });
  run(300);
  const fresh = clients[0].last('ROOM').room.code;
  assert.notEqual(fresh, code);
  guest.send({ t: 'PREVIEW', code });
  run(300);
  assert.equal(guest.last('ERROR').code, 'expired');
  assert.ok(hub.rooms.has(fresh));

  hello(guest, 'join', 'mage', 30, { code: fresh });
  run(300);
  const third = client();
  const fourth = client();
  run(200);
  hello(third, 'join', 'cleric', 30, { code: fresh });
  run(300);
  hello(fourth, 'join', 'archer', 30, { code: fresh });
  run(300);
  assert.equal(fourth.last('ERROR').code, 'full');
  fourth.send({ t: 'HELLO_HERO', v: PROTOCOL + 1, action: 'create' });
  run(300);
  assert.equal(fourth.last('ERROR').code, 'version');
});

test('ready check: countdown 3-2-1, solo il Leader sceglie, annullato se qualcuno ritira il pronto', () => {
  const net = lobby(TRIO.slice(0, 2));
  const [a, b] = net.clients;
  b.send(DUNGEON);
  net.run(300);
  assert.equal(net.room().settings.activity, 'campaign');
  a.send(DUNGEON);
  a.send({ t: 'SETUP', difficulty: 'torment' });
  net.run(300);
  assert.equal(net.room().settings.activity, 'dungeon');
  assert.equal(net.room().settings.difficulty, 'normal', 'non sbloccata al Lv. 30');
  a.send({ t: 'READY', ready: true });
  net.run(300);
  assert.equal(net.room().state, 'lobby');
  b.send({ t: 'READY', ready: true });
  net.run(1000);
  assert.equal(net.room().state, 'countdown');
  b.send({ t: 'READY', ready: false });
  net.run(300);
  assert.equal(net.room().state, 'lobby');
  b.send({ t: 'READY', ready: true });
  net.run(3600);
  assert.equal(net.room().state, 'running');
  const counts = a.all('ROOM').map((m) => m.room.countdown).filter(Boolean);
  for (const n of [3, 2, 1]) assert.ok(counts.includes(n));
  assert.ok(net.room().sim.game.dungeon);
  assert.ok(b.last('SNAP'));

  const late = net.client();
  net.run(200);
  hello(late, 'join', 'mage', 30, { code: net.code });
  net.run(300);
  assert.equal(late.last('ERROR').code, 'running');
});

test('il Leader migra da solo, in lobby e in partita', () => {
  const net = lobby(TRIO);
  const first = net.room().leader;
  net.clients[0].send({ t: 'LEAVE' });
  net.run(300);
  assert.notEqual(net.room().leader, first);
  assert.equal(net.room().members.size, 2);

  const run = start(TRIO);
  const leader = run.room().leader;
  run.clients[0].transport.close();
  run.run(300);
  assert.notEqual(run.room().leader, leader);
  assert.equal(run.room().sim.game.party.leaderId, run.room().leader);
});

test('snapshot: pieno all’ingresso, poi delta; in Trio resta sotto 1,5 KB', () => {
  const net = start(TRIO);
  const [a] = net.clients;
  const snaps = () => a.all('SNAP');
  assert.equal(snaps()[0].full, 1);
  assert.ok(Number.isInteger(snaps()[0].seed));
  net.run(8000);
  const later = snaps().slice(5);
  assert.ok(later.every((s) => !s.full));
  const sizes = later.map((s) => JSON.stringify(s).length);
  const average = sizes.reduce((x, y) => x + y, 0) / sizes.length;
  assert.ok(average < 1500, `media ${Math.round(average)} byte`);

  const state = {};
  for (const s of snaps()) applyDelta(state, s.d);
  const { game } = net.room().sim;
  assert.equal(Object.keys(state.h).length, 3);
  assert.equal(state.g.du.id, 'crypt');
  for (const id of Object.keys(state.m)) assert.ok(state.df[state.m[id].d], 'definizione nota');
  assert.ok(Object.keys(state.m).length <= game.mobs.length + 3);
});

test('rientro entro 45 s: eroe protetto, stato pieno di nuovo', () => {
  const net = start(TRIO);
  const b = net.clients[1];
  const { you, token } = b.last('WELCOME');
  b.transport.close();
  net.run(300);
  const { game } = net.room().sim;
  const ctx = game.party.members.get(you);
  assert.equal(ctx.connected, false);
  const { hp } = ctx.hero;
  net.run(20000);
  assert.equal(ctx.hero.hp, hp, 'DISCONNESSO: nessun danno');

  const again = net.client();
  net.run(200);
  again.send({ t: 'RECONNECT', code: net.code, token });
  net.run(500);
  assert.equal(again.last('WELCOME').you, you);
  assert.equal(ctx.connected, true);
  assert.equal(again.all('SNAP')[0].full, 1);
});

test('scaduti i 45 s: uscita pulita e rescaling 3→2→1 a quota di HP invariata', () => {
  const net = start(TRIO);
  const { game } = net.room().sim;
  // Eroi intoccabili: qui si misura solo la taratura
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  const target = game.mobs.find((m) => !m.dead);
  const sizes = [game.dungeon.partySize];
  const max = [target.maxHp];
  for (const i of [2, 1]) {
    const id = net.clients[i].last('WELCOME').you;
    net.clients[i].transport.close();
    net.run(300);
    // L'attesa dei 45 s si salta: conta la quota di HP nel passo dell'uscita
    net.room().members.get(id).lostAt -= NET.grace;
    target.hp = target.maxHp * 0.4;
    net.hub.tick();
    assert.equal(net.room().members.has(id), false);
    sizes.push(game.dungeon.partySize);
    max.push(target.maxHp);
    // Nello stesso passo gli eroi possono averlo colpito
    assert.ok(target.hp / target.maxHp <= 0.4 + 1e-9 && target.hp / target.maxHp > 0.3, `quota ${target.hp / target.maxHp}`);
  }
  assert.equal(sizes[0], 3);
  assert.equal(game.party.size, 1);
  for (let i = 1; i < max.length; i++) assert.ok(max[i] < max[i - 1]);
});

test('stanza senza nessuno: scade', () => {
  const net = lobby([['warrior', 30]]);
  net.clients[0].send({ t: 'LEAVE' });
  net.run(1000);
  assert.ok(net.hub.rooms.has(net.code));
  for (let i = 0; i < NET.emptyRoom * NET.tickRate; i++) net.hub.tick();
  assert.equal(net.hub.rooms.has(net.code), false);
});
