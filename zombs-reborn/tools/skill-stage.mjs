// Palco per gli scatti delle skill: il gioco vero (Vite in sviluppo, Chrome headless via CDP) con l'orologio
// fermo, avanza solo quando lo si chiede. Lo usano skill-visual.mjs ed explore-ai-visual.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { makeSave } from '../tests/helpers-coop.js';
import { seedRandom } from '../tests/helpers3b.js';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const errors = [];

// Istante fisso: da `Date.now` nascono il seme del mondo e le ricompense offline
const EPOCH = 1_800_000_000_000;
const CLOCK = `(() => {
  let clock = 1000, queue = [], seed = 7;
  performance.now = () => clock;
  Date.now = () => ${EPOCH} + clock;
  let handle = 0;
  window.requestAnimationFrame = (cb) => { queue.push(Object.assign((t) => cb(t), { handle: ++handle })); return handle; };
  window.cancelAnimationFrame = (id) => { const at = queue.findIndex((q) => q.handle === id); if (at >= 0) queue.splice(at, 1); };
  window.__step = (n) => { for (let i = 0; i < n; i++) { clock += 1000 / 60; for (const cb of queue.splice(0)) cb(clock); } };
  window.__random = () => { seed = 7; }; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
})()`;

// Orologio vero (`live`), per misurare: durata del lavoro e istante di ogni fotogramma
const PROBE = `(() => {
  // Ogni caricamento aggiunge una copia dello script: una sola sonda, o i fotogrammi si contano doppi
  if (window.__frames) return;
  const real = window.requestAnimationFrame.bind(window);
  window.__frames = [];
  window.requestAnimationFrame = (cb) => real((t) => { const from = performance.now(); cb(t); window.__frames.push([from, performance.now() - from]); });
})()`;

export async function openStage({ flags = [] } = {}) {
  const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), logLevel: 'error', devtools: false, server: { port: 5199, strictPort: false, hmr: false, watch: null } });
  await vite.listen();
  const url = vite.resolvedUrls.local[0];
  const profile = mkdtempSync(join(tmpdir(), 'skill-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', ...flags, 'about:blank'], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  while (!existsSync(portFile)) await sleep(100);
  await sleep(200);
  const [port, path] = readFileSync(portFile, 'utf8').split('\n');
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  const waiting = new Map();
  let nextId = 0;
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
  const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
    const id = ++nextId;
    waiting.set(id, { ok, fail });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
  return { url, page: () => openPage(send, url), close: async () => { chrome.kill(); await vite.close(); } };
}

async function openPage(send, url) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true, width: 1280, height: 720 });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Runtime.enable');
  await call('Page.enable');
  const size = (width, height) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await size(1280, 720);
  const run = async (expression) => {
    const r = await call('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (expression) => {
    for (let i = 0; i < 150; i++) {
      // Durante la navigazione la pagina può non rispondere
      if (await run(`return Boolean(${expression});`).catch(() => false)) return;
      await sleep(200);
    }
    throw new Error(`Attesa scaduta: ${expression}`);
  };
  const page = {
    run, until, size,
    // Chiude scheda e contesto: senza, la memoria di Chrome cresce a ogni scena
    close: async () => { await call('Page.navigate', { url: 'about:blank' }).catch(() => {}); await Promise.race([send('Target.disposeBrowserContext', { browserContextId }).catch(() => {}), sleep(1500)]); },
    // Contatori di Chrome in secondi: stile, layout, attività del thread principale
    metrics: async () => { await call('Performance.enable'); return Object.fromEntries((await call('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])); },
    // Mouse vero: `type` = mouseMoved | mousePressed | mouseReleased
    mouse: (type, x, y, held = false) => call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !held ? 'none' : 'left', buttons: type === 'mouseReleased' || !held ? 0 : 1, clickCount: 1 }),
    step: (n) => run(`window.__step?.(${n});`),
    shot: async (clip) => (await call('Page.captureScreenshot', { format: 'png', ...(clip && { clip: { ...clip, scale: 1 } }) })).data,
    // Carica il gioco con un eroe pronto, fermo alla Pre-Home
    async load(classId, { reduced = false, query = '', level = 60, live = false, tweak = (g) => { g.dungeonClears = { crypt: 1, den: 1, forge: 1 }; } } = {}) {
      seedRandom(7);
      const realNow = Date.now;
      Date.now = () => EPOCH;
      const { save, camp } = makeSave(classId, level, { gear: 'legendary', tweak });
      Date.now = realNow;
      await call('Page.navigate', { url: `${url}tools/sprite-gallery.html` });
      await page.until("document.readyState === 'complete' && location.pathname.includes('sprite-gallery')");
      await run(`localStorage.clear();
        localStorage.setItem('idle_rpg_save_v1', ${JSON.stringify(JSON.stringify(save))});
        localStorage.setItem('idle_rpg_camp_v1', ${JSON.stringify(JSON.stringify(camp))});
        localStorage.setItem('idle_rpg_settings_v1', ${JSON.stringify(JSON.stringify({ reducedFx: reduced }))});`);
      await call('Page.addScriptToEvaluateOnNewDocument', { source: live ? PROBE : CLOCK });
      await call('Page.navigate', { url: url + query });
      await page.until('(window.__step || window.__frames?.length) && document.querySelector(\'[data-action="lplay"]\')');
    },
    // Partita vera, in Solo; `hud: false` per le tavole
    async play(classId, { hud = true, ...options } = {}) {
      await page.load(classId, options);
      await run(`const { Game } = await import('/src/game/Game.js');
        const update = Game.prototype.update;
        Game.prototype.update = function (dt) { window.__game = this; window.__each?.(this); return update.call(this, dt); };
        window.__random?.();
        const go = (n) => (window.__step ? window.__step(n) : new Promise((r) => setTimeout(r, 300)));
        await go(2);
        document.querySelector('[data-action="lplay"]').click();
        await go(2);
        // A orologio vero e col limite dello schermo la partita può partire più tardi
        for (let i = 0; i < 30 && !window.__step && !window.__game; i++) await go(1);
        if (!window.__game) throw new Error('partita non agganciata');
        ${hud ? '' : "document.getElementById('hud').style.display = 'none';"}`);
    },
    // Fogli di scatti in una griglia: `cells` = [etichetta, png in base64]
    async contact(title, cells, { cols = 3, width = 500, ratio = 1 } = {}) {
      const html = cells.map(([label, data]) => `<figure><img src="data:image/png;base64,${data}"><figcaption>${label}</figcaption></figure>`).join('');
      const w = cols * (width + 12);
      await size(w, Math.ceil(60 + Math.ceil(cells.length / cols) * (width * ratio + 40)));
      await call('Page.navigate', { url: 'about:blank' });
      await sleep(200);
      const { frameTree } = await call('Page.getFrameTree');
      await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: `<style>body{margin:0;background:#14141c;color:#e8dcc0;font:600 15px sans-serif}h1{font-size:20px;margin:16px}
        main{display:grid;grid-template-columns:repeat(${cols},${width + 12}px)}figure{margin:0;padding:0 6px 8px}img{width:${width}px;display:block}figcaption{padding:5px 2px}</style><h1>${title}</h1><main>${html}</main>` });
      await sleep(400);
      const data = await page.shot();
      await size(1280, 720);
      return data;
    },
  };
  return page;
}

// Bersagli fermi e immortali accanto all'eroe, che non muore e non attacca da solo
export const ARENA = `const g = window.__game;
  const setup = (x, y, spots) => {
    Object.assign(g.hero, { x, y, swingCooldown: 1e9, angle: 0, dash: null, parry: null, charge: null, spin: null });
    g.hero.stats.maxHp = g.hero.hp = 1e9; g.hero.mana = 1e6;
    const proto = window.__proto ||= g.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
    g.mobs = spots.map(([dx, dy], i) => ({ ...proto, id: 'v' + i, x: x + dx, y: y + dy, homeX: x + dx, homeY: y + dy, hp: 1e9, maxHp: 1e9, dead: false, states: {}, stun: 0, attackCooldown: 1e9, def: { ...proto.def, speed: 0, damage: 0 } }));
    g.mobGrid.rebuild(g.mobs);
    g.hero.attackTarget = g.mobs[0];
    g.camera.x = x; g.camera.y = y;
  };
  const clean = () => {
    for (const k of ['rings', 'slashes', 'areas', 'projectiles', 'impacts', 'floatingTexts', 'particles', 'lightnings']) if (g[k]) g[k].length = 0;
    g.buffs = Array.isArray(g.buffs) ? [] : {};
    g.shake = 0;
  };
  const cast = async (id) => {
    const { castSkill } = await import('/src/game/SkillSystem.js');
    window.__random();
    g.equippedSkills = [id, null, null, null, null];
    g.skillCd = { ...g.skillCd, [id]: 0 };
    g.hero.swingCooldown = 1e9; g.hero.mana = 1e6;
    if (!castSkill(g, id, { manual: true })) throw new Error('lancio rifiutato: ' + id);
  };`;
