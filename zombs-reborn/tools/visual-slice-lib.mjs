// Aiuti di visual-slice-shots.mjs: tempi per fotogramma nei tre ambienti e confronto tra cartelle di scatti
import { EXPEDITIONS } from '../src/data/dungeons.js';
import { FIELD } from './explore-ai-lib.mjs';

const rank = (list, q) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * q))];
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const ms = (v) => `${v.toFixed(2)} ms`;
const PACK = ['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'];

const PLACES = [
  { name: 'Lightshire', zone: 'lightshire', x: 1700, y: 1450, map: true },
  { name: 'Deserto', zone: 'deserto', x: 1700, y: 1300, map: true },
  { name: 'Valscura', zone: 'valscura', x: 1440, y: 1700, map: true },
  { name: 'Tundra', zone: 'tundra', x: 1500, y: 800, map: true },
  { name: 'Ossidiana', zone: 'ossidiana', x: 1130, y: 1500, map: true },
  { name: 'Cripta', zone: 'lightshire', x: 1440, y: 2030, dungeon: 'crypt', ring: 130 },
  ...EXPEDITIONS.filter((e) => e.id !== 'crypt').map((e) => ({ name: e.name, zone: 'lightshire', x: 1440, y: e.layout === 'treasure_cross' ? 1750 : e.layout === 'catacomb' ? 2030 : 2095, dungeon: e.id, ring: 130 })),
];

// Vita bloccata: un colpo di Lv. 80 manderebbe l'eroe fuori, e si misurerebbe il campo
const HARMLESS = `Object.defineProperty(g.hero, 'hp', { get: () => g.hero.stats.maxHp, set() {}, enumerable: true, configurable: true });`;

// Otto nemici veri contro un eroe che corre in tondo, a orologio vero e con gli ostacoli al loro posto
export async function sliceTimes(stage, sleep, { at, before = '', seconds = 4, size = null, only = [] }) {
  const page = await stage.page();
  if (size) await page.size(...size);
  for (const p of PLACES.filter((o) => !only.length || only.includes(o.dungeon || o.zone))) {
    await page.play('archer', { live: true, level: 30, tweak: at(p.zone) });
    await page.run(`${before} ${FIELD}
      ${p.dungeon ? `const { enterDungeon } = await import('/src/game/DungeonSystem.js'); if ('${p.dungeon}' !== 'crypt') g.dungeonClears = { ${EXPEDITIONS.map((e) => `${e.id}: 1`).join(', ')} }; if (enterDungeon(g, '${p.dungeon}') === false) throw new Error('ingresso rifiutato'); g.panel = null;` : ''}
      const { nodes } = g; field(${JSON.stringify(PACK)}, ${p.x}, ${p.y}, 20); g.nodes = nodes; g.nodeGrid.rebuild(nodes); ${p.dungeon ? HARMLESS : ''} orbit(${p.ring || 230});`);
    await sleep(2500);
    for (const open of p.map ? [false, true] : [false]) {
      await page.run(`const g = window.__game; if ((g.panel === 'map') !== ${open}) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));`);
      await sleep(700);
      await page.run('window.__frames.length = 0;');
      await sleep(seconds * 1000);
      const { inside, frames, mobs, terrain } = await page.run("return { inside: window.__game.dungeon?.id, frames: window.__frames, mobs: window.__game.mobs.filter((m) => !m.dead).length, terrain: performance.getEntriesByName('terrain').map((e) => Math.round(e.duration)) };");
      if (inside !== p.dungeon) throw new Error(`misura non valida: ${p.name}, eroe fuori dalla spedizione`);
      if (mobs < 8) throw new Error(`misura non valida: ${mobs} mob`);
      const work = frames.map(([, w]) => w);
      const gaps = frames.slice(1).map(([t], i) => t - frames[i][0]);
      console.log(`${p.name}${open ? ' + mappa' : ''}: lavoro ${ms(mean(work))} medio, ${ms(rank(work, 0.99))} p99 • tra fotogrammi ${ms(mean(gaps))} medio, ${ms(rank(gaps, 0.99))} p99 (${frames.length}) • cotture terreno ${terrain.join('/')} ms`);
    }
  }
}

// Pixel diversi tra gli scatti con lo stesso nome
export async function diffFolders(stage, a, b, { readdirSync, readFileSync, join }) {
  const page = await stage.page();
  const names = readdirSync(a).filter((f) => f.endsWith('.png') && readdirSync(b).includes(f));
  for (const f of names) {
    const [one, two] = [a, b].map((dir) => readFileSync(join(dir, f)));
    if (one.equals(two)) { console.log(f, 'identico'); continue; }
    const r = await page.run(`const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
      const [p, q] = [await load('${one.toString('base64')}'), await load('${two.toString('base64')}')];
      let n = 0, max = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d) n++; max = Math.max(max, d); }
      return { n, max, share: (100 * n / (p.length / 4)).toFixed(2) };`);
    console.log(f, `${r.n} pixel diversi (${r.share}%), scarto massimo ${r.max}`);
  }
}
