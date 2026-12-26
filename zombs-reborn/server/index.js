// Server co-op autoritativo: la stessa simulazione del gioco a 60 Hz. `npm run server`
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { createStorage } from '../src/coop/memoryStorage.js';
import { NET, FIXED_STEP_MS } from '../src/data/config.js';
import { Rooms } from './Rooms.js';
import { createHttp } from './http.js';
import { attachSockets } from './socket.js';

// La simulazione non deve scrivere nulla: l'unico storage è in memoria
Object.defineProperty(globalThis, 'localStorage', { value: createStorage(), configurable: true, writable: true });

const port = Number(process.env.PORT) || NET.localPort;
const MAX_CATCH_UP = 10;

const rooms = new Rooms({ log: (text) => console.warn(text) });
const http = createHttp({
  dist: fileURLToPath(new URL('../dist', import.meta.url)),
  health: () => ({ ok: true, rooms: rooms.rooms.size }),
});
const closeSockets = attachSockets(http, rooms);

let last = performance.now();
let debt = 0;
const loop = setInterval(() => {
  const now = performance.now();
  debt = Math.min(debt + now - last, FIXED_STEP_MS * MAX_CATCH_UP);
  last = now;
  while (debt >= FIXED_STEP_MS) {
    rooms.tick();
    debt -= FIXED_STEP_MS;
  }
}, FIXED_STEP_MS / 2);

http.listen(port, '0.0.0.0', () => console.log(`Server co-op in ascolto sulla porta ${port}`));

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  clearInterval(loop);
  closeSockets();
  http.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
// Lo smoke test chiede la chiusura via IPC (su Windows i segnali non arrivano)
process.on('message', (m) => m === 'shutdown' && shutdown());
