// Verifica a vista delle regioni di Aldemara a 1280×720 con Chrome headless (CDP).
// Uso: npm run build && node tools/world-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { createHttp } = await import('../server/http.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES } = await import('../src/data/config.js');

const OUT = process.argv[2] || join(tmpdir(), 'world-visual');
const PORT = 8799;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const http = createHttp({ dist: fileURLToPath(new URL('../dist', import.meta.url)), health: () => ({ ok: true }) });
await new Promise((done) => http.listen(PORT, done));
const profile = mkdtempSync(join(tmpdir(), 'world-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });

let socket;
let nextId = 0;
const waiting = new Map();
const errors = [];
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const id = ++nextId;
  waiting.set(id, { ok, fail });
  socket.send(JSON.stringify({ id, method, params, sessionId }));
});

async function connect() {
  const portFile = join(profile, 'DevToolsActivePort');
  while (!existsSync(portFile)) await sleep(100);
  await sleep(200);
  const [port, path] = readFileSync(portFile, 'utf8').split('\n');
  socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  socket.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    const entry = waiting.get(m.id);
    if (!entry) return;
    waiting.delete(m.id);
    if (m.error) entry.fail(new Error(m.error.message));
    else entry.ok(m.result);
  });
  await new Promise((done) => socket.addEventListener('open', done));
}

// Riquadri HUD visibili che si toccano
const OVERLAPS = `(() => {
  const ids = ['hero-panel', 'quest-tracker', 'side-column', 'loot-feed', 'boss-bar', 'action-bar', 'menu-bar', 'map-panel'];
  const open = document.querySelector('#map-panel:not(.hidden)');
  const boxes = ids.filter((id) => !open || id === 'map-panel').map((id) => [id, document.getElementById(id)])
    .filter(([, el]) => el && !el.classList.contains('hidden')).map(([id, el]) => [id, el.getBoundingClientRect()])
    .filter(([, r]) => r.width > 1 && r.height > 1);
  const out = [];
  const hit = (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (hit(boxes[i][1], boxes[j][1])) out.push(boxes[i][0] + '×' + boxes[j][0]);
  for (const [id, r] of boxes) if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) out.push(id + ' fuori schermo');
  const cards = [...document.querySelectorAll('.world-node')].map((c) => c.getBoundingClientRect());
  cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => { if (hit(a, b)) out.push('regioni sovrapposte'); }));
  const map = document.querySelector('.world-map')?.getBoundingClientRect();
  if (map && cards.some((c) => c.left < map.left || c.right > map.right || c.top < map.top || c.bottom > map.bottom)) out.push('regione fuori mappa');
  return out;
})()`;

let call;
const run = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
const go = async () => { await call('Page.navigate', { url: `http://localhost:${PORT}/` }); await sleep(1500); };
const key = (k) => run(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)} }))`);

// Riapre il gioco con l'eroe nella zona e nel punto voluti
async function scene(name, zone, at, { portals = ['lightshire'], level = 30, map = false } = {}) {
  const { save, camp } = makeSave('warrior', level, { tweak: (g) => {
    g.currentZone = zone;
    g.discoveredPortals = portals;
    g.bestiary = { ratkin_king: 1, ash_lord: 1 };
    Object.assign(g.hero, at);
  } });
  // La pagina aperta risalverebbe in uscita: prima si lascia il gioco
  await call('Page.navigate', { url: `http://localhost:${PORT}/health` });
  await sleep(300);
  await run(`localStorage.clear(); localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
    localStorage.setItem(${JSON.stringify(CAMP_KEY)}, ${JSON.stringify(JSON.stringify(camp))});`);
  await go();
  await run("document.querySelector('[data-action=\"lplay\"]').click()");
  await sleep(700);
  if (map) await key('n');
  await sleep(1300);
  const { data } = await call('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
  console.log(name, JSON.stringify(await run(OVERLAPS)));
}

try {
  await connect();
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true, width: 1280, height: 720 });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  call = (method, params) => send(method, params, sessionId);
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await go();

  const village = ZONES.lightshire.village;
  await scene('01-mappa-inizio', 'lightshire', village, { level: 12, map: true });
  await scene('02-mappa-portali', 'deserto', ZONES.deserto.village, {
    portals: ['lightshire', 'valscura', 'deserto', 'deserto_ridge', 'tundra', 'ossidiana'], map: true,
  });
  for (const id of ['lightshire', 'valscura']) {
    const w = ZONES[id].waypoints[0];
    await scene(`09-${id}-portale`, id, { x: w.x + 90, y: w.y + 40 }, { portals: ['lightshire', id] });
  }
  let n = 3;
  for (const id of ['deserto', 'tundra', 'ossidiana']) {
    const zone = ZONES[id];
    const w = zone.waypoints[0];
    await scene(`0${n++}-${id}-portale`, id, { x: w.x + 90, y: w.y + 40 }, { portals: ['lightshire', id] });
    const dragon = zone.spawns.find((s) => s.type.endsWith('_dragon'));
    await scene(`0${n++}-${id}-drago`, id, { x: dragon.x - 190, y: dragon.y + 40 }, { portals: ['lightshire', id] });
  }
  console.log('errori in pagina:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(error.stack || String(error));
  console.error(error);
} finally {
  chrome.kill();
  http.close();
  process.exit(errors.length ? 1 : 0);
}
