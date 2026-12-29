// Eroi e gear dal gioco vero, a orologio fermo: ritagli ingranditi 4 classi × combinazioni, Trio col server vero, tempi.
//   node tools/hero-visual.mjs <cartella> scatta [fogli|classi|catalogo|icone|lightshire|deserto|tundra|cripta|ridotti|trio,…]
//   node tools/hero-visual.mjs <cartella> confronta <prima> <dopo>      tavole affiancate dalle due cartelle
//   node tools/hero-visual.mjs <cartella> tempi                         da solo: tre eroi in corsa, 1280×720 e 1920×1080
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { errors, openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';
import { FIELD } from './explore-ai-lib.mjs';
import { COMBOS, dress } from './hero-combos.js';

const [OUT, MODE = 'scatta', ...ARGS] = process.argv.slice(2);
if (!OUT || !['scatta', 'confronta', 'tempi'].includes(MODE)) throw new Error('uso: hero-visual.mjs <cartella> scatta|confronta|tempi …');
mkdirSync(OUT, { recursive: true });
const write = (name, data) => { writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64')); console.log(`${name}.png`); };

const PLACES = {
  lightshire: { zone: 'lightshire', x: 1420, y: 1420 },
  deserto: { zone: 'deserto', x: 1500, y: 1420 },
  tundra: { zone: 'tundra', x: 1150, y: 760 },
  cripta: { zone: 'lightshire', x: 1440, y: 2230, dungeon: 'crypt' },
};
const CLASSES = ['warrior', 'mage', 'archer', 'cleric'];
// Quattro eroi in fila: il proprio al primo posto e tre compagni finti con l'aspetto già risolto, come dalla rete
const CLIP = { x: 460, y: 265, width: 360, height: 160 };
const lineup = (combo) => `const g = window.__game; const { resolveAppearance } = await import('/src/game/Appearance.js');
  const gear = ${JSON.stringify(CLASSES.map((_, i) => dress(combo, i)))};
  g.look = resolveAppearance({ classId: 'warrior', ...gear[0] });
  g.pings = []; g.allies = new Map(${JSON.stringify(CLASSES.slice(1))}.map((classId, i) => ['a' + i, { id: 'a' + i, classId, name: '', connected: true, down: null,
    look: resolveAppearance({ classId, ...gear[i + 1] }),
    hero: { classId, x: g.hero.x, y: g.hero.y, radius: 20, angle: 0.2, walkPhase: 0, swingTimer: 0, hitFlash: 0, hp: 100, mana: 100, shield: 0, stats: { maxHp: 100, maxMana: 100 } } }]));`;

async function enter(page, { zone, x, y, dungeon }, { reduced = false, live = false } = {}) {
  await page.play('warrior', { level: 60, hud: false, reduced, live, tweak: (g) => Object.assign(g, {
    currentZone: zone, discoveredPortals: [...new Set(['lightshire', zone])], bestiary: { ratkin_king: 1, ash_lord: 1 }, dungeonClears: { crypt: 1 },
  }) });
  await page.run(`const g = window.__game; g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false; g.mobs = g.mobs.filter((m) => m.def.dummy); g.packs = []; g.mobGrid.rebuild(g.mobs);
    ${dungeon ? `const { enterDungeon } = await import('/src/game/DungeonSystem.js'); if (enterDungeon(g, '${dungeon}') === false) throw new Error('ingresso rifiutato'); g.panel = null;` : ''}
    Object.assign(g.hero, { x: ${x}, y: ${y} }); Object.assign(g.camera, { x: ${x}, y: ${y} });`);
}

async function strip(page, place, options) {
  await enter(page, place, options);
  await page.run(`window.__each = (g) => { if (g.dungeon) for (const m of g.mobs) Object.assign(m, { x: 1440, y: 300, attackCooldown: 9 }); else g.mobs = []; g.shots = []; Object.assign(g.hero, { x: ${place.x} - 120, y: ${place.y}, hp: g.hero.stats.maxHp, angle: 0.2, attackTarget: null, swingCooldown: 9, hitFlash: 0, guard: 1e9 });
    if (g.dungeon) { g.dungeon.telegraphs = []; g.dungeon.pools = []; g.dungeon.hazards = []; }
    Object.assign(g.camera, { x: ${place.x}, y: ${place.y} }); let i = 0; for (const a of g.allies?.values() || []) Object.assign(a.hero, { x: ${place.x} - 40 + 80 * i++, y: ${place.y} }); };`);
  await page.step(20);
  await sleep(600);
  const cells = [];
  for (const combo of COMBOS) {
    await page.run(lineup(combo));
    await page.step(3);
    await sleep(350);
    await page.step(12);
    cells.push([combo.id, await page.shot(CLIP)]);
  }
  return cells;
}

const scene = (name, place, options) => async (page) => {
  for (const [id, data] of await strip(page, place, options)) write(`${name}-${id}`, data);
};

const sheet = (name, query) => async (page, stage) => {
  if (query.startsWith('classes')) await page.size(1920, 1080);
  await page.run(`location.href = '${stage.url}tools/sprite-gallery.html?page=${query}'`);
  await sleep(1500);
  await page.until('window.galleryStats?.ready === window.galleryStats?.keys.length && window.galleryStats.ready > 20');
  await sleep(300);
  const failed = await page.run('return window.galleryStats.failed;');
  if (failed.length) throw new Error(`raster falliti: ${failed}`);
  write(name, await page.shot());
  await page.size(1280, 720);
};

// Tre giocatori col server vero in Cripta: ciò che ognuno vede dei compagni, passando dalla card di stanza
const TEAM = ['warrior', 'archer', 'cleric'];
const trio = (name, port) => async (_, stage) => {
  const tweak = (g) => {
    const i = TEAM.indexOf(g.hero.classId);
    const { equipped, enhance } = dress(COMBOS[[4, 3, 5][i]], 3);
    for (const [slot, look] of Object.entries(equipped)) g.equipped[slot] = { ...g.equipped[slot], ...look };
    Object.assign(g.enhance, enhance);
    g.dungeonClears = { crypt: 1 };
  };
  await openDuo(stage, write, TEAM, async ({ pages, tick, game, heroes }) => {
    if (!game.startDungeon('crypt')) throw new Error('ingresso rifiutato');
    const place = () => heroes.forEach((m, i) => {
      Object.assign(m.hero, { x: 1440 + [-70, 0, 70][i], y: 2230 + [0, 26, 0][i], angle: i === 2 ? 2.9 : 0.2, swingCooldown: 1e9, attackTarget: null, guard: 1e9 });
      m.hero.hp = m.hero.stats.maxHp;
    });
    for (let i = 0; i < 8; i++) { place(); await tick(10); await sleep(120); }
    for (const [i, p] of pages.entries()) write(`${name}-vista-${TEAM[i]}`, await p.shot());
    heroes[1].down = { bleed: 20, progress: 0.4, out: false };
    heroes[1].hero.dead = true;
    await tick(6);
    write(`${name}-a-terra`, await pages[0].shot());
  }, { port, options: { tweak } });
};

const SCENES = {
  'fogli/foglio-gear': sheet('foglio-gear', 'heroes'),
  'fogli/foglio-pose': sheet('foglio-pose', 'heroes&sheet=pose'),
  'fogli/foglio-neve': sheet('foglio-neve', 'heroes&bg=neve'),
  'fogli/foglio-cripta': sheet('foglio-cripta', 'heroes&bg=cripta'),
  'fogli/foglio-set': sheet('foglio-set', 'gear'),
  ...Object.fromEntries(CLASSES.flatMap((id) => [[`catalogo/catalogo-${id}`, sheet(`catalogo-${id}`, `catalog&class=${id}`)], [`icone/icone-${id}`, sheet(`icone-${id}`, `icons&class=${id}`)]])),
  'classi/classi-comune-raro': sheet('classi-comune-raro', 'classes&rarity=common,rare'),
  'classi/classi-epico-leggendario': sheet('classi-epico-leggendario', 'classes&rarity=epic,legendary'),
  'classi/classi-set': sheet('classi-set', 'classes&rarity=set'),
  ...Object.fromEntries(Object.entries(PLACES).map(([id, place]) => [`${id}/${id}`, scene(id, place)])),
  'ridotti/ridotti-lightshire': scene('ridotti-lightshire', PLACES.lightshire, { reduced: true }),
  'ridotti/ridotti-cripta': scene('ridotti-cripta', PLACES.cripta, { reduced: true }),
  'trio/trio': trio('trio', 8821),
};

async function shoot(stage) {
  const only = ARGS[0]?.split(',');
  const jobs = Object.entries(SCENES).filter(([key]) => !only || only.some((o) => key.split('/').includes(o)));
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
    const page = await stage.page();
    while (jobs.length) {
      const [key, make] = jobs.shift();
      try { await make(page, stage); } catch (error) { errors.push(`${key}: ${error.message}`); }
    }
  }));
}

async function compare(stage, [before, after]) {
  const page = await stage.page();
  const read = (dir, name) => readFileSync(join(dir, `${name}.png`)).toString('base64');
  const rows = (id) => COMBOS.flatMap((c) => [['prima', before], ['dopo', after]].map(([when, dir]) => [`${c.name} — ${when}`, read(dir, `${id}-${c.id}`)]));
  for (const id of [...Object.keys(PLACES), 'ridotti-lightshire', 'ridotti-cripta']) {
    if (existsSync(join(after, `${id}-comune.png`))) write(`confronto-${id}`, await page.contact(`${id}: prima e dopo`, rows(id), { cols: 2, width: 640, ratio: 160 / 360 }));
  }
  const pairs = ['trio-vista-warrior', 'trio-vista-cleric', 'trio-a-terra'].flatMap((n) => [[`${n} — prima`, read(before, n)], [`${n} — dopo`, read(after, n)]]);
  write('confronto-trio', await page.contact('Trio in Cripta col server vero', pairs, { cols: 2, width: 800, ratio: 720 / 1280 }));
}

const PACK = ['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'];
async function times(live) {
  const mean = (l) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(2);
  const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)].toFixed(2);
  const only = ARGS[0]?.split(',');
  for (const [w, h] of [[1280, 720], [1920, 1080]]) {
    const page = await live.page();
    await page.size(w, h);
    for (const [name, place] of Object.entries(PLACES).filter(([id]) => (only ? only.includes(id) : id !== 'deserto'))) {
      await enter(page, place, { live: true });
      await page.run(`${FIELD} const { nodes } = g; field(${JSON.stringify(PACK)}, ${place.x}, ${place.y - 30}, 20); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
        Object.defineProperty(g.hero, 'hp', { get: () => g.hero.stats.maxHp, set() {}, enumerable: true, configurable: true });
        for (const m of g.mobs) m.hp = m.maxHp = 1e9; orbit(120);`);
      await page.run(lineup(COMBOS[4]));
      await page.run(`const own = window.__each; window.__each = (g) => { own?.(g); let i = 0; for (const a of g.allies.values()) { i++; Object.assign(a.hero, { x: g.hero.x - 60 * i, y: g.hero.y + 24 * i, angle: g.hero.angle, walkPhase: g.hero.walkPhase + i, swingTimer: g.hero.swingTimer }); } };`);
      await sleep(1800);
      await page.run('window.__frames.length = 0;');
      await sleep(5000);
      const r = await page.run('const g = window.__game; return { inside: g.dungeon?.id, mobs: g.mobs.filter((m) => !m.dead).length, frames: window.__frames };');
      if (r.inside !== place.dungeon || r.mobs < 8) throw new Error(`misura non valida: ${name} ${r.inside} ${r.mobs}`);
      const work = r.frames.map(([, v]) => v);
      const gaps = r.frames.slice(1).map(([t], i) => t - r.frames[i][0]);
      console.log(`${name} ${w}×${h}: lavoro ${mean(work)} ms medio, ${p99(work)} p99 • tra fotogrammi ${mean(gaps)} medio, ${p99(gaps)} p99 (${r.frames.length})`);
    }
  }
}

const stage = await openStage(MODE === 'tempi' ? { flags: ['--window-size=1280,720'] } : {});
try {
  if (MODE === 'scatta') await shoot(stage);
  else if (MODE === 'confronta') await compare(stage, ARGS);
  else await times(stage);
} catch (error) { errors.push(error.stack || String(error)); }
await stage.close();
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
