import test from 'node:test';
import assert from 'node:assert/strict';
import { match } from './helpers-coop.js';

const { normalizeServer, resolveServer, saveServer, healthUrl, wakeServer } = await import('../src/net/serverUrl.js');
const { decodeSafe } = await import('../src/net/protocol.js');
const { createStorage } = await import('../src/coop/memoryStorage.js');

test('indirizzo del server: link, scelta salvata, build, locale, stessa origine', () => {
  const storage = createStorage();
  const location = { host: 'gioco.example', protocol: 'https:' };
  assert.equal(resolveServer({ storage, location }).url, 'wss://gioco.example');
  assert.equal(resolveServer({ storage, location, env: { DEV: true } }).url, 'ws://localhost:8787');
  assert.equal(resolveServer({ storage, location, env: { VITE_COOP_WS_URL: 'wss://coop.example' } }).url, 'wss://coop.example');
  const linked = resolveServer({ search: '?ws=https://x.trycloudflare.com/percorso', storage, location });
  assert.deepEqual(linked, { url: 'wss://x.trycloudflare.com', custom: true });
  assert.equal(resolveServer({ storage, location }).url, linked.url, 'resta salvato');
  saveServer(storage, '');
  assert.equal(resolveServer({ storage, location }).custom, false);
  assert.equal(normalizeServer('javascript://alert'), null);
  assert.equal(normalizeServer('localhost:8787'), 'ws://localhost:8787');
  assert.equal(healthUrl('wss://a.example'), 'https://a.example/health');
});

test('cold start: avvisa dell’avvio e riprova finché risponde; poi si arrende', async () => {
  let calls = 0;
  let waking = 0;
  const sleep = async () => {};
  const fetchFn = async () => {
    calls += 1;
    if (calls < 4) throw new Error('dorme');
    return { ok: true };
  };
  assert.equal(await wakeServer('ws://a', { fetchFn, sleep, onWaking: () => { waking += 1; } }), true);
  assert.equal(calls, 4);
  assert.ok(waking >= 3);
  assert.equal(await wakeServer('ws://a', { fetchFn: async () => ({ ok: false }), sleep, attempts: 3 }), false);
});

test('i messaggi del server non possono portare HTML', () => {
  const message = decodeSafe(JSON.stringify({ t: 'ROOM', name: '<img src=x onerror="a()">', '"><b': 1 }));
  assert.equal(message.name, 'img src=x onerror=a()');
  assert.equal(Object.keys(message).length, 2);
});

test('collegamento muto: il client se ne accorge, riapre e rientra', () => {
  const { players, game, play, net } = match([['warrior', 30], ['cleric', 30]]);
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  const { session } = players[1];
  const first = session.transport;
  net.stall(first, 60000);
  play(12000);
  assert.notEqual(session.transport, first);
  assert.equal(session.status, 'joined');
});
