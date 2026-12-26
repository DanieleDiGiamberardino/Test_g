// Prova del server vero: /health, file statici, due client WebSocket in spedizione, chiusura 1001.
// Uso: npm run build && node tools/coop-smoke.mjs
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';
import { sound } from '../tests/helpers3b.js';

const { ClientSession } = await import('../src/net/ClientSession.js');
const { WsTransport } = await import('../src/net/WsTransport.js');
const { createView } = await import('../src/net/CoopView.js');
const { importHero } = await import('../src/coop/HeroImport.js');

const PORT = 8799;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = fork(fileURLToPath(new URL('../server/index.js', import.meta.url)), {
  env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'inherit', 'ipc'],
});

let timer = null;
try {
  await once(server.stdout, 'data');
  const health = await (await fetch(`http://127.0.0.1:${PORT}/health`)).json();
  assert.equal(health.ok, true);
  const page = await fetch(`http://127.0.0.1:${PORT}/`);
  assert.equal(page.status, 200, 'dist/ mancante: npm run build');
  assert.equal((await fetch(`http://127.0.0.1:${PORT}/..%2f..%2fpackage.json`)).status, 404);
  console.log('✔ /health e file statici');

  const closes = [];
  const player = (classId) => {
    const payload = makeSave(classId, 30);
    return new ClientSession({
      open: () => {
        const transport = new WsTransport(`ws://127.0.0.1:${PORT}`);
        transport.on('close', (e) => closes.push(e.code));
        return transport;
      },
      hello: () => payload,
      createView: () => createView(importHero(payload, sound), { sound }),
    });
  };
  const [a, b] = [player('warrior'), player('cleric')];
  const move = { x: 0, y: 0 };
  timer = setInterval(() => {
    for (const s of [a, b]) {
      s.tick(s === b ? move : undefined);
      s.frame(1 / 60);
    }
  }, 1000 / 60);

  a.connect({ action: 'create' });
  await sleep(500);
  b.connect({ action: 'join', code: a.room.code });
  await sleep(500);
  a.send({ t: 'SETUP', activity: 'dungeon', expedition: 'crypt' });
  await sleep(200);
  a.send({ t: 'READY', ready: true });
  b.send({ t: 'READY', ready: true });
  await sleep(4000);
  assert.equal(a.room.state, 'running');
  assert.equal(b.view.dungeon.id, 'crypt');
  console.log(`✔ stanza ${a.room.code}: due client nella spedizione, ping ${Math.round(b.rtt)} ms`);

  const x = b.view.hero.x;
  move.x = 1;
  await sleep(600);
  move.x = 0;
  await sleep(400);
  assert.ok(b.view.hero.x > x + 40, 'il movimento arriva al server');
  assert.ok(a.view.allies.size === 1 && [...a.view.allies.values()][0].hero.x > x);
  console.log('✔ movimento visto da entrambi');

  server.send('shutdown');
  const [code] = await once(server, 'exit');
  assert.equal(code, 0);
  await sleep(200);
  assert.ok(closes.includes(1001), `codici di chiusura: ${closes}`);
  console.log('✔ chiusura pulita 1001');
} finally {
  clearInterval(timer);
  if (server.exitCode === null) server.kill();
}
process.exit(0);
