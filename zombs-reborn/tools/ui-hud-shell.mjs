// Scene della Shell per ui-hud-visual.mjs: Titolo, Creazione e Lobby co-op, col server vero in questo processo
import { makeSave } from '../tests/helpers-coop.js';
import { sound, seedRandom } from '../tests/helpers3b.js';
import { sleep } from './skill-stage.mjs';
import { COMBOS, dress } from './hero-combos.js';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { NET } = await import('../src/data/config.js');
const { ClientSession } = await import('../src/net/ClientSession.js');
const { WsTransport } = await import('../src/net/WsTransport.js');
const { createView } = await import('../src/net/CoopView.js');
const { importHero } = await import('../src/coop/HeroImport.js');

const EPOCH = 1_800_000_000_000;
const HEROES = {
  1: { classId: 'warrior', name: 'Aldric', level: 60, combo: 4 },
  2: { classId: 'mage', name: 'Selene', level: 45, combo: 3 },
  3: { classId: 'archer', name: 'Fenn della Lunga Via', level: 28, combo: 2 },
  4: { classId: 'cleric', name: 'Mirta', level: 60, combo: 5 },
};

function saveOf({ classId, name, level, combo }, n = 0) {
  const real = Date.now;
  Date.now = () => EPOCH;
  seedRandom(7);
  try {
    return makeSave(classId, level, { name, gear: COMBOS[combo].rarity, tweak: (g) => {
      const { equipped, enhance } = dress(COMBOS[combo], n);
      for (const [slot, look] of Object.entries(equipped)) g.equipped[slot] = { ...g.equipped[slot], ...look };
      Object.assign(g.enhance, enhance);
      g.dungeonClears = { crypt: 1, den: 1, forge: 1 };
    } });
  } finally { Date.now = real; }
}

export const click = async (page, selector) => {
  for (let i = 0; i < 80; i++) {
    await page.step(2);
    if (await page.run(`const b = document.querySelector(${JSON.stringify(selector)}); if (!b || b.disabled) return false; b.click(); return true;`)) return page.step(2);
    await sleep(50);
  }
  throw new Error(`manca ${selector}`);
};

// Pre-Home con gli slot voluti: { 1: eroe | 'rotto' }, più l'ultimo eroe eliminato
async function roster(page, slots, { trash = null, query = '', live = false } = {}) {
  await page.load('warrior', { query, live });
  const keys = { idle_rpg_slots: JSON.stringify({ active: Number(Object.keys(slots)[0] || 1), heroes: Object.fromEntries(Object.keys(slots).map((s, i) => [s, { cp: [48210, 21744, 9120, 51930][i] }])) }) };
  for (const [slot, hero] of Object.entries(slots)) keys[`idle_rpg_save_v1${slot === '1' ? '' : `_s${slot}`}`] = hero === 'rotto' ? '{rotto' : JSON.stringify(saveOf(hero, Number(slot) - 1).save);
  if (trash) keys.idle_rpg_trash_v1 = JSON.stringify({ slot: 3, hero: saveOf(trash).save });
  await page.run(`const keep = localStorage.getItem('idle_rpg_camp_v1'); localStorage.clear(); localStorage.setItem('idle_rpg_camp_v1', keep);
    for (const [k, v] of Object.entries(${JSON.stringify(keys)})) localStorage.setItem(k, v); window.__old = true; location.reload();`).catch(() => {});
  await page.until('!window.__old && (window.__step || window.__frames?.length) && document.querySelector(\'#lobby [data-action]\')');
  await page.run('await document.fonts.ready;');
  await page.step(4);
}

// Un solo server per tutte le stanze, a tempo vero
let server = null;
async function openServer() {
  const http = createHttp({ dist: 'dist', health: () => ({ ok: true }) });
  const rooms = new Rooms({ log: console.warn });
  const closeSockets = attachSockets(http, rooms);
  await new Promise((done) => http.listen(0, done));
  const timer = setInterval(() => rooms.tick(), 1000 / NET.tickRate);
  const url = `ws://localhost:${http.address().port}`;
  return { rooms, url, query: `ws=${encodeURIComponent(url)}`, close: () => { clearInterval(timer); closeSockets?.(); http.close(); http.closeAllConnections?.(); } };
}
export async function useServer() { server ||= openServer(); return server; }
export async function closeServer() { (await server)?.close(); server = null; }

// Compagni senza pagina: sessioni vere da Node
export async function companion(url, spec, intent, n = 1) {
  const payload = saveOf(spec, n);
  const session = new ClientSession({ open: () => new WsTransport(url), hello: () => payload, createView: () => createView(importHero(payload, sound), { sound }) });
  session.connect(intent);
  for (let i = 0; i < 100 && session.status !== 'joined'; i++) await sleep(50);
  if (session.status !== 'joined') throw new Error(`compagno fuori dalla stanza: ${session.error?.message}`);
  return session;
}

const wait = async (page, expression) => {
  for (let i = 0; i < 100; i++) { await page.step(2); if (await page.run(`return Boolean(${expression});`)) return; await sleep(50); }
  throw new Error(`mai visto: ${expression}`);
};

async function hostRoom(page, live) {
  const s = await useServer();
  await roster(page, HEROES, { query: `?${s.query}`, live });
  await click(page, '[data-action="coopopen"]');
  await wait(page, "document.querySelector('.coop-status.ready')");
  return s;
}
export async function createRoom(page, { friends = 0, ready = false, activity = 'dungeon', live = false } = {}) {
  const s = await hostRoom(page, live);
  await click(page, '[data-action="ccreate"]');
  await wait(page, "document.querySelector('[data-action=\"cready\"]')");
  const code = (await page.run("return document.querySelector('.coop-code').textContent;")).replace(/[^A-Z0-9]/g, '');
  const mates = [];
  for (const slot of [4, 2].slice(0, friends)) mates.push(await companion(s.url, HEROES[slot], { action: 'join', code }, slot - 1));
  await wait(page, `document.querySelectorAll('.coop-player:not(.free)').length === ${friends + 1}`);
  if (friends) { await click(page, `[data-action="cactivity"][data-arg="${activity}"]`); await sleep(200); }
  if (ready) for (const m of mates) m.send({ t: 'READY', ready: true });
  await sleep(200);
  return { ...s, code, mates, room: s.rooms.rooms.get(code) };
}

const createScene = (classId) => async (page) => {
  await roster(page, { 1: HEROES[1] });
  await click(page, '[data-action="lnew"]');
  await click(page, `[data-action="lclass"][data-arg="${classId}"]`);
};

export const SHELL = {
  'titolo-pieno': (page) => roster(page, HEROES),
  'titolo-pieno-chierico': async (page) => { await roster(page, HEROES); await click(page, '[data-action="lsel"][data-arg="4"]'); },
  'titolo-parziale': (page) => roster(page, { 1: HEROES[3], 2: HEROES[2] }),
  'titolo-vuoto': (page) => roster(page, {}),
  'titolo-elimina': async (page) => { await roster(page, HEROES); await click(page, '[data-action="ldel"]'); },
  'titolo-guasto': (page) => roster(page, { 1: HEROES[2], 2: 'rotto' }, { trash: HEROES[3] }),
  ...Object.fromEntries(['warrior', 'mage', 'archer', 'cleric'].map((id) => [`crea-${id}`, createScene(id)])),
  'coop-menu': async (page) => { await hostRoom(page); },
  'coop-anteprima': async (page) => {
    const s = await useServer();
    const host = await companion(s.url, HEROES[4], { action: 'create' }, 3);
    await roster(page, HEROES, { query: `?room=${host.room.code}&${s.query}` });
    await wait(page, "document.querySelector('[data-action=\"cjoin\"]')");
  },
  'coop-host': async (page) => { await createRoom(page); },
  // Appunti finti: senza permesso il gioco aprirebbe la finestra di riserva
  'coop-copiato': async (page) => {
    await createRoom(page);
    await page.run("Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }); const t = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 2200 ? 0 : t(f, ms, ...a));");
    await click(page, '[data-action="ccopy"]');
  },
  'coop-trio-attesa': async (page) => { const { mates } = await createRoom(page, { friends: 2 }); mates[0].send({ t: 'READY', ready: true }); await sleep(250); },
  // Tutti e tre pronti farebbero partire il conto: qui il server resta fermo un attimo prima
  'coop-trio-pronto': async (page) => {
    const { room } = await createRoom(page, { friends: 2, ready: true });
    for (const m of room.members.values()) m.ready = true;
    room.publish();
    await sleep(250);
  },
  'coop-conto': async (page) => {
    const { room } = await createRoom(page, { friends: 2, ready: true });
    await click(page, '[data-action="cready"]');
    for (let i = 0; i < 40 && !(room.countdown > 0 && room.countdown <= 2); i++) await sleep(50);
    const hold = setInterval(() => { room.countdown = 1.95; }, 20);
    setTimeout(() => clearInterval(hold), 20000);
    await wait(page, "document.querySelector('.coop-countdown')");
  },
  'pausa': async (page) => { await page.play('warrior'); await page.run("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));"); },
  'impostazioni': async (page) => { await roster(page, HEROES); await click(page, '[data-action="settings"]'); },
  'bentornato': async (page) => { await page.play('warrior'); await page.run('window.__game.offlineSummary = { seconds: 9000, gold: 12400, xp: 8800 }; window.__game.emitHud();'); },
};
