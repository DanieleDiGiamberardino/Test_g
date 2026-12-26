// Verifica a vista di "Audit & Polish" (archetipi VFX, Parate, preavvisi al muro, targhette, drag-and-drop)
// a 1280×720 con Chrome headless (CDP). Uso: npm run build && node tools/polish-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { spawnTelegraph } = await import('../src/game/TelegraphSystem.js');
const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { createItem } = await import('./../tests/helpers3b.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');
const { ZONES, ENEMY_TYPES } = await import('../src/data/config.js');

const OUT = process.argv[2] || join(tmpdir(), 'polish-visual');
const PORT = 8799;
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
const profile = mkdtempSync(join(tmpdir(), 'polish-chrome-'));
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
    // Mouse vero, un evento alla volta: serve per il trascinamento
    async pointer(type, x, y) {
      await call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      await sleep(60);
    },
    center: (selector) => run(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
      el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`),
    async drag(from, to, name) {
      const a = await page.center(from);
      const b = await page.center(to);
      if (!a || !b) throw new Error(`Manca ${a ? to : from}`);
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a[0], y: a[1] });
      await page.pointer('mousePressed', ...a);
      for (let i = 1; i <= 8; i++) await page.pointer('mouseMoved', a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8);
      await sleep(250);
      await page.shot(`${name}-a-meta`, false);
      await page.pointer('mouseReleased', ...b);
      await sleep(500);
      await page.shot(`${name}-rilasciato`, false);
    },
    async shot(name, check = true) {
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
      if (check) console.log(name, JSON.stringify(await run(OVERLAPS)));
    },
  };
  return page;
}

// Un eroe del server lancia davvero la skill: comando, simulazione, pacchetto e disegno
const CASTS = {
  warrior: ['unbreakable', 'whirlwind', 'warbanner', 'shieldslam'],
  mage: ['meteor', 'flamewave', 'blizzard', 'iontempest', 'balllightning', 'chain', 'icelance'],
  archer: ['hunternet', 'blasttrap', 'deadshot'],
  cleric: ['heavenjudgement', 'lightbanner', 'radiantlance'],
};
const PARRY = { warrior: 'riposte', mage: 'crystalbarrier', archer: 'shadowstep', cleric: 'avengingshield' };
const SPOT = { x: 1440, y: 900 };

async function duo(a, b, first, second) {
  await a.load(first, 100);
  await a.click('[data-action="coopopen"]');
  await sleep(800);
  await a.click('[data-action="ccreate"]');
  await sleep(900);
  const code = [...rooms.rooms.keys()].at(-1);
  await b.load(second, 100);
  await b.go(`/?room=${code}`);
  await sleep(900);
  await b.click('[data-action="cjoin"]');
  await sleep(500);
  for (const p of [a, b]) await p.click('[data-action="cready"]');
  await sleep(4500);
  return rooms.rooms.get(code).sim.game;
}

async function castAll(game, pages, classes) {
  const ids = ['h1', 'h2'];
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  const reset = () => {
    ids.forEach((id, i) => Object.assign(game.party.members.get(id).hero, { x: SPOT.x + i * 40 - 20, y: SPOT.y + i * 90 - 45, guard: 1e9 }));
    game.areas.length = 0;
    const def = scaleToLevel(Object.values(ENEMY_TYPES)[0], 1);
    game.mobs = [0, 1, 2].map((i) => {
      const m = createMob(def, { alive: 1, spawn: {} }, SPOT.x + 170 + i * 40, SPOT.y + (i - 1) * 60);
      Object.assign(m, { hp: 1e9, maxHp: 1e9, attackCooldown: 1e9 });
      return m;
    });
    game.mobGrid.rebuild(game.mobs);
  };
  const cast = async (i, skillId) => {
    const member = game.party.members.get(ids[i]);
    member.equippedSkills = [skillId, null, null, null, null];
    member.skillCd[skillId] = 0;
    member.hero.mana = 1e6;
    member.hero.dash = null;
    game.command(ids[i], 'CAST_SKILL', { skillId });
    await sleep(40);
  };
  reset();
  await sleep(1500);
  for (const [i, classId] of classes.entries()) {
    for (const skillId of CASTS[classId]) {
      reset();
      await sleep(900);
      await cast(i, skillId);
      await sleep(110);
      await pages[i].shot(`01-${skillId}-inizio`, false);
      await sleep(160);
      await pages[1 - i].shot(`01-${skillId}-compagno`, false);
    }
  }
  reset();
  await sleep(1200);
  for (const [i, classId] of classes.entries()) {
    await cast(i, PARRY[classId]);
    await sleep(60);
    const { hero } = game.party.members.get(ids[i]);
    if (!hero.parry) throw new Error(`Parata non partita: ${classId}`);
    Object.assign(hero.parry, { time: 6, window: 6 });
  }
  await sleep(500);
  await pages[0].shot(`02-parate-${classes.join('-')}`, false);
}

try {
  await connect();
  const a = await openPage();
  const b = await openPage();

  // Trascinamento con mouse vero, in Solo
  await a.solo('mage', 100, { extra: (g) => {
    for (const slot of ['weapon', 'helm']) g.inventory.push(createItem(g, { slot, rarity: 'legendary', level: 60 }));
  } });
  await a.key('c');
  await sleep(600);
  await a.shot('03-scheda-equip');
  await a.drag('.bag [data-drag^="bag:"], [data-drag^="bag:"]', '[data-drop="equip:weapon"]', '04-zaino-equip');
  await a.click('[data-action="tab"][data-arg="skills"]');
  await a.shot('05-scheda-skill');
  await a.drag('[data-drag^="skill:"]', '#skill-frame [data-drop="slot:4"]', '06-skill-barra');
  await a.drag('#skill-frame [data-drag="slot:4"]', '#combo-0', '07-barra-combo');

  // Con SOLO=1 ci si ferma al trascinamento
  for (const classes of process.env.SOLO ? [] : [['warrior', 'mage'], ['archer', 'cleric']]) {
    const game = await duo(a, b, ...classes);
    await castAll(game, [a, b], classes);
    if (classes[0] !== 'archer') continue;
    // Spedizione: preavviso lineare contro il muro e targhette in citadel
    if (!game.startDungeon('citadel')) throw new Error('ingresso citadel');
    await sleep(1800);
    const heroes = ['h1', 'h2'].map((id) => game.party.members.get(id).hero);
    const place = async (at) => {
      heroes.forEach((h, i) => Object.assign(h, { x: at.x + i * 60, y: at.y + 50, guard: 1e9 }));
      await sleep(1300);
    };
    const { spots } = game.dungeon.layout;
    await place(spots.shrine);
    await a.shot('08-santuario');
    await place(spots.chest);
    await a.shot('09-baule');
    await place({ x: 1200, y: 1330 });
    for (const [x, y, angle] of [[1180, 1375, Math.PI], [1300, 1240, -Math.PI / 2]]) {
      const t = spawnTelegraph(game, 'ray', { x, y, angle });
      if (!t) throw new Error('preavviso rifiutato');
      Object.assign(t, { time: 5, windup: 9 });
    }
    await sleep(700);
    await a.shot('10-preavviso-al-muro');
    game.abandon();
    await sleep(500);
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
