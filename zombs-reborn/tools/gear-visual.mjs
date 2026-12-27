// Verifica a vista di gear e Guardaroba a 1280×720 con Chrome headless (CDP): foglio `?page=gear` (Vite)
// e gioco vero (scheda, sella, Duo Co-op). Uso: npm run build && node tools/gear-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { createItem } = await import('../tests/helpers3b.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES } = await import('../src/data/config.js');
const { createServer } = await import('vite');
const OUT = process.argv[2] || join(tmpdir(), 'gear-visual');
const PORT = 8796;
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
const profile = mkdtempSync(join(tmpdir(), 'gear-chrome-'));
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
    async load(classId, level, { zone = 'lightshire', at = null, extra = null } = {}) {
      const { save, camp } = makeSave(classId, level, { tweak: (g) => {
        g.currentZone = zone;
        g.discoveredPortals = ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'];
        g.bestiary = { ratkin_king: 1, ash_lord: 1, dune_dragon: 1, frost_dragon: 1 };
        g.dungeonClears = { crypt: 1, den: 1, forge: 1, ossuary: 1 };
        Object.assign(g.hero, at || ZONES[zone].village);
        extra?.(g);
      } });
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
    async click(selector) {
      const ok = await run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b); })()`);
      if (!ok) throw new Error(`Manca ${selector}`);
      await sleep(400);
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

const VITE_PORT = 5196;
// Set completo su elmo e armatura, arma leggendaria, slot potenziati
const dressed = (setId, plus = 10) => (g) => {
  g.equipped.weapon = createItem(g, { slot: 'weapon', rarity: 'legendary', level: 70 });
  for (const slot of ['helm', 'armor']) g.equipped[slot] = createItem(g, { slot, level: 70, setId });
  Object.assign(g.enhance, { weapon: plus, armor: plus });
};
const check = (ok, what) => { if (!ok) errors.push(what); console.log(ok ? 'ok ' : 'NO ', what); };

async function sheets(page) {
  const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), server: { port: VITE_PORT, strictPort: true }, logLevel: 'error' });
  await vite.listen();
  for (const [name, query] of [['01-foglio', ''], ['02-foglio-ridotto', '&reduced=1']]) {
    await page.run(`location.href = 'http://localhost:${VITE_PORT}/tools/sprite-gallery.html?page=gear${query}'`);
    await sleep(3500);
    await page.shot(name, false);
    const stats = await page.run('({ ready: window.galleryStats?.ready, failed: window.galleryStats?.failed })');
    console.log(name, 'raster pronti:', stats?.ready);
    check(stats?.ready > 0 && !stats.failed.length, `${name}: raster falliti ${JSON.stringify(stats?.failed)}`);
  }
  await vite.close();
}

// Scheda Personaggio → Guardaroba → aspetto e «Nascondi Elmo», poi in sella
async function wardrobe(page) {
  await page.load('warrior', 100, { extra: (g) => {
    dressed('void')(g);
    g.inventory.push(createItem(g, { slot: 'helm', rarity: 'epic', level: 45 }), createItem(g, { slot: 'armor', level: 60, setId: 'ashen' }));
  } });
  await page.shot('03-prehome', false);
  await page.click('[data-action="lplay"]');
  await sleep(800);
  await page.key('c');
  await sleep(500);
  await page.shot('04-scheda-equip');
  await page.click('[data-action="wopen"]');
  await sleep(600);
  await page.shot('05-guardaroba-arma');
  await page.click('[data-action="wslot"][data-arg="helm"]');
  await page.click('[data-action="wpick"][data-arg="helm:epic.3"]');
  await page.shot('06-guardaroba-elmo');
  await page.click('[data-action="whelm"]');
  await page.click('[data-action="wslot"][data-arg="armor"]');
  await page.click('[data-action="wpick"][data-arg="armor:set.ashen"]');
  await sleep(500);
  await page.shot('07-guardaroba-senza-elmo');
  const transmog = await page.run("JSON.parse(localStorage.getItem('idle_rpg_save_v1')).transmog");
  check(transmog?.hideHelm === true && transmog.armor === 'set.ashen', `Trasmog salvato ${JSON.stringify(transmog)}`);
  const wide = await page.run("[...document.querySelectorAll('.wardrobe, .look-grid')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.className)");
  check(!wide.length, `nessuno scorrimento orizzontale nel Guardaroba ${wide.join(' ')}`);
  await page.key('c');
  await sleep(400);
  await page.key('h');
  await sleep(1500);
  await page.shot('08-in-sella');
}

// Duo Co-op: ognuno vede l'aspetto dell'altro, anche durante skill e Parata
async function duo(a, b) {
  await a.load('mage', 100, { extra: dressed('eclipse') });
  await a.click('[data-action="coopopen"]');
  await sleep(700);
  await a.click('[data-action="ccreate"]');
  await sleep(900);
  const code = [...rooms.rooms.keys()].at(-1);
  await b.load('cleric', 100, { extra: dressed('seeker', 8) });
  await b.go(`/?room=${code}`);
  await sleep(700);
  await b.click('[data-action="cjoin"]');
  await sleep(500);
  await a.shot('09-lobby-squadra', false);
  for (const p of [a, b]) await p.click('[data-action="cready"]');
  await sleep(4000);
  const game = rooms.rooms.get(code).sim.game;
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  ['h1', 'h2'].forEach((id, i) => Object.assign(game.party.members.get(id).hero, { x: 1400 + i * 90, y: 900, guard: 1e9 }));
  await sleep(1500);
  await a.shot('10-duo-mago');
  await b.shot('11-duo-chierico');
  for (const [id, skillId] of [['h1', 'crystalbarrier'], ['h2', 'lightbanner']]) {
    const member = game.party.members.get(id);
    member.equippedSkills = [skillId, null, null, null, null];
    member.skillCd[skillId] = 0;
    member.hero.mana = 1e6;
    game.command(id, 'CAST_SKILL', { skillId });
  }
  await sleep(250);
  await a.shot('12-duo-parata-skill', false);
}

try {
  await connect();
  const [sheet, a, b] = [await openPage(), await openPage(), await openPage()];
  // Il foglio non tocca il server di gioco: gira insieme alle prove nel gioco
  await Promise.all([sheets(sheet), wardrobe(a).then(() => duo(a, b))]);
  console.log('errori:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(error.stack || String(error));
  console.error(error);
} finally {
  chrome.kill();
  http.close();
  process.exit(errors.length ? 1 : 0);
}
