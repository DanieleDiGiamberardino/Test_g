// Verifica a vista di ritmo ed economia (Mappa Mondo, Stalla, tetto dell’Enhance, fuga) a 1280×720 con
// Chrome headless (CDP). Uso: npm run build && node tools/pacing-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { createHttp } = await import('../server/http.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES } = await import('../src/data/config.js');

const OUT = process.argv[2] || join(tmpdir(), 'pacing-visual');
const PORT = 8798;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const http = createHttp({ dist: fileURLToPath(new URL('../dist', import.meta.url)), health: () => ({ ok: true }) });
await new Promise((done) => http.listen(PORT, done));
const profile = mkdtempSync(join(tmpdir(), 'pacing-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });

let socket;
let nextId = 0;
let session;
const waiting = new Map();
const errors = [];
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const id = ++nextId;
  waiting.set(id, { ok, fail });
  socket.send(JSON.stringify({ id, method, params, sessionId }));
});
const call = (method, params) => send(method, params, session);
const run = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;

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
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true, width: 1280, height: 720 });
  ({ sessionId: session } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
}

// Riquadri HUD che si toccano o escono dallo schermo; righe dei pannelli che traboccano
const OVERLAPS = `(() => {
  const ids = ['hero-panel', 'survival-pill', 'quest-tracker', 'side-column', 'loot-feed', 'boss-bar', 'combo-0', 'skill-bar', 'combo-1', 'mount-btn', 'menu-bar'];
  const rect = (id) => { const el = document.getElementById(id); return el && !el.closest('.hidden') ? el.getBoundingClientRect() : null; };
  const boxes = ids.map((id) => [id, rect(id)]).filter(([, r]) => r && r.width > 1 && r.height > 1);
  const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, p] = boxes[i], [b, q] = boxes[j];
    if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(a + '×' + b);
  }
  for (const [id, r] of boxes) if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) out.push(id + ' fuori schermo');
  for (const el of document.querySelectorAll('.world-node, .stable-row, .enhance-cap, .enhance-row')) {
    const r = el.getBoundingClientRect();
    if (r.width < 1) continue;
    if (el.scrollWidth > el.clientWidth + 1) out.push(el.className + ' trabocca');
    if (r.left < -1 || r.right > 1281 || r.top < -1 || r.bottom > 721) out.push(el.className + ' fuori schermo');
  }
  const nodes = [...document.querySelectorAll('.world-node')].map((n) => n.getBoundingClientRect());
  nodes.forEach((p, i) => nodes.slice(i + 1).forEach((q) => { if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) out.push('regioni sovrapposte'); }));
  return out;
})()`;

const text = (selector) => run(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())`);
const key = (k, type = 'keydown') => run(`window.dispatchEvent(new KeyboardEvent('${type}', { key: ${JSON.stringify(k)} }))`);

async function click(selector) {
  const ok = await run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b); })()`);
  if (!ok) throw new Error(`Manca ${selector}`);
  await sleep(500);
}

// Clic vero sul canvas: l’eroe sta al centro della visuale
async function clickAt(x, y) {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
    await call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  }
  await sleep(700);
}

async function shot(name, info) {
  const { data } = await call('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
  const overlaps = await run(OVERLAPS);
  if (overlaps.length) errors.push(`${name}: ${overlaps.join(', ')}`);
  console.log(name, overlaps.length ? `SOVRAPPOSIZIONI ${overlaps.join(', ')}` : 'nessuna sovrapposizione', info ? JSON.stringify(info) : '');
}

const go = async (path = '/') => { await call('Page.navigate', { url: `http://localhost:${PORT}${path}` }); await sleep(1500); };

// Entra in gioco con un eroe e un account fatti apposta
async function play(classId, level, { zone = 'lightshire', at = null, mounts = [], sigils = 0, hero = () => {} } = {}) {
  const { save, camp } = makeSave(classId, level, { tweak: (g) => {
    g.currentZone = zone;
    g.discoveredPortals = ['lightshire'];
    Object.assign(g.hero, at || ZONES[zone].village);
    hero(g);
  } });
  camp.mounts = { owned: mounts, selected: mounts.length ? { 1: mounts.at(-1) } : {}, seeded: true };
  camp.sigils = sigils;
  // La pagina aperta risalverebbe in uscita: prima si lascia il gioco
  await go('/health');
  await run(`localStorage.clear(); localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
    localStorage.setItem(${JSON.stringify(CAMP_KEY)}, ${JSON.stringify(JSON.stringify(camp))});`);
  await go();
  await click('[data-action="lplay"]');
  await sleep(1000);
}

const { stable } = ZONES.lightshire.camp;
const beside = { x: stable.x + 90, y: stable.y + 50 };
const openStable = async () => { await clickAt(640 - 90, 360 - 50); };

try {
  await connect();

  const ridge = ZONES.deserto.waypoints[0].id;
  await play('warrior', 13, { zone: 'deserto', hero: (g) => {
    g.bestiary = { ratkin_king: 1, ash_lord: 1 };
    g.discoveredPortals = ['lightshire', ZONES.valscura.waypoints[0].id, ridge];
  } });
  await key('n');
  await sleep(600);
  await shot('01-mappa-mondo-portali-1-di-2', await text('.world-node'));

  await play('warrior', 10, { at: beside, mounts: ['lightshire'] });
  await shot('02-stalla-nel-villaggio');

  const panel = async (name, options, level = 5) => {
    await play('warrior', level, { at: beside, ...options });
    await openStable();
    await shot(name, await text('.stable-row'));
  };
  await panel('03-stalla-bloccata', { hero: (g) => { g.gold = 500; } });
  await panel('04-stalla-comprabile', { sigils: 30, hero: (g) => { g.gold = 100000; g.bestiary = { ratkin_king: 1, dune_dragon: 1 }; } }, 18);
  await panel('05-stalla-posseduta', { mounts: ['lightshire', 'dune'], sigils: 10, hero: (g) => { g.gold = 2000; } }, 30);

  await play('warrior', 12, { hero: (g) => {
    g.gold = 50000;
    g.fragments = 500;
    Object.assign(g.enhance, { weapon: 10, helm: 8, armor: 8, pants: 7, boots: 5, ring: 0 });
  } });
  await key('c');
  await sleep(500);
  await click('[data-action="tab"][data-arg="enhance"]');
  await shot('06-enhance-tetto', await text('.enhance-cap, [data-action="enhance"], .game-btn[disabled]'));

  // Arciere contro gli Scorpioni: prima gira attorno, poi scappa dritto
  const camp = ZONES.deserto.spawns.find((s) => s.id === 'dune_camp');
  await play('archer', 15, { zone: 'deserto', at: { x: camp.x - 150, y: camp.y + 60 }, hero: (g) => { g.bestiary = { ratkin_king: 1, ash_lord: 1 }; } });
  await sleep(600);
  let held = null;
  for (const k of ['w', 'd', 's', 'a', 'w', 'd', 's']) {
    if (held) await key(held, 'keyup');
    await key(held = k);
    await sleep(450);
  }
  await shot('07-kiting-in-tondo');
  await key(held, 'keyup');
  await key('a');
  await sleep(1400);
  await shot('08-fuga-dritta');
  await key('a', 'keyup');

  console.log('errori in pagina:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(error.stack || String(error));
  console.error(error);
} finally {
  chrome.kill();
  http.close();
  process.exit(errors.length ? 1 : 0);
}
