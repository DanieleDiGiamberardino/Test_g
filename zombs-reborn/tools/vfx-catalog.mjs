// Blocco Visivo C2: tavole prima/dopo delle skill del catalogo, all'aperto, in Cripta e con gli effetti ridotti.
// Uso: node tools/vfx-catalog.mjs <cartella> scatta <nome> [skill,…]     scatta le celle in <cartella>/<nome>/
//      node tools/vfx-catalog.mjs <cartella> tempi                        tre eroi che lanciano di continuo, a orologio vero
//      node tools/vfx-catalog.mjs <cartella> confronta <A> <B> [skill,…]  una tavola per skill: A sopra, B sotto
//      node tools/vfx-catalog.mjs <cartella> trio [scena,…]               tre eroi col server vero, in Cripta, sopra un preavviso nemico
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXPEDITIONS, SKILL_BY_ID } from '../src/data/config.js';
import { ARENA, errors, openStage, sleep } from './skill-stage.mjs';
import { FIELD } from './explore-ai-lib.mjs';
import { trio } from './vfx-trio.mjs';

const [OUT, MODE, ...ARGS] = process.argv.slice(2);
if (!OUT || !['scatta', 'confronta', 'tempi', 'trio'].includes(MODE)) throw new Error('uso: vfx-catalog.mjs <cartella> scatta|confronta|tempi|trio …');

// Istanti in tick dal lancio; con `from` si contano da quando compare quella lista (anelli, fendenti).
// `lure`: un nemico entra nella trappola; `struck`: un colpo arriva sulla guardia
const SKILLS = {
  charge: { hero: 'warrior', family: 1, at: [5, 2, 9, 24], from: 'rings', far: true },
  brutalleap: { hero: 'warrior', family: 1, at: [6, 2, 9, 24], from: 'rings', far: true },
  whirlwind: { hero: 'warrior', family: 1, at: [3, 9, 18, 36] },
  shieldslam: { hero: 'warrior', family: 1, at: [2, 6, 13, 22] },
  flamewave: { hero: 'mage', family: 1, at: [2, 6, 13, 22] },
  shockwave: { hero: 'mage', family: 1, at: [2, 6, 13, 24] },
  voltstep: { hero: 'mage', family: 1, at: [2, 6, 12, 22] },
  leap: { hero: 'archer', family: 1, at: [2, 7, 16, 30] },
  arcanebolt: { hero: 'mage', family: 2, at: [9, 2, 8, 20], from: 'rings' },
  icelance: { hero: 'mage', family: 2, at: [4, 9, 14, 22] },
  rapidshot: { hero: 'archer', family: 2, at: [4, 7, 9, 12] },
  huntersmark: { hero: 'archer', family: 2, at: [3, 5, 7, 9] },
  venomvolley: { hero: 'archer', family: 2, at: [4, 6, 8, 11] },
  movingvolley: { hero: 'archer', family: 2, at: [4, 7, 10, 14] },
  arrowfan: { hero: 'archer', family: 2, at: [4, 7, 10, 14] },
  seekers: { hero: 'archer', family: 2, at: [4, 6, 8, 11] },
  pierce: { hero: 'archer', family: 2, at: [4, 8, 14, 22] },
  chargedshot: { hero: 'archer', family: 2, at: [12, 24, 29, 36] },
  executeshot: { hero: 'archer', family: 2, at: [3, 5, 7, 9] },
  hammer: { hero: 'cleric', family: 2, at: [5, 8, 11, 13] },
  lightbolt: { hero: 'cleric', family: 2, at: [4, 8, 13, 19] },
  holysmite: { hero: 'cleric', family: 2, at: [6, 2, 8, 20], from: 'rings' },
  chain: { hero: 'mage', family: 3, at: [1, 4, 7, 10] },
  discharge: { hero: 'mage', family: 3, at: [1, 4, 7, 10] },
  balllightning: { hero: 'mage', family: 3, at: [4, 30, 90, 170] },
  radiantlance: { hero: 'cleric', family: 3, at: [4, 8, 14, 22] },
  frostnova: { hero: 'mage', family: 4, at: [2, 7, 15, 28] },
  bloodthirst: { hero: 'warrior', family: 4, at: [2, 8, 18, 30] },
  holydetonation: { hero: 'cleric', family: 4, at: [2, 7, 15, 28] },
  healwave: { hero: 'cleric', family: 4, at: [3, 10, 22, 38] },
  healingprayer: { hero: 'cleric', family: 4, at: [3, 12, 40, 160] },
  taunt: { hero: 'warrior', family: 4, at: [2, 8, 18, 32] },
  resoundingshout: { hero: 'warrior', family: 4, at: [2, 8, 18, 32] },
  hereticmark: { hero: 'cleric', family: 4, at: [3, 10, 24, 40] },
  blasttrap: { hero: 'archer', family: 4, at: [40, 2, 9, 24], from: 'rings', far: true, lure: true },
  blizzard: { hero: 'mage', family: 5, at: [4, 40, 150, 290] },
  endlessrain: { hero: 'archer', family: 5, at: [5, 40, 150, 350] },
  lightwell: { hero: 'cleric', family: 5, at: [4, 30, 150, 350] },
  aurabarrier: { hero: 'cleric', family: 5, at: [4, 30, 150, 410] },
  warbanner: { hero: 'warrior', family: 5, at: [4, 30, 150, 300] },
  warcry: { hero: 'warrior', family: 5, at: [3, 12, 28, 90] },
  ironwall: { hero: 'warrior', family: 5, at: [3, 12, 28, 90] },
  arcaneshield: { hero: 'mage', family: 5, at: [3, 12, 28, 90] },
  overcharge: { hero: 'mage', family: 5, at: [3, 12, 28, 90] },
  emberward: { hero: 'mage', family: 5, at: [3, 12, 28, 90] },
  bowfrenzy: { hero: 'archer', family: 5, at: [3, 12, 28, 90] },
  blessing: { hero: 'cleric', family: 5, at: [3, 12, 28, 90] },
  fervorhymn: { hero: 'cleric', family: 5, at: [3, 12, 28, 90] },
  riposte: { hero: 'warrior', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  steelguard: { hero: 'warrior', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  tacticalparry: { hero: 'warrior', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  crystalbarrier: { hero: 'mage', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  shadowstep: { hero: 'archer', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  reactivedodge: { hero: 'archer', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  avengingshield: { hero: 'cleric', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
  divineaegis: { hero: 'cleric', family: 5, at: [8, 2, 8, 18], from: 'rings', struck: true },
};
const NEAR = [[150, 30], [80, -60], [225, -40], [170, 120], [-70, 60]];
const FAR = [[250, 20], [270, -75], [330, 60], [220, 110], [-90, 60]];
const CLIP = { x: 340, y: 90, width: 660, height: 540 };
// Al centro della sala d'ingresso, lontano dal vuoto
const CRYPT = [1330, 2080];
const PLACES = ['aperto', 'cripta'];
const ENTER = `const { enterDungeon } = await import('/src/game/DungeonSystem.js');
  window.__game.dungeonClears = ${JSON.stringify(Object.fromEntries(EXPEDITIONS.map((e) => [e.id, 1])))};
  if (enterDungeon(window.__game, 'crypt') === false) throw new Error('ingresso rifiutato'); window.__game.panel = null;`;
const cell = (dir, id, place, reduced, i) => join(OUT, dir, `${id}-${place}${reduced ? '-ridotti' : ''}-${i}.png`);

async function series(page, id, dir, place, reduced) {
  const { at, from, far, lure, struck } = SKILLS[id];
  const spots = JSON.stringify(lure ? FAR.slice(0, 4) : far ? FAR : NEAR);
  const [x, y] = place === 'aperto' ? [1760, 640] : CRYPT;
  // Il bersaglio torna fermo al suo posto e l'arrivo delle skill precedenti è pulito
  await page.run(`${ARENA} g.auto.enabled = false; clean(); setup(${x}, ${y}, ${spots}); g.hero.shield = g.hero.buffTimer = 0;`);
  await page.step(20);
  await page.run(`${ARENA} clean(); setup(${x}, ${y}, ${spots}); await cast('${id}');${SKILLS[id].family > 3 ? ' g.hero.attackTarget = null;' : ''}`);
  let tick = 0;
  for (const [i, when] of at.entries()) {
    if (from && i === 1) {
      if (lure) await page.run('const g = window.__game; g.mobs[0].x = g.hero.x + 60; g.mobs[0].y = g.hero.y; g.mobGrid.rebuild(g.mobs);');
      if (struck) await page.run("const { damageHero } = await import('/src/game/HeroSystem.js'); damageHero(window.__game, 100, window.__game.mobs[0]);");
      const ok = await page.run(`const g = window.__game; for (let n = 0; n < 90 && !g.${from}.length; n++) window.__step(1); return g.${from}.length > 0;`);
      if (!ok) throw new Error(`${id}: nessun impatto`);
      tick = 0;
    }
    await page.step(when - tick);
    tick = when;
    writeFileSync(cell(dir, id, place, reduced, i), Buffer.from(await page.shot(CLIP), 'base64'));
  }
}

async function shoot(stage, dir, ids) {
  mkdirSync(join(OUT, dir), { recursive: true });
  const jobs = [];
  for (const hero of ['warrior', 'mage', 'archer', 'cleric']) {
    const own = ids.filter((id) => SKILLS[id].hero === hero);
    if (own.length) for (const reduced of [false, true]) jobs.push([hero, own, reduced]);
  }
  const work = async ([hero, own, reduced]) => {
    const page = await stage.page();
    await page.play(hero, { hud: false, reduced });
    await page.run(`${ARENA} g.nodes = []; g.nodeGrid.rebuild([]); g.packs = []; g.spawns = []; g.zoneEventsOn = false; setup(1760, 640, []);
      // Nessun avviso di Pietra Miliare sopra le tavole
      const { MILESTONES } = await import('/src/data/milestones.js'); for (const m of MILESTONES) g.milestones.done[m.id] = true;`);
    await page.step(30);
    await sleep(700);
    for (const place of PLACES) {
      if (place === 'cripta') {
        await page.run(ENTER);
        await page.run(`${ARENA} setup(${CRYPT}, []);`);
        await page.step(40);
        await sleep(900);
      }
      for (const id of own) await series(page, id, dir, place, reduced);
    }
    console.log(`${dir}: ${hero}${reduced ? ' ridotti' : ''}`);
  };
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await work(jobs.shift()); }));
}

async function compare(stage, [a, b], ids) {
  const page = await stage.page();
  for (const id of ids) {
    const cells = [];
    for (const [place, reduced, picks] of [['aperto', false, [0, 1, 2, 3]], ['cripta', false, [0, 1, 2, 3]], ['aperto', true, [1, 2]], ['cripta', true, [1, 2]]]) {
      for (const [dir, label] of [[a, 'PRIMA'], [b, 'DOPO']]) {
        for (const i of picks) {
          const file = cell(dir, id, place, reduced, i);
          if (existsSync(file)) cells.push([`${label} · ${place}${reduced ? ' · effetti ridotti' : ''} · ${i + 1}`, readFileSync(file).toString('base64')]);
        }
      }
    }
    const data = await page.contact(`Famiglia ${SKILLS[id].family} · ${SKILL_BY_ID[id].name}`, cells, { cols: 4, width: 440, ratio: CLIP.height / CLIP.width });
    writeFileSync(join(OUT, `f${SKILLS[id].family}-${id}.png`), Buffer.from(data, 'base64'));
  }
}

// Ogni eroe lancia tre skill al secondo, a rotazione tra tutte, più di quanto si possa in partita. Quelle dei due
// compagni sono solo disegno, come le manderebbe la rete
const STORM = `const { vfxLife } = await import('/src/data/vfx.js');
  const copy = (classId) => ({ name: 'Alleato', classId, connected: true, look: null, hero: { ...g.hero, stats: { ...g.hero.stats }, parry: null, charge: null, dodge: null } });
  g.allies = new Map([['h2', copy('mage')], ['h3', copy('cleric')]]); g.pings = [];
  const life = (vfx) => ({ vfx, life: vfxLife(vfx), maxLife: vfxLife(vfx) });
  const ring = (vfx, radius, color) => (p, own) => g.rings.push({ x: p.x + 60, y: p.y, radius, color, ...life(vfx), ...own });
  const swing = (vfx, radius, arc, color) => (p, own, i) => g.slashes.push({ ...p, angle: i * 2, radius, arc, color, ...life(vfx), ...own });
  const shoot = (count, spread, data) => (p, own, i) => { for (let n = 0; n < count; n++) { const angle = i * 2 + (n / Math.max(1, count - 1) - 0.5) * spread;
    g.projectiles.push({ ...p, angle, vx: Math.cos(angle) * 700, vy: Math.sin(angle) * 700, left: 400, size: 11, hits: new Set(g.mobs), pierce: true, mult: 0, hit: {}, ...data, ...own }); } };
  const KINDS = [ring('crack', 100, '#fbbf24'), ring('vortex', 135, '#38bdf8'), ring('force', 145, '#c4b5fd'), ring('volt', 110, '#a78bfa'), ring('auraHaste', 90, '#22c55e'), ring('novaHoly', 90, '#fde68a'),
    swing('slam', 105, 2, '#fbbf24'), swing('cone', 190, 1.7, '#fb923c'), shoot(7, 1.2, { style: 'arrow', vfx: 'arrow', color: '#84cc16' }), shoot(3, 0.3, { style: 'arrow', vfx: 'heavyarrow', color: '#fde68a' }),
    shoot(3, 0.3, { style: 'ice', vfx: 'icelance', color: '#bae6fd' }), shoot(2, 0.4, { style: 'holy', vfx: 'beam', color: '#fde68a' }), shoot(2, 0.4, { style: 'bolt', vfx: 'boltArcane', color: '#a78bfa' }),
    shoot(2, 0.4, { style: 'hammer', color: '#fde68a' }), ring('novaFrost', 145, '#7dd3fc'), ring('novaBlood', 120, '#be123c'), ring('novaHeal', 160, '#fde68a'), ring('novaShout', 230, '#fb923c'), ring('brand', 120, '#fb923c'), ring('mine', 100, '#f97316'),
    ring('auraWar', 170, '#f59e0b'), ring('auraIron', 90, '#94a3b8'), ring('auraArcane', 90, '#a78bfa'), ring('auraFire', 110, '#fb923c'), ring('auraHoly', 220, '#fde68a'), ring('steelguard', 48, '#f8fafc'), ring('avengingshield', 48, '#f8fafc'), ring('divineaegis', 48, '#f8fafc'),
    (p, own) => { let from = p; for (const m of g.mobs.slice(0, 4)) { g.lightnings.push({ x1: from.x, y1: from.y, x2: m.x, y2: m.y, life: 0.22, maxLife: 0.22, ...own }); from = m; } }];
  // Zone lunghe: una per eroe alla volta, a rotazione
  const LASTING = [['orb', 'storm', 100, '#818cf8'], ['frost', 'blizzard', 140, '#7dd3fc'], ['rain', 'rainMire', 160, '#86efac'], ['banner', 'well', 130, '#fde68a'], ['banner', 'ward', 140, '#7dd3fc'], ['banner', 'banner', 150, '#f87171'], ['banner', undefined, 170, '#4ade80'], ['trap', 'mine', 100, '#f97316']];
  const GUARDS = ['steelguard', 'crystalbarrier', 'divineaegis'];
  let frame = 0;
  window.__peak = 0;
  const move = window.__each;
  window.__each = (game) => {
    move?.(game);
    const { hero } = game;
    const at = [[0, 0], [-90, 50], [80, 40]].map(([dx, dy]) => ({ x: hero.x + dx, y: hero.y + dy }));
    [...game.allies.values()].forEach((a, i) => Object.assign(a.hero, at[i + 1]));
    at.forEach((p, i) => {
      const own = i ? { ally: true } : {};
      if ((frame + i * 7) % 20 === 0) KINDS[(Math.floor(frame / 20) + i * 5) % KINDS.length](p, own, i);
      if (frame % 170 === 0) {
        const [style, vfx, radius, color] = LASTING[(frame / 170 + i * 3) % LASTING.length];
        game.areas.push({ x: p.x + 90, y: p.y - 60, radius, time: 3, duration: 3, interval: 9, next: 9, hit: {}, mult: 0, style, vfx, color, ...own });
      }
      const body = i ? [...game.allies.values()][i - 1].hero : hero;
      Object.assign(body, { shield: 1e6, parry: { id: GUARDS[i], time: 0.3, window: 0.6, block: 0, counter: { mult: 0 }, stagger: 0, power: 1 } });
    });
    window.__peak = Math.max(window.__peak, game.rings.length + game.slashes.length + game.projectiles.length + game.areas.length + game.lightnings.length);
    frame += 1;
  };`;
const PACK = ['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'];

async function times() {
  const live = await openStage({ flags: ['--window-size=1280,720'] });
  try {
    for (const [w, h] of [[1280, 720], [1920, 1080]]) {
      const page = await live.page();
      await page.size(w, h);
      await page.play('archer', { live: true, level: 60 });
      await page.run(`${ENTER} ${FIELD} const { nodes } = g; field(${JSON.stringify(PACK)}, 1440, 2200, 20); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
        Object.defineProperty(g.hero, 'hp', { get: () => g.hero.stats.maxHp, set() {}, enumerable: true, configurable: true });
        for (const m of g.mobs) m.hp = m.maxHp = 1e9; orbit(120); ${STORM}`);
      await sleep(2000);
      await page.run('window.__frames.length = 0;');
      await sleep(6000);
      const r = await page.run('const g = window.__game; return { inside: g.dungeon?.id, mobs: g.mobs.filter((m) => !m.dead).length, allies: g.allies?.size, peak: window.__peak, frames: window.__frames };');
      if (r.inside !== 'crypt' || r.mobs < 8 || r.allies !== 2) throw new Error(`misura non valida: ${JSON.stringify({ ...r, frames: r.frames.length })}`);
      const work = r.frames.map(([, v]) => v);
      const gaps = r.frames.slice(1).map(([t], i) => t - r.frames[i][0]);
      const mean = (l) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(2);
      const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)].toFixed(2);
      console.log(`Cripta ${w}×${h}: lavoro ${mean(work)} ms medio, ${p99(work)} p99 • tra fotogrammi ${mean(gaps)} medio, ${p99(gaps)} p99 (${r.frames.length} fotogrammi, fino a ${r.peak} effetti insieme)`);
    }
  } finally { await live.close(); }
}

if (MODE === 'tempi' || MODE === 'trio') {
  await (MODE === 'trio' ? trio(OUT, ARGS[0]?.split(',')) : times()).catch((error) => errors.push(error.stack || String(error)));
  console.log('errori:', errors.length ? errors : 'nessuno');
  process.exit(errors.length ? 1 : 0);
}
const names = ARGS[MODE === 'scatta' ? 1 : 2]?.split(',') || Object.keys(SKILLS);
const stage = await openStage();
try {
  if (MODE === 'scatta') await shoot(stage, ARGS[0], names);
  else await compare(stage, ARGS, names);
} catch (error) { errors.push(error.stack || String(error)); }
await stage.close();
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
