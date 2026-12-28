// Due giocatori col server vero, a passi: un tick del server, poi un fotogramma per ogni pagina.
// Il Mago lancia la Meteora: si scatta la sua vista e quella del Guerriero suo compagno
import { errors, sleep } from './skill-stage.mjs';

const { Rooms } = await import('../server/Rooms.js');
const { createHttp } = await import('../server/http.js');
const { attachSockets } = await import('../server/socket.js');
const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { ENEMY_TYPES } = await import('../src/data/config.js');

const SPOT = { x: 1760, y: 640 };

// Pagine vere nella stessa stanza, una per classe (2 o 3), già in partita. `tick(n)` fa avanzare server e fotogrammi insieme
export async function openDuo(stage, save, classes, play, { port = 8797, options = {} } = {}) {
  const http = createHttp({ dist: 'dist', health: () => ({ ok: true }) });
  const rooms = new Rooms({ log: console.warn });
  attachSockets(http, rooms);
  await new Promise((done) => http.listen(port, done));
  const pages = await Promise.all(classes.map(() => stage.page()));
  const ws = `ws=${encodeURIComponent(`ws://localhost:${port}`)}`;
  const tick = async (n) => {
    for (let i = 0; i < n; i++) {
      rooms.tick();
      // Il pacchetto attraversa un socket vero prima del fotogramma
      await sleep(2);
      await Promise.all(pages.map((p) => p.step(1)));
    }
  };
  const click = async (page, action) => {
    const selector = `document.querySelector('[data-action="${action}"]:not([disabled])')`;
    for (let i = 0; i < 100; i++) {
      await tick(2);
      if (await page.run(`const b = ${selector}; b?.click(); return Boolean(b);`)) return tick(4);
      await sleep(60);
    }
    throw new Error(`Manca il pulsante ${action}`);
  };
  try {
    const [host, ...guests] = pages;
    await host.load(classes[0], { ...options, query: `?${ws}` });
    await click(host, 'coopopen');
    await click(host, 'ccreate');
    for (let i = 0; i < 60 && !rooms.rooms.size; i++) { await tick(1); await sleep(50); }
    const code = [...rooms.rooms.keys()].at(-1);
    for (const [i, guest] of guests.entries()) {
      await guest.load(classes[i + 1], { ...options, query: `?room=${code}&${ws}` });
      await click(guest, 'cjoin');
    }
    for (const p of pages) await click(p, 'cready');
    const room = rooms.rooms.get(code);
    for (let i = 0; i < 600 && !room.sim; i++) await tick(1);
    if (!room.sim) throw new Error('la partita in Duo non è partita');
    await tick(30);
    const { game } = room.sim;
    await play({ pages, tick, game, heroes: classes.map((_, i) => `h${i + 1}`).map((id) => game.party.members.get(id)) });
  } catch (error) {
    for (const [i, p] of pages.entries()) save(`duo-errore-${i}`, await p.shot());
    errors.push(String(error));
    console.error(error);
  } finally {
    http.close();
    http.closeAllConnections?.();
  }
}

export function duo(stage, save) {
  return openDuo(stage, save, ['mage', 'warrior'], async ({ pages, tick, game, heroes }) => {
    const place = () => heroes.forEach((m, i) => {
      Object.assign(m.hero, { x: SPOT.x + (i ? 40 : -60), y: SPOT.y + (i ? 120 : 0), swingCooldown: 1e9, mana: 1e6 });
      m.hero.guard = 1e9;
    });
    Object.assign(game, { nodes: [], packs: [], spawns: [] });
    game.nodeGrid.rebuild([]);
    const def = { ...scaleToLevel(Object.values(ENEMY_TYPES)[0], 1), speed: 0, damage: 0 };
    game.mobs = [[180, 60], [250, 0], [130, 0], [200, 130]].map(([dx, dy]) => Object.assign(createMob(def, { alive: 1, spawn: {} }, SPOT.x + dx, SPOT.y + dy), { hp: 1e9, maxHp: 1e9, attackCooldown: 1e9 }));
    game.mobGrid.rebuild(game.mobs);
    place();
    await tick(90);
    await sleep(700);
    place();
    await tick(30);
    Object.assign(heroes[0], { equippedSkills: ['meteor', null, null, null, null] });
    heroes[0].skillCd.meteor = 0;
    game.command('h1', 'CAST_SKILL', { skillId: 'meteor' });
    const shoot = async (name) => {
      const shots = await Promise.all(pages.map((p) => p.shot()));
      save(`duo-${name}-mago`, shots[0]);
      save(`duo-${name}-compagno`, shots[1]);
    };
    // Istanti cercati nella vista del compagno, che è un poco in ritardo sul server
    const area = () => game.areas.find((a) => a.vfx === 'sky');
    for (let i = 0; i < 60 && !area(); i++) await tick(1);
    if (!area()) throw new Error('Meteora non lanciata');
    await tick(30);
    await shoot('1-attesa');
    while (area() && area().time - area().duration > -0.02) await tick(1);
    await tick(3);
    await shoot('2-impatto');
    await tick(50);
    await shoot('3-cratere');
  });
}
