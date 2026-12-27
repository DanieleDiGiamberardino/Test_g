// Scene degli Eventi di Zona per `world-visual.mjs`: Solo nel gioco vero, Duo col server vero
import { makeSave } from '../tests/helpers-coop.js';

const { RNG } = await import('../src/core/RNG.js');
const { LANDSCAPES } = await import('../src/data/landscape.js');
const { EVENT_RULES } = await import('../src/data/zoneEvents.js');
const { eventSpots, offerZoneEvent } = await import('../src/game/ZoneEventSystem.js');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Nella pagina: `__warp(s)` fa scorrere in fretta i fotogrammi, così l'attesa dell'evento non dura 90 s
export const WARP = `(() => {
  const real = window.requestAnimationFrame.bind(window);
  let ahead = 0;
  let left = 0;
  let done = null;
  window.requestAnimationFrame = (cb) => {
    if (left <= 0) { done?.(); done = null; return real((t) => cb(t + ahead)); }
    left -= 50;
    ahead += 50;
    return setTimeout(() => cb(performance.now() + ahead), 0);
  };
  window.__warp = (seconds) => new Promise((ok) => { left = seconds * 1000; done = ok; });
})()`;

// Seme del mondo per cui la prima proposta cade proprio su quel luogo
function seedFor(zone, spot) {
  for (let seed = 1; ; seed++) if (new RNG(seed).fork(`event_${zone}_1`).pick(eventSpots(zone)).id === spot.id) return seed;
}

const spotIn = (zone, event) => LANDSCAPES[zone].landmarks.find((l) => l.event === event);

function saveAt(zone, spot, { classId = 'warrior', bounties = null, dx = 60, dy = 50 } = {}) {
  return makeSave(classId, 30, { gear: 'epic', tweak: (g) => {
    g.currentZone = zone;
    g.discoveredPortals = ['lightshire', zone];
    g.bestiary = { ratkin_king: 1, ash_lord: 1, dune_dragon: 1 };
    g.worldSeed = seedFor(zone, spot);
    if (bounties) g.bounties.active = bounties.map(([id, progress]) => ({ id, progress }));
    Object.assign(g.hero, { x: spot.x + dx, y: spot.y + dy });
  } });
}

const tracker = (page) => page.run("document.getElementById('quest-tracker').innerText.replace(/\\s+/g, ' ')");

function soloEvent(tag, zone, event, { fight = 6, settings = null, bounties = null, end = false } = {}) {
  const spot = spotIn(zone, event);
  return async (page) => {
    await page.load(saveAt(zone, spot, { bounties }), { settings });
    await page.click('[data-action="lplay"]');
    await page.run(`window.__warp(${EVENT_RULES.every})`);
    await sleep(900);
    await page.shot(`${tag}-a-proposta`);
    console.log(tag, 'proposta |', await tracker(page));
    await page.key('m');
    await sleep(700);
    await page.shot(`${tag}-b-mappa`);
    await page.key('m');
    await page.key('e');
    await sleep(300);
    await page.run(`window.__warp(${fight})`);
    await sleep(500);
    await page.shot(`${tag}-c-in-corso`);
    console.log(tag, 'in corso |', await tracker(page));
    if (!end) return;
    await page.run('window.__warp(20)');
    await sleep(500);
    await page.shot(`${tag}-d-premio`);
    const camp = await page.run("JSON.parse(localStorage.getItem('idle_rpg_camp_v1'))");
    console.log(tag, 'dopo | Sigilli', camp.sigils, 'attese', JSON.stringify(camp.events), '|', await tracker(page));
  };
}

async function bountyScene(page) {
  const spot = spotIn('lightshire', 'pietra');
  await page.load(saveAt('lightshire', spot, { bounties: [['b_cult', 4], ['b_purify', 0], ['b_events', 1]] }));
  await page.click('[data-action="lplay"]');
  await sleep(1200);
  await page.shot('e5-taglie-a-tracker');
  console.log('taglie |', await tracker(page));
  await page.click('[data-action="qtoggle"]');
  await page.shot('e5-taglie-b-espanso');
  await page.click('[data-action="bounties"], [data-action="quest"]');
  await page.run("document.querySelector('[data-action=\"qtab\"][data-arg=\"bounties\"]')?.click()");
  await sleep(500);
  await page.shot('e5-taglie-c-diario');
  // Nella regione giusta il segnalino della Taglia compare sulla mappa
  await page.load(saveAt('valscura', spotIn('valscura', 'rituale'), { bounties: [['b_priests', 1], ['b_cult', 4], ['b_events', 0]] }));
  await page.click('[data-action="lplay"]');
  await sleep(700);
  await page.key('m');
  await sleep(900);
  await page.shot('e5-taglie-d-mappa');
}

export const soloEvents = () => [
  soloEvent('e1-pietra', 'lightshire', 'pietra', { end: true, bounties: [['b_purify', 0], ['b_events', 0], ['b_slayer', 5]] }),
  soloEvent('e2-rituale', 'valscura', 'rituale', { fight: 1.2 }),
  soloEvent('e3-imboscata', 'deserto', 'imboscata', { fight: 1.5 }),
  soloEvent('e4-ridotti', 'tundra', 'pietra', { settings: { reducedFx: true } }),
  bountyScene,
];

// Due giocatori sul server di questo processo; il secondo ha già riscosso il premio della regione
export async function duoEvents({ openPage, rooms }) {
  const spot = spotIn('lightshire', 'pietra');
  const [a, b] = [await openPage(), await openPage()];
  await a.load(saveAt('lightshire', spot));
  await a.click('[data-action="coopopen"]');
  await sleep(600);
  await a.click('[data-action="ccreate"]');
  await sleep(800);
  const code = [...rooms.rooms.keys()].at(-1);
  const guest = saveAt('lightshire', spot, { classId: 'mage' });
  guest.camp = { ...guest.camp, events: { lightshire: Date.now() + 450_000 } };
  await b.load(guest, { path: `/?room=${code}` });
  await b.click('[data-action="cjoin"]');
  for (const p of [a, b]) await p.click('[data-action="cready"]');
  await sleep(4500);
  const { game } = rooms.rooms.get(code).sim;
  const heroes = ['h1', 'h2'].map((id) => game.party.members.get(id).hero);
  const place = () => heroes.forEach((h, i) => Object.assign(h, { x: spot.x - 60 + i * 120, y: spot.y + 50, guard: 1e9 }));
  place();
  offerZoneEvent(game, spot.id);
  await sleep(1200);
  await a.shot('d1-duo-proposta');
  await a.key('e');
  await sleep(11_000);
  await Promise.all([a.shot('d2-duo-in-corso-leader'), b.shot('d2-duo-in-corso-ospite')]);
  for (const [name, p] of [['leader', a], ['ospite', b]]) console.log('duo', name, '|', await tracker(p));
  while (game.zoneEvent) { place(); await sleep(200); }
  await sleep(700);
  await Promise.all([a.shot('d3-duo-premio-leader'), b.shot('d3-duo-in-attesa-ospite')]);
  const toasts = (p) => p.run("[...document.querySelectorAll('.toast')].map((t) => t.innerText.replace(/\\s+/g, ' ')).join(' | ')");
  const sigils = (p) => p.run("JSON.parse(localStorage.getItem('idle_rpg_camp_v1')).sigils");
  for (const [name, p] of [['leader', a], ['ospite', b]]) console.log('duo', name, '| Sigilli', await sigils(p), '| avvisi:', await toasts(p));
}
