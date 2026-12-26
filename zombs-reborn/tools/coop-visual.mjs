// Verifica a vista a 1280×720 con Chrome headless (CDP sul WebSocket nativo di Node) e server in questo
// processo, così si può mettere in scena un compagno a terra. Uso: npm run build && node tools/coop-visual.mjs <cartella>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSave } from '../tests/helpers-coop.js';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { knockDown } = await import('../src/coop/Revive.js');
const { CAMP_KEY } = await import('../src/game/AccountStore.js');

const OUT = process.argv[2] || join(tmpdir(), 'coop-visual');
const PORT = 8798;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const rooms = new Rooms({ log: console.warn });
const http = createHttp({ dist: fileURLToPath(new URL('../dist', import.meta.url)), health: () => ({ ok: true }) });
const closeSockets = attachSockets(http, rooms);
let last = performance.now();
const loop = setInterval(() => {
  for (let i = 0; i < 10 && performance.now() - last >= 1000 / 60; i++) { rooms.tick(); last += 1000 / 60; }
}, 8);
await new Promise((done) => http.listen(PORT, done));

const profile = mkdtempSync(join(tmpdir(), 'coop-chrome-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  'about:blank',
], { stdio: 'ignore' });

let socket;
let nextId = 0;
const waiting = new Map();
const errors = [];

function send(method, params = {}, sessionId) {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params, sessionId }));
  return new Promise((ok, fail) => waiting.set(id, { ok, fail }));
}

async function connect() {
  const portFile = join(profile, 'DevToolsActivePort');
  while (!existsSync(portFile)) await sleep(100);
  await sleep(200);
  const { readFileSync } = await import('node:fs');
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

async function openPage(classId, level) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true, width: 1280, height: 720 });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const run = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  const go = async (path) => { await call('Page.navigate', { url: `http://localhost:${PORT}${path}` }); await sleep(1500); };
  const { save, camp } = makeSave(classId, level);
  // Il Guerriero parte con un'arma Leggendaria nello zaino: implicita e Potere sulla card
  if (classId === 'warrior') {
    save.inventory.push({
      uid: 900, slot: 'weapon', rarity: 'legendary', level: 30, name: 'Lama del Tramonto', stats: { attack: 40 }, affixes: [], locked: false,
      classId: 'warrior', implicit: { key: 'staggerPct', value: 0.15 }, power: 'emberTrail',
    });
    save.nextUid = 901;
  }
  await go('/');
  await run(`localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
    localStorage.setItem(${JSON.stringify(CAMP_KEY)}, ${JSON.stringify(JSON.stringify(camp))});`);
  await go('/');
  // Clic vero sul canvas, non un `click()` sull'elemento
  const mouse = async (x, y) => {
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
      await call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    }
  };
  return {
    run,
    go,
    mouse,
    clip: async (name, x, y, width, height) => {
      const { data } = await call('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale: 3 } });
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
    },
    click: async (selector) => {
      const ok = await run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b); })()`);
      if (!ok) throw new Error(`Manca ${selector}`);
      await sleep(400);
    },
    key: (key) => run(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(key)} }))`),
    shot: async (name) => {
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
    },
  };
}

// Coppie di riquadri HUD visibili che si toccano
const OVERLAPS = `(() => {
  const ids = ['hero-panel', 'quest-tracker', 'side-column', 'coop-pill', 'coop-allies', 'loot-feed', 'boss-bar', 'coop-revive', 'dungeon-hud', 'action-bar', 'menu-bar', 'dummy-panel'];
  const boxes = ids.map((id) => [id, document.getElementById(id)]).filter(([, el]) => el && !el.closest('.hidden') && el.offsetParent !== null || el && getComputedStyle(el).position === 'fixed' && !el.classList.contains('hidden'))
    .map(([id, el]) => [id, el.getBoundingClientRect()]).filter(([, r]) => r.width > 1 && r.height > 1);
  const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, p] = boxes[i], [b, q] = boxes[j];
    if (a === 'side-column' && b === 'dummy-panel') continue;
    if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(a + '×' + b);
  }
  return { out, boxes: Object.fromEntries(boxes.map(([id, r]) => [id, [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')])) };
})()`;

try {
  await connect();
  const a = await openPage('warrior', 34);
  await a.shot('01-prehome');
  await a.click('[data-action="coopopen"]');
  await sleep(800);
  await a.shot('02-lobby-menu');
  await a.click('[data-action="ccreate"]');
  await sleep(800);
  const [code] = [...rooms.rooms.keys()];

  const b = await openPage('cleric', 30);
  await b.go(`/?room=${code}`);
  await sleep(800);
  await b.shot('03-anteprima');
  await b.click('[data-action="cjoin"]');
  const c = await openPage('mage', 27);
  await c.go(`/?room=${code}`);
  await sleep(800);
  await c.click('[data-action="cjoin"]');
  await a.click('[data-action="cactivity"][data-arg="dungeon"]');
  await a.shot('04-stanza-trio');
  for (const p of [a, b, c]) await p.click('[data-action="cready"]');
  await sleep(4500);

  const room = rooms.rooms.get(code);
  const { game } = room.sim;
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  await sleep(1500);
  knockDown(game, game.party.members.get('h2'));
  await a.run("window.dispatchEvent(new PointerEvent('pointermove', { clientX: 820, clientY: 250 }))");
  await a.key('g');
  await sleep(700);
  await a.shot('05-dungeon-trio');
  console.log('dungeon', JSON.stringify(await a.run(OVERLAPS)));

  // Vittoria: i premi arrivano al profilo, si salvano e compare il Riepilogo
  game.dungeon.boss = true;
  game.mobs.length = 0;
  await sleep(1500);
  await a.shot('06-riepilogo');
  const saved = await a.run("JSON.parse(localStorage.getItem('idle_rpg_save_v1'))");
  console.log('salvataggio dopo la vittoria: cripta', saved.dungeon.cleared.crypt, 'oro', saved.gold, 'zaino', saved.inventory.length);
  await a.click('[data-action="sumclose"]');
  // Campagna: un compagno lontano per la freccia e Manichino in vista
  const { getZone } = await import('../src/game/ZoneSystem.js');
  const dummy = getZone(game).dummy || getZone(game).village;
  const [h1, h2, h3] = ['h1', 'h2', 'h3'].map((id) => game.party.members.get(id).hero);
  Object.assign(h1, { x: dummy.x + 40, y: dummy.y + 40 });
  Object.assign(h3, { x: dummy.x + 90, y: dummy.y + 60 });
  Object.assign(h2, { x: dummy.x + 1100, y: dummy.y - 500 });
  await sleep(1500);
  await a.shot('07-campagna');
  console.log('campagna', JSON.stringify(await a.run(OVERLAPS)));
  // Pillola nel caso peggiore: fuori dal villaggio scatta il Mentore, con un ping a tre cifre
  const spawn = getZone(game).spawns[0];
  Object.assign(h1, { x: spawn.x, y: spawn.y });
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  await sleep(1500);
  for (const [name, page] of [['08-pillola-leader', a], ['09-pillola-ospite', b]]) {
    await page.run("document.querySelector('[data-action=\"sumclose\"]')?.click()");
    await sleep(500);
    await page.run("document.querySelector('#coop-pill .pill-ping').textContent = '● 999ms'");
    const row = await page.run(`(() => {
      const pill = document.getElementById('coop-pill');
      const mids = [...pill.children].map((c) => { const r = c.getBoundingClientRect(); return (r.top + r.bottom) / 2; });
      return { testo: pill.innerText.replace(/\\s+/g, ' '), unaRiga: Math.max(...mids) - Math.min(...mids) < 3, sfora: pill.scrollWidth > pill.clientWidth };
    })()`);
    console.log(name, JSON.stringify(row));
    await page.clip(name, 1030, 288, 244, 44);
  }
  // Ricaricando la pagina si rientra da soli; "Esci" riporta alla Pre-Home
  await a.go('/');
  await sleep(2000);
  console.log('dopo il ricaricamento: in partita', await a.run("document.body.classList.contains('coop')"), 'giocatori', rooms.rooms.get(code).members.size);
  await a.click('[data-action="cexit"]');
  await sleep(800);
  console.log('dopo Esci: Pre-Home', await a.run("!document.getElementById('lobby-overlay').classList.contains('hidden')"), 'giocatori', rooms.rooms.get(code).members.size);
  // Duo al Campo Base: pulsante C, stazioni col clic, Manichino
  await a.click('[data-action="coopopen"]');
  await sleep(800);
  await a.click('[data-action="ccreate"]');
  await sleep(800);
  const duoCode = [...rooms.rooms.keys()].at(-1);
  // Il secondo è ancora nella stanza di prima: esce
  await b.click('[data-action="cexit"]');
  await b.go(`/?room=${duoCode}`);
  await sleep(2000);
  await b.click('[data-action="cjoin"]');
  await sleep(800);
  await a.click('#coop-lobby [data-action="role"]');
  await a.shot('10-stanza-scheda');
  await a.key('c');
  for (const p of [a, b]) await p.click('[data-action="cready"]');
  await sleep(4500);
  const duo = rooms.rooms.get(duoCode).sim.game;
  const zone = getZone(duo);
  const [d1, d2] = ['h1', 'h2'].map((id) => duo.party.members.get(id));
  const canvasClick = async (spot) => {
    await sleep(900);
    await a.mouse(640 + spot.x - d1.hero.x, 360 + spot.y - d1.hero.y);
    await sleep(900);
  };
  const shown = (id) => a.run(`!document.getElementById('${id}').classList.contains('hidden')`);
  Object.assign(d2.hero, { x: zone.village.x + 30, y: zone.village.y + 30 });
  Object.assign(d1.hero, { x: zone.camp.forge.x + 40, y: zone.camp.forge.y + 30 });
  console.log('pulsante C visibile', await a.run("getComputedStyle(document.querySelector('#menu-bar [data-action=\"role\"]')).display !== 'none'"));
  await canvasClick(zone.camp.forge);
  console.log('Forgia aperta col clic', await shown('camp-panel'));
  await a.shot('11-forgia');
  await a.key('Escape');
  Object.assign(d1.hero, { x: zone.stash.x + 40, y: zone.stash.y + 30 });
  await canvasClick(zone.stash);
  console.log('Baule aperto col clic', await shown('stash-panel'));
  await a.shot('12-baule');
  await a.key('Escape');
  // Da lontano: il server cammina e la finestra si apre all'arrivo
  Object.assign(d1.hero, { x: zone.camp.altar.x + 160, y: zone.camp.altar.y });
  await canvasClick(zone.camp.altar);
  await sleep(2000);
  console.log('Altare aperto all’arrivo', await shown('camp-panel'));
  await a.key('Escape');
  await a.key('c');
  await sleep(500);
  console.log('scheda C aperta', await shown('role-panel'));
  const cp = d1.hero.stats.cp;
  await a.click('#role-panel [data-action="tab"][data-arg="gear"]');
  await a.click('#role-panel [data-action="unequip"], #role-panel .paperdoll [data-action="select"]');
  await a.shot('13-scheda');
  await a.run("document.querySelector('#item-modal [data-action=\"unequip\"]')?.click()");
  await sleep(1200);
  console.log('CP sul server dopo aver tolto un pezzo', cp, '->', d1.hero.stats.cp);
  await a.key('Escape');
  await a.key('Escape');
  // Talento, NPC col clic, tasto E su Bacheca e Falò
  await a.key('c');
  await a.click('#role-panel [data-action="tab"][data-arg="talents"]');
  await a.click('#role-panel [data-action="learn"]');
  if (await a.run("Boolean(document.querySelector('#role-panel .talent-side [data-action=\"learn\"]'))")) await a.click('#role-panel .talent-side [data-action="learn"]');
  await sleep(1200);
  console.log('talenti sul server', JSON.stringify(d1.talents.ranks));
  await a.shot('15-talenti');
  await a.key('Escape');
  const aldo = zone.npcs.find((n) => n.questGiver);
  Object.assign(d1.hero, { x: aldo.x + 30, y: aldo.y + 30 });
  await canvasClick(aldo);
  console.log('Anziano Aldo apre il Diario', await shown('quest-panel'));
  await a.key('Escape');
  Object.assign(d1.hero, { x: zone.camp.board.x + 40, y: zone.camp.board.y });
  await sleep(900);
  await a.key('e');
  await sleep(500);
  console.log('E sulla Bacheca', await shown('camp-panel'));
  await a.key('Escape');
  d1.warmth = 0;
  Object.assign(d1.hero, { x: zone.camp.fire.x + 20, y: zone.camp.fire.y });
  await sleep(2500);
  console.log('Calore sul server', Math.round(d1.warmth), 'XP', d1.hero.stats.xpPct);
  Object.assign(d1.hero, { x: zone.camp.dummy.x + 60, y: zone.camp.dummy.y + 30 });
  await canvasClick(zone.camp.dummy);
  await sleep(4000);
  await a.shot('14-manichino');
  console.log('manichino', JSON.stringify(await a.run(`(() => {
    const el = document.getElementById('dummy-panel');
    const box = el.getBoundingClientRect();
    return {
      dps: el.querySelector('.dm-dps')?.textContent, stato: el.querySelector('.dm-state')?.textContent,
      scroll: el.scrollHeight > el.clientHeight + 1, fondo: Math.round(box.bottom),
      pulsanti: [...el.querySelectorAll('.dm-actions button')].map((b) => { const r = b.getBoundingClientRect(); return [b.textContent, r.bottom <= box.bottom && r.right <= box.right && b.scrollWidth <= b.clientWidth]; }),
    };
  })()`)));
  console.log('sovrapposizioni', JSON.stringify(await a.run(OVERLAPS)));
  // Tappa 6A: card arma, Baule a due schede, TP sull'alleato, Effetti Alleati, ritorno in lobby
  await a.key('c');
  await sleep(400);
  await a.click('#role-panel [data-action="tab"][data-arg="gear"]');
  await a.click('#role-panel [data-action="select"][data-arg="900"]');
  await a.shot('16-card-arma');
  console.log('card arma', JSON.stringify(await a.run("document.querySelector('.class-box')?.innerText")));
  await a.key('Escape');
  await a.key('Escape');
  Object.assign(d1.hero, { x: zone.stash.x + 40, y: zone.stash.y + 30 });
  await canvasClick(zone.stash);
  await a.click('#stash-panel [data-action="sttab"][data-arg="team"]');
  await a.click('#stash-panel [data-action="stsel"]');
  await a.run("document.querySelector('#stash-panel [data-action=\"tput\"]')?.click()");
  await sleep(1200);
  await a.shot('17-baule-squadra');
  console.log('Baule di Squadra sul server', rooms.rooms.get(duoCode).stash.items.length);
  await a.key('Escape');
  Object.assign(d2.hero, { x: zone.village.x + 900, y: zone.village.y + 300 });
  Object.assign(d1.hero, { x: zone.village.x, y: zone.village.y });
  await sleep(1200);
  await a.shot('18-tp');
  console.log('tp', JSON.stringify(await a.run("(() => { const t = document.querySelector('.ally-tp'); const r = t.getBoundingClientRect(); return { testo: t.textContent, attivo: !t.disabled, box: [r.left, r.top, r.right, r.bottom].map(Math.round) }; })()")));
  await a.click('.ally-tp');
  await sleep(600);
  console.log('dopo il TP: distanza', Math.round(Math.hypot(d1.hero.x - d2.hero.x, d1.hero.y - d2.hero.y)));
  await a.shot('19-dopo-tp');
  console.log('sovrapposizioni', JSON.stringify(await a.run(OVERLAPS)));
  await a.click('#btn-settings');
  await sleep(300);
  await a.shot('20-impostazioni');
  await a.run("document.querySelector('[data-action=\"setclose\"]')?.click()");
  await a.click('#coop-allies [data-action="clobby"]');
  await sleep(1500);
  await a.shot('21-tornati-in-lobby');
  console.log('dopo Torna in Lobby: stato', rooms.rooms.get(duoCode).view().state, 'Baule', rooms.rooms.get(duoCode).stash.items.length);
  console.log('errori pagina:', errors.length ? errors.slice(0, 5) : 'nessuno');
  console.log('schermate in', OUT);
} finally {
  chrome.kill();
  clearInterval(loop);
  closeSockets();
  http.close();
}
process.exit(0);
