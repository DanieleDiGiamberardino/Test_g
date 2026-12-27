// Verifica a vista delle regioni di Aldemara a 1280×720 con Chrome headless (CDP).
// Regioni ed Eventi di Zona (Solo e Duo col server vero), su più pagine in parallelo.
// Uso: npm run build && node tools/world-visual.mjs <cartella> (ONLY=eventi | regioni per una parte sola,
// SCENE=<espressione> per le sole scene di regione con quel nome, es. SCENE=letto)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';
import { WARP, soloEvents, duoEvents } from './world-events.mjs';

const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { Rooms } = await import('../server/Rooms.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES } = await import('../src/data/config.js');
const { LANDSCAPES } = await import('../src/data/landscape.js');

const OUT = process.argv[2] || join(tmpdir(), 'world-visual');
const PORT = 8799;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const http = createHttp({ dist: fileURLToPath(new URL('../dist', import.meta.url)), health: () => ({ ok: true }) });
const rooms = new Rooms({ log: console.warn });
const closeSockets = attachSockets(http, rooms);
let last = performance.now();
const loop = setInterval(() => {
  for (let i = 0; i < 10 && performance.now() - last >= 1000 / 60; i++) { rooms.tick(); last += 1000 / 60; }
}, 8);
await new Promise((done) => http.listen(PORT, done));
const profile = mkdtempSync(join(tmpdir(), 'world-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });

let socket;
let nextId = 0;
const waiting = new Map();
const errors = [];
const clashes = [];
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
  const ids = ['hero-panel', 'quest-tracker', 'side-column', 'coop-pill', 'coop-allies', 'loot-feed', 'boss-bar', 'action-bar', 'menu-bar', 'map-panel'];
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

// Ogni pagina ha il proprio profilo del browser: salvataggi separati
async function openPage() {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true, width: 1280, height: 720 });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: WARP });
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const run = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  const go = async (path) => { await call('Page.navigate', { url: `http://localhost:${PORT}${path}` }); await sleep(1500); };
  return {
    run,
    go,
    key: (k) => run(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)} }))`),
    // Aspetta che il pulsante ci sia: con più pagine insieme il caricamento rallenta
    click: async (selector) => {
      const press = `(() => { const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b); })()`;
      for (let tries = 0; !await run(press); tries++) {
        if (tries > 50) throw new Error(`Manca ${selector}`);
        await sleep(200);
      }
      await sleep(400);
    },
    // La pagina aperta risalverebbe in uscita: prima si lascia il gioco
    load: async ({ save, camp }, { settings = null, path = '/' } = {}) => {
      await go('/health');
      await run(`localStorage.clear(); localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
        localStorage.setItem(${JSON.stringify(CAMP_KEY)}, ${JSON.stringify(JSON.stringify(camp))});
        ${settings ? `localStorage.setItem('idle_rpg_settings_v1', ${JSON.stringify(JSON.stringify(settings))});` : ''}`);
      await go(path);
    },
    shot: async (name) => {
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
      const overlaps = await run(OVERLAPS);
      if (overlaps.length) clashes.push(`${name}: ${overlaps.join(', ')}`);
      return overlaps;
    },
  };
}

// Riapre il gioco con l'eroe nella zona e nel punto voluti
async function scene(page, [name, zone, at, { portals = ['lightshire'], level = 30, map = null } = {}]) {
  await page.load(makeSave('warrior', level, { tweak: (g) => {
    g.currentZone = zone;
    g.discoveredPortals = portals;
    g.bestiary = { ratkin_king: 1, ash_lord: 1, dune_dragon: 1 };
    Object.assign(g.hero, at);
  } }));
  await page.click('[data-action="lplay"]');
  await sleep(500);
  if (map) await page.key(map);
  await sleep(1300);
  const overlaps = await page.shot(name);
  const terrain = await page.run("Math.round(performance.getEntriesByName('terrain').at(-1)?.duration ?? -1)");
  console.log(name, `terreno ${terrain} ms`, JSON.stringify(overlaps));
}

function regionScenes() {
  const list = [['00-mondo', 'lightshire', ZONES.lightshire.village, { level: 12, map: 'n' }]];
  let n = 0;
  for (const [id, zone] of Object.entries(ZONES)) {
    const tag = `${++n}-${id}`;
    const portals = ['lightshire', id];
    const near = (p, dx = 100, dy = 60) => ({ x: p.x + dx, y: p.y + dy });
    const [first, second] = LANDSCAPES[id].landmarks;
    list.push([`${tag}-a-landmark`, id, near(first), { portals }]);
    list.push([`${tag}-b-landmark`, id, near(second), { portals }]);
    list.push([`${tag}-c-ingresso`, id, near(zone.entrances[0], 130, 90), { portals }]);
    list.push([`${tag}-d-mappa`, id, near(zone.waypoints[0], 90, 40), { portals, map: 'm' }]);
    const lair = LANDSCAPES[id].lair;
    if (!lair) continue;
    const dragon = zone.spawns.find((s) => s.id === lair.spawn);
    list.push([`${tag}-e-tana`, id, near(dragon, -230, 60), { portals }]);
    list.push([`${tag}-f-raggio`, id, near(dragon, -470, 190), { portals }]);
  }
  // Letto asciutto accanto alla strada, da vicino e sulla mappa intera
  list.push(['3-deserto-g-letto', 'deserto', { x: 2520, y: 1390 }, { portals: ['lightshire', 'deserto'] }]);
  list.push(['3-deserto-h-letto-nord', 'deserto', { x: 1960, y: 420 }, { portals: ['lightshire', 'deserto'] }]);
  return list;
}

const LANES = 3;
async function lanes(jobs) {
  await Promise.all(Array.from({ length: LANES }, async () => {
    const page = await openPage();
    while (jobs.length) await jobs.shift()(page);
  }));
}

try {
  await connect();
  const only = process.env.SCENE ? 'regioni' : process.env.ONLY;
  const wanted = new RegExp(process.env.SCENE || '');
  const jobs = [];
  if (only !== 'regioni') jobs.push(...soloEvents());
  if (only !== 'eventi') jobs.push(...regionScenes().filter(([name]) => wanted.test(name)).map((args) => (page) => scene(page, args)));
  await Promise.all([lanes(jobs), only !== 'regioni' && duoEvents({ openPage, rooms })]);
  console.log('sovrapposizioni:', clashes.length ? clashes : 'nessuna');
  console.log('errori in pagina:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(error.stack || String(error));
  console.error(error);
} finally {
  chrome.kill();
  clearInterval(loop);
  closeSockets();
  http.close();
  process.exit(errors.length || clashes.length ? 1 : 0);
}
