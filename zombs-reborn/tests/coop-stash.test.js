// Tappa 6A.3: Baule di Squadra e invio diretto, con server vero su rete finta
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { store, Game, sound, config } from './helpers3b.js';
import { netRoom, hello } from './helpers-coop.js';

const Escrow = await import('../src/game/TeamEscrow.js');
const { readStash } = await import('../src/game/StashSystem.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { loadGame } = await import('../src/game/SaveSystem.js');
const { INVENTORY_SIZE, NET, TEAM_STASH_SIZE } = config;

const gear = (slot = 'helm', uid = 900) => ({ uid, slot, rarity: 'rare', level: 20, name: `Pezzo ${uid}`, stats: { defense: 3 }, affixes: [], locked: false });

// Due o tre client grezzi nella stessa stanza in lobby: il protocollo senza interfaccia
function lobby(count = 2) {
  const room = netRoom({ latency: 20, jitter: 0 });
  const clients = [room.client()];
  hello(clients[0], 'create', 'warrior', 30);
  room.run(200);
  const { code } = clients[0].last('WELCOME').room;
  for (let i = 1; i < count; i++) {
    clients.push(room.client());
    hello(clients[i], 'join', 'cleric', 30, { code });
    room.run(200);
  }
  const ids = clients.map((c) => c.last('WELCOME').you);
  const server = room.hub.rooms.get(code);
  return { ...room, clients, ids, server, code };
}

const stashOf = (c) => c.last('STASH').items;
const rewards = (c, key) => c.all('REWARD').filter((m) => m.data[key]);
const results = (c) => rewards(c, 'escrow').flatMap((m) => m.data.escrow);
const ack = (c, message, extra = {}) => c.send({ t: 'ACK', rseq: message.rseq, ...extra });

test('deposito e ritiro concorrente: un solo vincitore, conferma al proprietario', () => {
  const { clients: [a, b, c], run } = lobby(3);
  a.send({ t: 'STASH_PUT', eid: 'e1', item: gear() });
  run(200);
  assert.equal(stashOf(b).length, 1);
  assert.equal(stashOf(b)[0].ownerName, stashOf(a)[0].ownerName);
  b.send({ t: 'STASH_TAKE', eid: 'e1' });
  c.send({ t: 'STASH_TAKE', eid: 'e1' });
  run(200);
  const got = [...rewards(b, 'transfer'), ...rewards(c, 'transfer')];
  assert.equal(got.length, 1);
  assert.equal(stashOf(a).length, 0);
  assert.deepEqual(results(a), [], 'niente conferma prima che il destinatario abbia salvato');
  ack(rewards(b, 'transfer').length ? b : c, got[0]);
  run(200);
  assert.deepEqual(results(a).map((r) => [r.eid, r.done]), [['e1', true]]);
});

test('zaino pieno: il rifiuto rimette l’oggetto nel Baule', () => {
  const { clients: [a, b], run } = lobby();
  a.send({ t: 'STASH_PUT', eid: 'e1', item: gear() });
  run(200);
  b.send({ t: 'STASH_TAKE', eid: 'e1' });
  run(200);
  ack(b, rewards(b, 'transfer')[0], { refused: true });
  run(200);
  assert.deepEqual(stashOf(a).map((i) => i.eid), ['e1']);
  assert.deepEqual(results(a), []);
});

test('tetto di 16, oggetti manomessi e doppioni di richiesta', () => {
  const { clients: [a], run } = lobby();
  for (let i = 0; i < TEAM_STASH_SIZE + 1; i++) a.send({ t: 'STASH_PUT', eid: `e${i}`, item: gear('helm', i) });
  a.send({ t: 'STASH_PUT', eid: 'e0', item: gear() });
  run(400);
  assert.equal(stashOf(a).length, TEAM_STASH_SIZE);
  assert.deepEqual(results(a).map((r) => r.reason), ['stash_full']);
  a.send({ t: 'STASH_PUT', eid: 'bad', item: { slot: 'helm' } });
  run(200);
  assert.equal(results(a).at(-1).reason, 'invalid');
});

test('invio diretto: consegna, zaino pieno segnalato dal destinatario', () => {
  const { clients: [a, b], ids, server, run } = lobby();
  a.send({ t: 'SEND_ITEM', eid: 's1', item: gear(), to: ids[1] });
  run(200);
  const [message] = rewards(b, 'transfer');
  assert.equal(message.data.transfer.eid, 's1');
  ack(b, message);
  run(200);
  assert.equal(results(a)[0].done, true);
  server.members.get(ids[1]).profile.bag = INVENTORY_SIZE;
  a.send({ t: 'SEND_ITEM', eid: 's2', item: gear(), to: ids[1] });
  run(200);
  assert.equal(rewards(b, 'transfer').length, 1);
  assert.equal(results(a).at(-1).reason, 'bag_full');
});

test('proprietario scollegato: oggetto bloccato; uscito: sparisce dal Baule', () => {
  const { clients: [a, b], run } = lobby();
  a.send({ t: 'STASH_PUT', eid: 'e1', item: gear() });
  run(200);
  a.transport.close();
  run(200);
  assert.equal(stashOf(b)[0].locked, true);
  b.send({ t: 'STASH_TAKE', eid: 'e1' });
  run(200);
  assert.equal(rewards(b, 'transfer').length, 0);
  run((NET.grace + 1) * 1000);
  assert.deepEqual(stashOf(b), []);
});

test('il destinatario sparisce prima di confermare: l’oggetto torna nel Baule', () => {
  const { clients: [a, b], run } = lobby();
  a.send({ t: 'STASH_PUT', eid: 'e1', item: gear() });
  run(200);
  b.send({ t: 'STASH_TAKE', eid: 'e1' });
  run(200);
  b.send({ t: 'LEAVE' });
  run(200);
  assert.deepEqual(stashOf(a).map((i) => i.eid), ['e1']);
});

// --- Registro locale ---

function heroWith(item) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId: 'warrior' });
  if (item) game.inventory.push(item);
  return game;
}
const names = (game) => game.inventory.map((i) => i.name);

test('prestito, ritorno nello zaino, poi nel Baule Personale se lo zaino è pieno', () => {
  const game = heroWith(gear());
  const lent = Escrow.lendItem(game, 900, 'tok');
  assert.ok(lent.eid);
  assert.equal(names(game).includes('Pezzo 900'), false);
  assert.equal(Escrow.readEscrow().length, 1);
  assert.ok(Escrow.returnEscrow(game, lent.eid));
  assert.ok(names(game).includes('Pezzo 900'));
  assert.deepEqual(Escrow.readEscrow(), []);

  const again = Escrow.lendItem(game, game.inventory.at(-1).uid, 'tok');
  while (game.inventory.length < INVENTORY_SIZE) game.inventory.push(gear('boots', game.nextUid++));
  Escrow.returnEscrow(game, again.eid);
  assert.deepEqual(readStash().items.map((i) => i.name), ['Pezzo 900']);
});

test('orfani: solo stanze lasciate o ferme; il caricamento toglie il doppione', () => {
  const game = heroWith(gear());
  const lent = Escrow.lendItem(game, 900, 'tok', 1000);
  assert.deepEqual(Escrow.restoreOrphans(game, { token: 'tok', now: 1e9 }), []);
  assert.deepEqual(Escrow.restoreOrphans(game, { token: null, now: 1000 + Escrow.ESCROW_STALE - 1 }), []);
  assert.equal(Escrow.restoreOrphans(game, { token: null, now: 1000 + Escrow.ESCROW_STALE }).length, 1);
  // Interrotto tra il registro e lo zaino: vince il registro
  const item = game.inventory.at(-1);
  Escrow.lendItem(game, item.uid, 'tok');
  game.inventory.push({ ...gear(), escrowId: Escrow.readEscrow()[0].eid });
  Escrow.reconcileWithEscrow(game);
  assert.equal(names(game).includes('Pezzo 900'), false);
});

test('consegna ricevuta due volte: un solo oggetto; con lo zaino pieno si rifiuta', () => {
  const game = heroWith();
  const transfer = { eid: 'x1', item: gear() };
  assert.equal(Escrow.receiveTransfer(game, transfer), true);
  assert.equal(Escrow.receiveTransfer(game, transfer), true);
  assert.equal(names(game).filter((n) => n === 'Pezzo 900').length, 1);
  assert.equal(game.inventory.at(-1).fromStash, true);
  assert.ok(loadGame(game), 'il salvataggio della consegna si ricarica');
  while (game.inventory.length < INVENTORY_SIZE) game.inventory.push(gear('boots', game.nextUid++));
  assert.equal(Escrow.receiveTransfer(game, { eid: 'x2', item: gear() }), false);
});

test('Esporta/Importa porta con sé il registro; i file vecchi restano validi', () => {
  const game = heroWith(gear());
  Escrow.lendItem(game, 900, 'tok');
  const { json } = exportSave(game);
  store.clear();
  assert.equal(importSave(json).ok, true);
  assert.equal(Escrow.readEscrow().length, 1);
  const old = JSON.parse(json);
  delete old.escrow;
  assert.equal(importSave(JSON.stringify(old)).ok, true);
  assert.deepEqual(Escrow.readEscrow(), []);
});

test('client vero: deposito, stanza persa (riavvio server), oggetto recuperato in Solo', () => {
  const room = netRoom();
  const me = room.player('warrior', 30);
  me.session.connect({ action: 'create' });
  room.play(500);
  const game = heroWith(gear());
  const lent = Escrow.lendItem(game, 900, me.session.token);
  me.session.send({ t: 'STASH_PUT', eid: lent.eid, item: lent.item });
  room.play(500);
  assert.equal(me.session.stash.length, 1);
  room.hub.rooms.clear();
  const found = Escrow.restoreOrphans(game, { token: null, now: Date.now() + Escrow.ESCROW_STALE });
  assert.equal(found.length, 1);
  assert.ok(names(game).includes('Pezzo 900'));
});
