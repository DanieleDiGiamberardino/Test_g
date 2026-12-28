// Blocco Visivo C1: le 4 skill simbolo all'aperto e in Cripta, effetti ridotti, Trio col server vero e tempi.
// Uso: node tools/vfx-slice.mjs <cartella> [skill,ridotti,trio,tempi]   (senza parti: tutto tranne i tempi)
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXPEDITIONS } from '../src/data/dungeons.js';
import { ARENA, errors, openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';
import { FIELD } from './explore-ai-lib.mjs';

const OUT = process.argv[2] || join(tmpdir(), 'vfx-slice');
const WHAT = process.argv[3]?.split(',') || ['skill', 'ridotti', 'trio'];
mkdirSync(OUT, { recursive: true });
const save = (name, data) => { writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64')); console.log(`${name}.png`); };

// Istanti in tick dal lancio; con `burst` si contano dallo scoppio, tranne il primo (in volo)
const PILOTS = {
  cleave: { name: 'Fendente', hero: 'warrior', at: [2, 6, 13, 24] },
  fireball: { name: 'Palla di Fuoco', hero: 'mage', at: [9, 2, 9, 32], burst: true },
  rain: { name: 'Pioggia di Frecce', hero: 'archer', at: [5, 40, 100, 147] },
  consecrate: { name: 'Cerchio Consacrato', hero: 'cleric', at: [4, 20, 181, 352] },
};
const PHASES = ['inizio', 'picco', 'durata', 'coda'];
const SPOTS = [[150, 30], [80, -60], [225, -40], [170, 120], [-70, 60]];
const CLIP = { x: 300, y: 60, width: 720, height: 600 };
const ENTER = (id) => `const { enterDungeon } = await import('/src/game/DungeonSystem.js');
  window.__game.dungeonClears = ${JSON.stringify(Object.fromEntries(EXPEDITIONS.map((e) => [e.id, 1])))};
  if (enterDungeon(window.__game, '${id}') === false) throw new Error('ingresso rifiutato'); window.__game.panel = null;`;

async function shots(page, id, place) {
  const { at, burst, name } = PILOTS[id];
  await page.run(`${ARENA} clean(); await cast('${id}');`);
  const cells = [];
  let tick = 0;
  for (const [i, when] of at.entries()) {
    if (burst && i === 1) {
      await page.run("const g = window.__game; for (let n = 0; n < 60 && !g.rings.some((r) => r.vfx === 'novaFire'); n++) window.__step(1); if (!g.rings.length) throw new Error('nessuno scoppio');");
      tick = 0;
    }
    await page.step(when - tick);
    tick = when;
    cells.push([`${name} · ${place} · ${PHASES[i]}`, await page.shot(CLIP)]);
  }
  return cells;
}

async function pilot(id, reduced) {
  const page = await stage.page();
  await page.play(PILOTS[id].hero, { hud: false, reduced });
  const setup = (x, y) => page.run(`${ARENA} g.auto.enabled = false; clean(); setup(${x}, ${y}, ${JSON.stringify(SPOTS)});`);
  await page.run(`${ARENA} g.nodes = []; g.nodeGrid.rebuild([]); g.packs = []; g.spawns = []; g.zoneEventsOn = false;`);
  await setup(1760, 640);
  await page.step(30);
  await sleep(700);
  await page.step(30);
  await setup(1760, 640);
  const cells = await shots(page, id, 'aperto');
  await page.run(ENTER('crypt'));
  await setup(1440, 2200);
  await page.step(40);
  await sleep(900);
  await page.step(20);
  await setup(1440, 2200);
  cells.push(...await shots(page, id, 'Cripta'));
  const tag = reduced ? '-ridotti' : '';
  save(`${id}${tag}`, await page.contact(`${PILOTS[id].name}${reduced ? ' · effetti ridotti' : ''}`, cells, { cols: 4, width: 470, ratio: 600 / 720 }));
}

// Tre eroi veri nella stessa stanza, skill sovrapposte sopra un preavviso nemico
const TEAM = ['warrior', 'mage', 'cleric'];
const CASTS = ['cleave', 'fireball', 'consecrate'];
const trio = () => openDuo(stage, save, TEAM, async ({ pages, tick, game, heroes }) => {
  const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
  const { ENEMY_TYPES } = await import('../src/data/config.js');
  const { spawnTelegraph } = await import('../src/game/TelegraphSystem.js');
  const def = { ...scaleToLevel(Object.values(ENEMY_TYPES)[0], 1), speed: 0, damage: 0 };
  const scene = async (name, x, y, inside) => {
    const place = () => heroes.forEach((m, i) => {
      Object.assign(m.hero, { x: x + [-50, -150, 60][i], y: y + [0, 90, 70][i], swingCooldown: 1e9, mana: 1e6, attackTarget: null });
      m.hero.guard = 1e9;
      m.hero.hp = m.hero.stats.maxHp;
    });
    const mobs = () => {
      game.mobs = [[30, -40], [90, 10], [-10, 70], [130, 80]].map(([dx, dy]) => Object.assign(createMob(def, { alive: 1, spawn: {} }, x + dx, y + dy), { hp: 7e8, maxHp: 1e9, attackCooldown: 1e9 }));
      game.mobGrid.rebuild(game.mobs);
    };
    mobs();
    for (let i = 0; i < 8; i++) { place(); await tick(10); await sleep(120); }
    const mark = { x: x + 40, y: y + 20, time: 2.4, windup: 2.4 };
    if (inside) Object.assign(spawnTelegraph(game, 'cataclysm', { ...mark, angle: 0.2 }), { time: 2.4, windup: 2.4 });
    else {
      game.mobs[0].telegraph = { shape: 'circle', radius: 110, damage: 0, ...mark };
      (game.pools ||= []).push({ x: x - 60, y: y + 100, radius: 55, time: 5, duration: 6, next: 9, tick: 9, damage: 0 });
    }
    await tick(8);
    heroes.forEach((m, i) => {
      m.hero.attackTarget = game.mobs[1];
      m.equippedSkills = [CASTS[i], null, null, null, null];
      m.skillCd[CASTS[i]] = 0;
      game.command(`h${i + 1}`, 'CAST_SKILL', { skillId: CASTS[i] });
    });
    for (const [when, label] of [[14, '1-lancio'], [10, '2-picco'], [40, '3-coda']]) {
      await tick(when);
      const views = await Promise.all(pages.map((p) => p.shot()));
      views.forEach((data, i) => save(`trio-${name}-${label}-${TEAM[i]}`, data));
    }
  };
  Object.assign(game, { nodes: [], packs: [], spawns: [] });
  game.nodeGrid.rebuild([]);
  await scene('aperto', 1760, 640, false);
  for (const m of heroes) m.dungeonClears = { crypt: 1 };
  if (!game.startDungeon('crypt')) throw new Error('ingresso rifiutato');
  await scene('cripta', 1440, 2200, true);
}, { port: 8803 });

// A orologio vero: tre eroi che lanciano di continuo tutte e quattro le skill, più di quanto possa una squadra.
// I colpi dei due compagni sono finti (solo disegno), come li manderebbe la rete
const STORM = `const { SKILL_BY_ID } = await import('/src/data/config.js');
  const { vfxLife } = await import('/src/data/vfx.js');
  const copy = (dx) => ({ name: 'Alleato', classId: dx < 0 ? 'mage' : 'cleric', connected: true, look: null, hero: { ...g.hero, stats: { ...g.hero.stats }, parry: null, charge: null, dodge: null } });
  g.allies = new Map([['h2', copy(-1)], ['h3', copy(1)]]); g.pings = [];
  let frame = 0;
  const move = window.__each;
  window.__each = (game) => {
    move?.(game);
    const { hero } = game;
    const at = [[0, 0], [-90, 50], [80, 40]].map(([dx, dy]) => ({ x: hero.x + dx, y: hero.y + dy }));
    [...game.allies.values()].forEach((a, i) => Object.assign(a.hero, at[i + 1]));
    at.forEach((p, i) => {
      const own = i ? { ally: true } : {};
      if ((frame + i * 12) % 40 === 0) {
        const life = (vfx) => ({ vfx, life: vfxLife(vfx), maxLife: vfxLife(vfx) });
        game.slashes.push({ ...p, angle: i, radius: 100, arc: Math.PI * 2, color: '#fbbf24', ...life('slash'), ...own });
        game.rings.push({ x: p.x + 120, y: p.y - 30, radius: 127, color: '#fb923c', ...life('novaFire'), ...own });
        game.projectiles.push({ ...p, angle: i, vx: Math.cos(i) * 520, vy: Math.sin(i) * 520, left: 340, size: 1, hits: new Set(game.mobs), pierce: true, mult: 0, hit: {}, style: 'fire', vfx: 'boltFire', color: '#fb923c', ...own });
      }
      if (frame % 140 === 0) {
        game.areas.push({ x: p.x + 60, y: p.y - 60, radius: 120, time: 2.5, duration: 2.5, interval: 9, next: 9, hit: {}, mult: 0, style: 'rain', vfx: 'rainFire', ...own });
        game.areas.push({ ...p, radius: 168, time: 2.4, duration: 6, interval: 9, next: 9, hit: {}, mult: 0, style: 'consecrate', ...own });
      }
    });
    frame += 1;
  };`;
const PACK = ['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'];

async function times() {
  const live = await openStage({ flags: ['--window-size=1280,720'] });
  try {
    for (const [w, h] of [[1280, 720], [1920, 1080]]) {
      const page = await live.page();
      await page.size(w, h);
      for (const [id, y] of [['crypt', 2200], ['furnace', 2100]]) {
        await page.play('archer', { live: true, level: 60 });
        await page.run(`${ENTER(id)} ${FIELD} const { nodes } = g; field(${JSON.stringify(PACK)}, 1440, ${y}, 20); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
          Object.defineProperty(g.hero, 'hp', { get: () => g.hero.stats.maxHp, set() {}, enumerable: true, configurable: true });
          for (const m of g.mobs) m.hp = m.maxHp = 1e9; orbit(120); ${STORM}`);
        await sleep(2500);
        await page.run('window.__frames.length = 0;');
        await sleep(5000);
        const r = await page.run('const g = window.__game; return { inside: g.dungeon?.id, mobs: g.mobs.filter((m) => !m.dead).length, areas: g.areas.length, allies: g.allies?.size, frames: window.__frames };');
        if (r.inside !== id || r.mobs < 8 || r.areas < 3 || r.allies !== 2) throw new Error(`misura non valida: ${JSON.stringify({ ...r, frames: r.frames.length })}`);
        const work = r.frames.map(([, v]) => v);
        const gaps = r.frames.slice(1).map(([t], i) => t - r.frames[i][0]);
        const mean = (l) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(2);
        const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)].toFixed(2);
        console.log(`${id} ${w}×${h}: lavoro ${mean(work)} ms medio, ${p99(work)} p99 • tra fotogrammi ${mean(gaps)} medio, ${p99(gaps)} p99 (${r.frames.length})`);
      }
    }
  } finally { await live.close(); }
}

const wants = (part) => WHAT.includes(part);
const stage = WHAT.some((p) => p !== 'tempi') ? await openStage() : null;
try {
  const ids = Object.keys(PILOTS);
  const jobs = [...(wants('skill') ? ids.map((id) => () => pilot(id, false)) : []), ...(wants('ridotti') ? ids.map((id) => () => pilot(id, true)) : [])];
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  if (wants('trio')) await trio();
} catch (error) { errors.push(error.stack || String(error)); }
await stage?.close();
if (wants('tempi')) await times().catch((error) => errors.push(error.stack || String(error)));
console.log('cartella:', OUT);
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
