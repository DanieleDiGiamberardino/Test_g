// Verifica a vista della Fase 2 (Sopravvivenza, Destrieri, Combo, etichette) a 1280×720 con Chrome
// headless (CDP), in Solo e in Duo. Uso: npm run build && node tools/fase2-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES } = await import('../src/data/config.js');

const OUT = process.argv[2] || join(tmpdir(), 'fase2-visual');
const PORT = 8797;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const http = createHttp({ dist: fileURLToPath(new URL('../dist', import.meta.url)), health: () => ({ ok: true }) });
const rooms = new Rooms({ log: console.warn });
attachSockets(http, rooms);
let last = performance.now();
setInterval(() => {
  for (let i = 0; i < 10 && performance.now() - last >= 1000 / 60; i++) { rooms.tick(); last += 1000 / 60; }
}, 8);
await new Promise((done) => http.listen(PORT, done));
const profile = mkdtempSync(join(tmpdir(), 'fase2-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });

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

// Riquadri HUD visibili che si toccano o escono dallo schermo
const OVERLAPS = `(() => {
  const ids = ['hero-panel', 'survival-pill', 'quest-tracker', 'side-column', 'coop-pill', 'coop-allies', 'loot-feed', 'boss-bar',
    'combo-0', 'skill-bar', 'combo-1', 'mount-btn', 'menu-bar', 'dummy-panel'];
  const boxes = ids.map((id) => [id, document.getElementById(id)]).filter(([, el]) => el && !el.closest('.hidden'))
    .map(([id, el]) => [id, el.getBoundingClientRect()]).filter(([, r]) => r.width > 1 && r.height > 1);
  const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, p] = boxes[i], [b, q] = boxes[j];
    if (a === 'side-column' && b === 'dummy-panel') continue;
    if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(a + '×' + b);
  }
  for (const [id, r] of boxes) if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) out.push(id + ' fuori schermo');
  return { out, presenti: boxes.map(([id]) => id).join(' ') };
})()`;

async function openPage() {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true, width: 1280, height: 720 });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const run = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  const go = async (path = '/') => { await call('Page.navigate', { url: `http://localhost:${PORT}${path}` }); await sleep(1500); };
  const page = {
    run,
    go,
    async load(classId, level, { zone = 'lightshire', at = null, mount = 'frost' } = {}) {
      const { save, camp } = makeSave(classId, level, { tweak: (g) => {
        g.currentZone = zone;
        g.discoveredPortals = ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'];
        g.bestiary = { ratkin_king: 1, ash_lord: 1, dune_dragon: 1, frost_dragon: 1 };
        g.survival = 70;
        if (classId === 'warrior') g.skillCombos = [['cleave', 'charge'], ['charge', 'cleave', 'whirlwind']];
        Object.assign(g.hero, at || ZONES[zone].village);
      } });
      camp.mounts = { owned: ['lightshire', 'dune', 'frost'], selected: { 1: mount } };
      // La pagina aperta risalverebbe in uscita: prima si lascia il gioco
      await go('/health');
      await run(`localStorage.clear(); localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
        localStorage.setItem(${JSON.stringify(CAMP_KEY)}, ${JSON.stringify(JSON.stringify(camp))});`);
      await go();
    },
    async solo(classId, level, options) {
      await page.load(classId, level, options);
      await run("document.querySelector('[data-action=\"lplay\"]').click()");
      await sleep(1200);
    },
    // Clic vero sul canvas, rispetto al centro della visuale
    async mouse(x, y) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
      }
      await sleep(700);
    },
    async click(selector) {
      const ok = await run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b); })()`);
      if (!ok) throw new Error(`Manca ${selector}`);
      await sleep(400);
    },
    async hover(selector) {
      const at = await run(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at[0], y: at[1] });
      await sleep(500);
    },
    key: (key, type = 'keydown') => run(`window.dispatchEvent(new KeyboardEvent('${type}', { key: ${JSON.stringify(key)} }))`),
    async shot(name, check = true) {
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
      if (check) console.log(name, JSON.stringify(await run(OVERLAPS)));
    },
  };
  return page;
}

try {
  await connect();
  const a = await openPage();

  // Solo: in sella lungo la strada di una regione nuova
  const road = ZONES.deserto.waypoints[0];
  await a.solo('warrior', 30, { zone: 'deserto', at: { x: road.x + 90, y: road.y + 40 } });
  await a.key('h');
  await sleep(300);
  await a.key('d');
  await sleep(250);
  await a.shot('01-solo-sella-deserto');
  await a.key('d', 'keyup');
  await a.hover('#survival-pill');
  await a.shot('02-solo-tooltip-sopravvivenza', false);
  await a.key('c');
  await sleep(500);
  await a.click('#role-panel [data-action="tab"][data-arg="skills"]').catch(() => {});
  await a.run("(() => { const el = document.querySelector('.combo-section'); el?.scrollIntoView({ block: 'end' }); })()");
  await sleep(300);
  await a.shot('03-solo-scheda-combo', false);

  // Scuderia nella scheda del Falò
  const { fire } = ZONES.lightshire.camp;
  await a.solo('warrior', 30, { at: { x: fire.x + 45, y: fire.y + 35 } });
  await a.mouse(640 - 45, 360 - 35);
  await a.run("document.querySelector('.stable-title')?.scrollIntoView()");
  await sleep(300);
  await a.shot('09-scuderia', false);

  // Etichette del villaggio
  for (const id of ['valscura', 'deserto']) {
    const { stash } = ZONES[id];
    await a.solo('warrior', 30, { zone: id, at: { x: stash.x + 110, y: stash.y + 40 } });
    await a.shot(`04-${id}-etichette`);
  }
  // Nomi dei Draghi su sabbia e neve, e tana d'Ossidiana senza branchi addosso
  for (const id of ['deserto', 'tundra', 'ossidiana']) {
    const dragon = ZONES[id].spawns.find((s) => s.type.endsWith('_dragon'));
    await a.solo('warrior', 30, { zone: id, at: { x: dragon.x - 330, y: dragon.y + 40 } });
    await a.key('h');
    await sleep(200);
    await a.shot(`05-${id}-drago`);
  }

  // Duo in sella nel deserto
  await a.load('warrior', 34, { mount: 'frost' });
  await a.click('[data-action="coopopen"]');
  await sleep(800);
  await a.click('[data-action="ccreate"]');
  await sleep(800);
  const [code] = [...rooms.rooms.keys()];
  const b = await openPage();
  await b.load('mage', 27, { mount: 'dune' });
  await b.go(`/?room=${code}`);
  await sleep(800);
  await b.click('[data-action="cjoin"]');
  for (const p of [a, b]) await p.click('[data-action="cready"]');
  await sleep(4500);
  const { game } = rooms.rooms.get(code).sim;
  const [h1, h2] = ['h1', 'h2'].map((id) => game.party.members.get(id).hero);
  const guard = () => { for (const h of [h1, h2]) h.guard = 1e9; };
  guard();
  // Lightshire col Manichino in vista
  const { dummy } = ZONES.lightshire.camp;
  Object.assign(h1, { x: dummy.x + 50, y: dummy.y + 50 });
  Object.assign(h2, { x: dummy.x + 110, y: dummy.y + 70 });
  await sleep(1500);
  await a.shot('06-duo-manichino');
  game.party.runAs('h1', () => travelTo(game, 'deserto', { at: { x: road.x + 90, y: road.y + 40 } }));
  await sleep(1500);
  guard();
  Object.assign(h2, { x: h1.x + 80, y: h1.y + 40 });
  await a.key('h');
  await b.key('h');
  await sleep(800);
  console.log('in sella', h1.mount, h2.mount);
  await a.shot('07-duo-sella-ospite-vede-leader');
  await b.shot('08-duo-sella-compagno');

  console.log('errori in pagina:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(error.stack || String(error));
  console.error(error);
} finally {
  chrome.kill();
  http.close();
  process.exit(errors.length ? 1 : 0);
}
