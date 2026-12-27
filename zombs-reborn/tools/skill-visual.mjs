// Tavole delle skill a tempo imposto, dal gioco vero: due esecuzioni danno gli stessi scatti.
// Uso: node tools/skill-visual.mjs <cartella> [tutto|firme|temi|duo|partita|<skill>[,<skill>…]]
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ARENA, errors, openStage, sleep } from './skill-stage.mjs';

const { SKILL_BY_ID, CLASS_SKILLS, CLASS_IDS } = await import('../src/data/config.js');
const OUT = process.argv[2] || join(tmpdir(), 'skill-visual');
const WHAT = process.argv[3] || 'tutto';
mkdirSync(OUT, { recursive: true });
const classOf = (id) => CLASS_IDS.find((c) => CLASS_SKILLS[c].some((s) => s.id === id));
const save = (name, data) => { writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64')); console.log(`${name}.png`); };

// Firme senza attesa: sei istanti scelti sulla loro durata (secondi dal lancio)
const MOMENTS = {
  meteor: null, heavenjudgement: null, divineverdict: null, unbreakable: null, deadshot: null,
  glacialshatter: [0.02, 0.07, 0.16, 0.4, 0.62, 1.6],
  iontempest: [0.1, 0.42, 2.05, 5.6, 5.97, 6.6],
  carnagestrike: [0.02, 0.06, 0.13, 0.25, 0.5, 0.95],
  chargeorder: [0.05, 0.18, 0.35, 0.6, 0.85, 1.15],
  hunternet: [0.03, 0.09, 0.15, 0.22, 0.45, 1.6],
  steeldeluge: [0.1, 0.45, 1.5, 4, 6.95, 7.6],
  miracle: [0.05, 0.2, 0.4, 0.7, 1, 1.35],
  lightbanner: [0.05, 0.15, 0.3, 0.6, 2.05, 6],
};
const SIGNATURES = Object.keys(MOMENTS);
// Centrate sull'eroe o lanciate davanti a lui
const AHEAD = new Set(['meteor', 'heavenjudgement', 'divineverdict', 'deadshot', 'hunternet', 'chargeorder', 'carnagestrike']);
const SPOTS = [[170, 40], [90, -40], [255, -30], [190, 130]];
const comma = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

function framesOf(id) {
  const wind = SKILL_BY_ID[id].windup || SKILL_BY_ID[id].charge;
  if (!wind) return MOMENTS[id].map((s) => [`${comma(s)} s dal lancio`, Math.round(s * 60)]);
  const ticks = Math.round(wind * 60);
  const frames = [0, 0.25, 0.6, 0.95, 1.1].map((k) => [`${Math.round(k * 100)}% dell’attesa (${comma(wind)} s)`, Math.max(1, Math.round(ticks * k))]);
  // La Sentenza cala la seconda spada 0,7 s dopo la prima
  if (id === 'divineverdict') return [[`40% dell’attesa (${comma(wind)} s)`, Math.round(ticks * 0.4)], ...frames.slice(3), ['Seconda spada, in arrivo', ticks + 38], ['Seconda spada, impatto', ticks + 45], ['Residuo', ticks + 110]];
  return [...frames, ['Residuo', ticks + (id === 'deadshot' ? 18 : 90)]];
}

const stage = await openStage();

async function field(page, reset = true) {
  await page.run(`${ARENA} clean(); ${reset ? 'g.nodes = []; g.nodeGrid.rebuild([]); g.packs = []; g.spawns = [];' : ''}
    setup(1760, 640, ${JSON.stringify(SPOTS)});`);
  if (!reset) return page.step(2);
  await page.step(30);
  await sleep(700);
  return page.step(30);
}

async function capture(page, id, frames, clip) {
  await page.run(`${ARENA} clean(); await cast('${id}');`);
  const shots = [];
  let at = 0;
  for (const [label, tick] of frames) {
    await page.step(tick - at);
    at = tick;
    shots.push([label, await page.shot(clip)]);
  }
  return shots;
}

async function signature(id, { reduced = false, twice = false } = {}) {
  const page = await stage.page();
  await page.play(classOf(id), { hud: false, reduced });
  await field(page);
  const clip = { x: AHEAD.has(id) ? 440 : 260, y: 40, width: 760, height: 640 };
  const shots = await capture(page, id, framesOf(id), clip);
  if (!twice) save(`${id}-tavola${reduced ? '-ridotti' : ''}`, await page.contact(`${SKILL_BY_ID[id].name}${reduced ? ' · effetti ridotti' : ''}`, shots, { ratio: 640 / 760 }));
  return shots.map(([, data]) => data);
}

// Le altre 63 skill: un istante ciascuna, un foglio per classe. Le Parate mostrano la riuscita
async function themes(classId) {
  const page = await stage.page();
  await page.play(classId, { hud: false });
  await field(page);
  const cells = [];
  for (const def of CLASS_SKILLS[classId].filter((s) => !SIGNATURES.includes(s.id))) {
    await field(page, false);
    const late = def.shape === 'dash' || def.id === 'charge' ? 0.36 : def.duration && def.shape === 'zone' ? 1.2 : def.duration && def.vfx.startsWith('rain') ? 1.2 : def.charge ? def.charge + 0.1 : 0.12;
    await page.run(`${ARENA} clean(); await cast('${def.id}');
      ${def.shape === 'parry' ? "window.__step(3); (await import('/src/game/HeroSystem.js')).damageHero(g, 500, g.mobs[1]);" : ''}`);
    await page.step(Math.round(late * 60));
    cells.push([`${def.name} · ${def.vfx}`, await page.shot({ x: 460, y: 160, width: 480, height: 400 })]);
  }
  save(`temi-${classId}`, await page.contact(`Temi · ${classId}`, cells, { cols: 4, width: 370, ratio: 400 / 480 }));
}

// Spedizione vera con HUD: la Meteora cade sopra un preavviso del Boss
async function match(reduced) {
  const page = await stage.page();
  await page.play('mage', { reduced });
  await page.run(`${ARENA}
    const { enterDungeon } = await import('/src/game/DungeonSystem.js');
    if (enterDungeon(g, 'forge') === false) throw new Error('ingresso rifiutato');
    window.__step(5);
    const boss = g.dungeon.layout.rooms.find((r) => r.id === 'boss') || g.dungeon.layout.rooms.at(-1);
    const s = boss.shape;
    const [cx, cy] = s.radius === undefined ? [s.x + s.w / 2, s.y + s.h / 2] : [s.x, s.y];
    g.dungeon.open = true;
    setup(cx - 120, cy + 60, [[170, -40], [80, -110], [250, 20], [120, 70]]);
    g.panel = null;`);
  await page.step(60);
  await sleep(900);
  await page.run(`${ARENA} g.floatingTexts = []; await cast('meteor');
    // Il preavviso finisce dopo la Meteora: deve leggersi durante caduta, impatto e cratere
    const { spawnTelegraph } = await import('/src/game/TelegraphSystem.js');
    const t = spawnTelegraph(g, 'cataclysm', { x: g.hero.x + 130, y: g.hero.y + 10, angle: 0.2 });
    if (!t) throw new Error('preavviso rifiutato');
    Object.assign(t, { time: 2.6, windup: 2.6 });`);
  const tag = `meteor-partita${reduced ? '-ridotti' : ''}`;
  let at = 0;
  for (const [tick, name] of [[51, '1-caduta'], [59, '2-impatto'], [109, '3-cratere']]) {
    await page.step(tick - at);
    at = tick;
    save(`${tag}-${name}`, await page.shot());
  }
}

// Il raster dei bordi sfumati cambia di poco tra due esecuzioni: conta lo scarto massimo per canale
async function repeatable(first, second) {
  const judge = await stage.page();
  const gaps = [];
  for (const [i, data] of first.entries()) gaps.push(await judge.run(`const pixels = async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0);
      return c.getImageData(0, 0, img.width, img.height).data; };
    const [a, b] = [await pixels('${data}'), await pixels('${second[i]}')];
    let gap = 0; for (let n = 0; n < a.length; n++) gap = Math.max(gap, Math.abs(a[n] - b[n])); return gap;`));
  console.log('scarto tra due esecuzioni (0..255):', gaps.join(' '));
  if (Math.max(...gaps) > 40) errors.push('scatti non ripetibili');
}

// Poche pagine insieme: ognuna è un gioco intero
async function pool(jobs, size = 5) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await queue.shift()(); }));
}

const has = (part) => WHAT === 'tutto' || WHAT === part;
const single = WHAT.split(',').filter((id) => SIGNATURES.includes(id));
const list = has('firme') ? SIGNATURES : single;
try {
  if (!list.length && !['tutto', 'temi', 'duo', 'partita'].includes(WHAT)) throw new Error(`Non so cosa scattare: ${WHAT}`);
  const jobs = list.map((id) => () => signature(id));
  if (has('firme')) {
    jobs.push(...SIGNATURES.map((id) => () => signature(id, { reduced: true })));
    jobs.push(async () => repeatable(...await Promise.all([signature('meteor', { twice: true }), signature('meteor', { twice: true })])));
  }
  if (has('temi')) jobs.push(...CLASS_IDS.map((c) => () => themes(c)));
  if (has('partita')) jobs.push(() => match(false), () => match(true));
  await pool(jobs);
  if (has('duo')) await (await import('./skill-duo.mjs')).duo(stage, save);
  console.log('errori in pagina:', errors.length ? errors : 'nessuno');
} catch (error) {
  errors.push(String(error));
  console.error(error);
} finally {
  await stage.close();
  process.exit(errors.length ? 1 : 0);
}
