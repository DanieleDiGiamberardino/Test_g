// Nemici, Élite, Boss, NPC, strutture e Destrieri dal gioco vero, a orologio fermo: fogli, scene e tempi. Non serve la build.
//   node tools/foe-visual.mjs <cartella> scatta [fogli|scene|<nome>,…]
//   node tools/foe-visual.mjs <cartella> confronta <prima> <dopo> [nome,…]   prima sopra, dopo sotto
//   node tools/foe-visual.mjs <cartella> trio [cripta|trono|tundra|stati-…,…]   tre giocatori col server vero (foe-trio.mjs)
//   node tools/foe-visual.mjs <cartella> tempi [tundra|cripta|…,…]           da solo: 3 eroi + 8 nemici con Élite e Boss
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { errors, openStage, sleep } from './skill-stage.mjs';
import { FIELD } from './explore-ai-lib.mjs';
import { COMBOS, dress } from './hero-combos.js';
import { trio } from './foe-trio.mjs';

const [OUT, MODE = 'scatta', ...ARGS] = process.argv.slice(2);
if (!OUT || !['scatta', 'confronta', 'tempi', 'trio'].includes(MODE)) throw new Error('uso: foe-visual.mjs <cartella> scatta|confronta|tempi|trio …');
mkdirSync(OUT, { recursive: true });
const write = (name, data) => { writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64')); console.log(`${name}.png`); };

const sheet = (name, query) => async (page, stage) => {
  await page.run(`location.href = '${stage.url}tools/sprite-gallery.html?page=foes&sheet=${query}'`);
  await sleep(800);
  await page.until('window.galleryDone');
  const { w, h, failed } = await page.run("const c = document.getElementById('sheet'); return { w: c.width, h: c.height, failed: window.galleryStats.failed };");
  if (failed.length) throw new Error(`raster falliti: ${failed}`);
  await page.size(w, h);
  await sleep(150);
  write(name, await page.shot({ x: 0, y: 0, width: w, height: h }));
  await page.size(1280, 720);
};

const PLACES = {
  lightshire: { zone: 'lightshire', x: 1700, y: 1450, types: ['ratkin', 'ratkin', 'wolf', 'wolf', 'ratkin', 'wolf'] },
  valscura: { zone: 'valscura', x: 1440, y: 1700, types: ['ruin_raider', 'bone_guardian', 'shadow_cultist', 'ruin_raider', 'bone_guardian', 'shadow_cultist'] },
  deserto: { zone: 'deserto', x: 1700, y: 1300, types: ['dune_scorpion', 'sun_priest', 'dune_scorpion', 'sun_priest', 'dune_scorpion', 'dune_scorpion'] },
  tundra: { zone: 'tundra', x: 1500, y: 800, types: ['frost_brute', 'rime_elemental', 'rime_elemental', 'frost_brute', 'rime_elemental', 'rime_elemental'] },
  ossidiana: { zone: 'ossidiana', x: 1130, y: 1500, types: ['basalt_golem', 'obsidian_fury', 'obsidian_fury', 'basalt_golem', 'obsidian_fury', 'obsidian_fury'] },
  cripta: { zone: 'lightshire', x: 1440, y: 2230, stage: 2130, dungeon: 'crypt', types: ['ratkin', 'wolf', 'shadow_cultist', 'ratkin', 'wolf', 'bone_guardian'] },
  fornace: { zone: 'lightshire', x: 1440, y: 2095, dungeon: 'furnace', types: ['obsidian_fury', 'basalt_golem', 'ruin_raider', 'obsidian_fury', 'basalt_golem', 'ruin_raider'] },
};
const CLEARS = '{ crypt: 1, den: 1, forge: 1, ossuary: 1, citadel: 1, bastion: 1, vault: 1, furnace: 1, spire: 1 }';

async function enter(page, { zone, x, y, dungeon }, { reduced = false, live = false, hud = false } = {}) {
  await page.play('warrior', { level: 60, hud, reduced, live, tweak: (g) => Object.assign(g, {
    currentZone: zone, discoveredPortals: [...new Set(['lightshire', zone])], bestiary: { ratkin_king: 1, ash_lord: 1 }, dungeonClears: { crypt: 1 },
  }) });
  await page.run(`const g = window.__game; g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false; g.mobs = []; g.packs = []; g.mobGrid.rebuild(g.mobs);
    ${dungeon ? `const { enterDungeon } = await import('/src/game/DungeonSystem.js'); g.dungeonClears = ${CLEARS}; if (enterDungeon(g, '${dungeon}') === false) throw new Error('ingresso rifiutato'); g.panel = null;` : ''}
    Object.assign(g.hero, { x: ${x}, y: ${y} }); Object.assign(g.camera, { x: ${x}, y: ${y} });`);
}

// Tre eroi, sei nemici (due Élite, uno ferito) e preavvisi rossi veri proprio sotto gli Élite
const allies = `const { resolveAppearance } = await import('/src/game/Appearance.js');
  const gear = ${JSON.stringify([4, 3, 5].map((c, i) => dress(COMBOS[c], i)))};
  g.look = resolveAppearance({ classId: 'warrior', ...gear[0] }); g.pings = [];
  g.allies = new Map(['archer', 'cleric'].map((classId, i) => ['a' + i, { id: 'a' + i, classId, name: ['Nina', 'Teo'][i], connected: true, down: null, look: resolveAppearance({ classId, ...gear[i + 1] }),
    hero: { classId, x: g.hero.x + [-70, 75][i], y: g.hero.y + [25, 30][i], radius: 20, angle: i ? 2.9 : -0.3, walkPhase: 0, swingTimer: 0, hitFlash: 0, hp: 80, mana: 100, shield: 0, stats: { maxHp: 100, maxMana: 100 } } }]));`;
const SPOTS = [[-190, -70], [-105, -125], [0, -150], [110, -120], [200, -60], [175, 55]];
const scene = (name, spot, options) => async (page) => {
  const place = { ...spot, y: spot.stage || spot.y };
  await enter(page, place, options);
  await page.run(`${FIELD} const { makeElite } = await import('/src/game/EliteSystem.js');
    const { nodes } = g; let n = 0; const marks = [['swift', 'vampiric'], null, null, ['explosive', 'chill'], null, null];
    field(${JSON.stringify(place.types)}, ${place.x}, ${place.y}, 20, (d) => { const a = marks[n++]; return a ? makeElite(d, a, {}) : d; });
    g.nodes = nodes.filter((o) => Math.hypot(o.x - ${place.x}, o.y - ${place.y}) > 260); g.nodeGrid.rebuild(g.nodes); ${allies}
    const spots = ${JSON.stringify(SPOTS)};
    g.mobs.forEach((m, i) => { Object.assign(m, { room: null, id: 'f' + i, maxHp: 1000, hp: [820, 1000, 430, 610, 1000, 250][i], radius: m.def.radius }); });
    window.__each = (game) => { game.hero.hp = game.hero.stats.maxHp; Object.assign(game.hero, { x: ${place.x}, y: ${place.y}, attackTarget: null, swingCooldown: 9, hitFlash: 0, angle: -1.2 }); game.shots = [];
      if (game.dungeon) { game.mobs = [...window.__foes]; game.dungeon.telegraphs = []; game.dungeon.pools = []; }
      window.__foes.forEach((m, i) => { const [dx, dy] = spots[i]; Object.assign(m, { x: ${place.x} + dx, y: ${place.y} + dy, attackCooldown: 9, moveTimer: 9, state: i % 2 || !i ? 'chase' : 'idle', angle: Math.atan2(-dy, -dx), attackAnim: i === 4 ? 0.6 : 0, stun: i === 5 ? 1 : 0 });
        m.telegraph = i === 0 || i === 3 ? { shape: 'circle', x: m.x, y: m.y, radius: 95, time: 0.35, windup: 1, mult: 0, harmless: true } : null; }); };
    window.__foes = [...g.mobs];`);
  await page.step(20);
  await sleep(700);
  await page.step(40);
  await page.run(`const g = window.__game; window.__each(g);`);
  await sleep(250);
  await page.run("document.getElementById('event-banner')?.remove();");
  // Un fotogramma solo: gli annunci non hanno il tempo di scattare
  await page.step(1);
  write(name, await page.shot());
};

const town = (name, zone, x, y, options = {}) => async (page) => {
  await enter(page, { zone, x, y }, { hud: true, ...options });
  await page.run(`const g = window.__game; ${options.mount ? `g.hero.mount = '${options.mount}';` : ''} g.camp.stations = { fire: ${options.lv || 5}, forge: ${options.lv || 5}, board: ${options.lv || 5}, altar: ${options.lv || 5} };`);
  await page.step(20);
  await sleep(700);
  await page.step(40);
  // Cristallo dell'Altare: si chiede solo quando l'Altare è già disegnato
  await sleep(400);
  await page.step(2);
  write(name, await page.shot());
};

const FOGLI = ['comuni', 'veterani', 'campo', 'affissi', 'elite', 'pose-a', 'pose-b', 'pose-c', 'npc', 'strutture', 'destrieri-fermi', 'destrieri-galoppo', 'boss-mondo', 'boss-spedizioni', 'boss-stati-a', 'boss-stati-b', 'boss-anteprime'];
const SCENES = {
  ...Object.fromEntries(FOGLI.map((id) => [`fogli/${id}`, sheet(`foglio-${id}`, id)])),
  'fogli/comuni-neve': sheet('foglio-comuni-neve', 'comuni&bg=neve'),
  'fogli/comuni-cripta': sheet('foglio-comuni-cripta', 'comuni&bg=cripta'),
  'fogli/affissi-ridotti': sheet('foglio-affissi-ridotti', 'affissi&reduced=1'),
  'fogli/boss-stati-ridotti': sheet('foglio-boss-stati-ridotti-a', 'boss-stati-a&reduced=1'),
  'fogli/boss-stati-ridotti-b': sheet('foglio-boss-stati-ridotti-b', 'boss-stati-b&reduced=1'),
  ...Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [`scene/${id}`, scene(`scena-${id}`, p)])),
  'scene/ridotti-tundra': scene('scena-ridotti-tundra', PLACES.tundra, { reduced: true }),
  'scene/ridotti-cripta': scene('scena-ridotti-cripta', PLACES.cripta, { reduced: true }),
  'scene/citta': town('scena-citta', 'lightshire', 1330, 2230),
  'scene/citta-base': town('scena-citta-base', 'lightshire', 1330, 2230, { lv: 1 }),
};

async function shoot(stage) {
  const only = ARGS[0]?.split(',');
  const jobs = Object.entries(SCENES).filter(([key]) => !only || only.some((o) => key.split('/').includes(o)));
  await Promise.all(Array.from({ length: Math.min(6, jobs.length) }, async () => {
    const page = await stage.page();
    while (jobs.length) {
      const [key, make] = jobs.shift();
      try { await make(page, stage); } catch (error) { errors.push(`${key}: ${error.message}`); }
    }
  }));
}

async function compare(stage, [before, after, names]) {
  const page = await stage.page();
  const only = names?.split(',');
  for (const file of readdirSync(after).filter((f) => f.endsWith('.png') && existsSync(join(before, f)))) {
    const name = file.slice(0, -4);
    if (only && !only.some((o) => name.includes(o))) continue;
    const [a, b] = [before, after].map((dir) => readFileSync(join(dir, file)));
    const [w, h] = [b.readUInt32BE(16), b.readUInt32BE(20)];
    write(`confronto-${name}`, await page.contact(name, [['prima', a.toString('base64')], ['dopo', b.toString('base64')]], { cols: 1, width: w, ratio: h / w }));
  }
}

const PACK = ['ratkin', 'wolf', 'frost_brute', 'dune_scorpion', 'shadow_cultist', 'bone_guardian', 'rime_elemental', 'ash_lord'];
async function times(stage) {
  const mean = (l) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(2);
  const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)].toFixed(2);
  const only = ARGS[0]?.split(',') || ['tundra', 'cripta', 'fornace'];
  for (const [w, h] of [[1280, 720], [1920, 1080]]) {
    const page = await stage.page();
    await page.size(w, h);
    for (const name of only) {
      const place = { ...PLACES[name], ...(PLACES[name].dungeon ? { y: PLACES[name].y - 20 } : {}) };
      await enter(page, place, { live: true, hud: true });
      await page.run(`${FIELD} const { makeElite } = await import('/src/game/EliteSystem.js'); const { DUNGEON_BOSSES } = await import('/src/data/config.js'); const { nodes } = g; let n = 0;
        const { dungeon: inside } = g; field(${JSON.stringify(PACK)}, ${place.x}, ${place.y - 30}, 20, (d) => { n += 1; return n === 2 || n === 3 ? makeElite(d, ['swift', 'explosive'], {}) : n === 8 && inside ? { ...d, ...DUNGEON_BOSSES[inside.id], level: 60, damage: 1 } : d; }); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
        Object.defineProperty(g.hero, 'hp', { get: () => g.hero.stats.maxHp, set() {}, enumerable: true, configurable: true }); orbit(120); ${allies}
        const own = window.__each; window.__each = (game) => { own(game); let i = 0; for (const a of game.allies.values()) { i++; Object.assign(a.hero, { x: game.hero.x - 60 * i, y: game.hero.y + 24 * i, angle: game.hero.angle, walkPhase: game.hero.walkPhase + i }); } };`);
      await sleep(2000);
      await page.run('window.__frames.length = 0;');
      await sleep(5000);
      const r = await page.run(`const g = window.__game; const frames = window.__frames.slice(); const { MANIFEST, sizeOf, resOf } = await import('/src/game/render/art/manifest.js'); const { rasterStats } = await import('/src/game/render/sprites/SpriteCache.js');
        const mb = { mob: 0, tutto: 0 }; for (const key of rasterStats().keys) { const [base, tail = ''] = key.split('|'); const s = MANIFEST[base]; const o = Object.fromEntries(tail.split(',').map((p) => p.split('=')).map(([k, v]) => [k, v && !Number.isNaN(+v) ? +v : v])); if ('hd' in o) o.hd = true; const [a, b] = sizeOf(s, o); const size = a * b * resOf(s, o) ** 2 * 8 / 1048576; mb.tutto += size; if (/^(mob|elite|boss)\\//.test(base)) mb.mob += size; }
        return { inside: g.dungeon?.id, mobs: g.mobs.filter((m) => !m.dead).length, frames, mb };`);
      if (r.inside !== place.dungeon || r.mobs < 8) throw new Error(`misura non valida: ${name} ${r.inside} ${r.mobs}`);
      const work = r.frames.map(([, v]) => v);
      const gaps = r.frames.slice(1).map(([t], i) => t - r.frames[i][0]);
      console.log(`${name} ${w}×${h}: lavoro ${mean(work)} ms medio, ${p99(work)} p99 • tra fotogrammi ${mean(gaps)} medio, ${p99(gaps)} p99 (${r.frames.length}) • raster nemici ${r.mb.mob.toFixed(1)} MB, tutti ${r.mb.tutto.toFixed(1)} MB`);
    }
  }
}

if (MODE === 'trio') {
  try { await trio(write, ARGS[0]?.split(',')); } catch (error) { errors.push(error.stack || String(error)); }
  console.log('errori:', errors.length ? errors : 'nessuno');
  process.exit(errors.length ? 1 : 0);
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
