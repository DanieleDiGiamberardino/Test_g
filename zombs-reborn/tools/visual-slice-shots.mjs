// Blocchi Visivi: scatti 1280×720 di regioni e spedizioni dal gioco vero a orologio fermo, tempo per fotogramma
// e confronto pixel per pixel tra due cartelle. Non serve la build.
// Uso: node tools/visual-slice-shots.mjs <cartella> [scena,…|tempi[,regione…]] [--look=off] [--size=1920x1080]
//      node tools/visual-slice-shots.mjs --diff <cartellaA> <cartellaB>
// Gruppi di scene: lightshire, deserto, valscura, tundra, ossidiana, cripta, spedizioni, spedridotte, ridotti, duo
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXPEDITIONS } from '../src/data/dungeons.js';
import { ARENA, errors, openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';
import { FIELD } from './explore-ai-lib.mjs';
import { diffFolders, sliceTimes } from './visual-slice-lib.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const OFF = process.argv.includes('--look=off');
const SIZE = process.argv.find((a) => a.startsWith('--size='))?.slice(7).split('x').map(Number) || null;

if (process.argv.includes('--diff')) {
  const stage = await openStage();
  await diffFolders(stage, args[0], args[1], { readdirSync, readFileSync, join });
  await stage.close();
  process.exit(0);
}

const OUT = args[0] || join(tmpdir(), 'visual-slice');
const ONLY = args[1]?.split(',');
mkdirSync(OUT, { recursive: true });

const at = (zone) => (g) => Object.assign(g, {
  currentZone: zone, discoveredPortals: [...new Set(['lightshire', zone])], bestiary: { ratkin_king: 1, ash_lord: 1 },
});
// Sguardo «prima»: spegne i profili di scena. Senza il modulo (codice di partenza) non c'è nulla da spegnere
export const LOOK_OFF = "await import('/src/game/render/scene/index.js').then((m) => m.setSceneLooks(false), () => {}); window.__game?.onWorldChange();";

async function settle(page, ticks = 20) {
  await page.step(5);
  await page.run('await document.fonts.ready;');
  await sleep(900);
  await page.step(ticks);
}

async function open(page, zone, x, y, { hud = false, reduced = false, difficulty = 'normal', hero = 'archer' } = {}) {
  await page.play(hero, { level: 30, hud, reduced, tweak: at(zone) });
  if (OFF) await page.run(LOOK_OFF);
  await page.run(`const g = window.__game; g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false;
    g.mobs = g.mobs.filter((m) => m.def.dummy); g.packs = []; g.mobGrid.rebuild(g.mobs);
    ${difficulty === 'normal' ? '' : `g.difficulty = '${difficulty}'; g.onWorldChange();`}
    Object.assign(g.hero, { x: ${x}, y: ${y} }); Object.assign(g.camera, { x: ${x}, y: ${y} });`);
  await settle(page);
}

const place = (name, zone, x, y, options) => async (page) => {
  await open(page, zone, x, y, options);
  await save(page, name);
};

// Nemici veri che caricano, tra gli ostacoli: preavvisi sul terreno
const fight = (name, zone, types, x, y, options) => async (page) => {
  await open(page, zone, x, y, options);
  await page.run(`${FIELD} const nodes = g.nodes; field(${JSON.stringify(types)}, ${x - 190}, ${y - 30}, 16); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
    Object.assign(g.hero, { x: ${x}, y: ${y} });
    window.__each = (game) => { game.hero.hp = game.hero.stats.maxHp; Object.assign(game.hero, { x: ${x}, y: ${y}, attackTarget: null, swingCooldown: 9 }); };
    until(() => g.mobs.filter((m) => m.telegraph && m.telegraph.time < m.telegraph.windup * 0.4).length > 0, 30, 'preavviso');`);
  await save(page, name);
};

const map = (name, zone, x, y) => async (page) => {
  await open(page, zone, x, y, { hud: true });
  await page.run("window.__game.explored[window.__game.currentZone].fill(1); window.__game.exploreSeq += 1; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));");
  await page.step(40);
  await save(page, name);
};

// Tutte aperte: le spedizioni oltre la prima chiedono le precedenti. La Cripta entra come sempre
const CLEARS = `{ ${EXPEDITIONS.map((e) => `${e.id}: 1`).join(', ')} }`;
const dungeon = (name, id, x, y, options = {}) => async (page) => {
  await open(page, 'lightshire', 1440, 1950, options);
  await page.run(`const { enterDungeon } = await import('/src/game/DungeonSystem.js');
    ${id === 'crypt' ? '' : `window.__game.dungeonClears = ${CLEARS};`}
    if (enterDungeon(window.__game, '${id}') === false) throw new Error('ingresso rifiutato');
    const g = window.__game; g.panel = null; ${id === 'crypt' ? '' : 'g.dungeonClears = {};'} Object.assign(g.hero, { x: ${x}, y: ${y} }); Object.assign(g.camera, { x: ${x}, y: ${y} });
    window.__each = (game) => { game.hero.hp = game.hero.stats.maxHp; ${id === 'crypt' ? '' : 'for (const m of game.mobs) m.def.damage = 0; for (const o of [...(game.shots || []), ...(game.dungeon?.shots || [])]) o.damage = 0;'} Object.assign(game.hero, { x: ${x}, y: ${y}, attackTarget: null, swingCooldown: 9, hitFlash: 0, hurtTimer: 0 }); };`);
  await settle(page, 60);
  if (options.then) await page.run(options.then);
  await save(page, name);
};

// Un preavviso vero, una pozza e un'esplosione lontano dall'eroe, dove le torce non arrivano
const danger = (x, y) => `${FIELD} const { nodes } = g; g.hero.guard = 1e9; field(['dune_scorpion', 'sun_priest', 'dune_scorpion'], ${x - 40}, ${y - 160}, 16); g.nodes = nodes; g.nodeGrid.rebuild(nodes);
  until(() => g.mobs.some((m) => m.telegraph && m.telegraph.time < m.telegraph.windup * 0.4), 30, 'preavviso');
  g.dungeon.pools.push({ x: ${x - 205}, y: ${y - 210}, radius: 70, time: 5, duration: 6, next: 9, tick: 9, damage: 0 });
  g.dungeon.hazards.push({ x: ${x + 200}, y: ${y - 270}, radius: 75, time: 0.5, delay: 1, damage: 0 }); window.__step(1);`;
const FLASH = `${ARENA} window.__each = null; const { nodes } = g; setup(1440, 2110, [[-30, -170], [60, -190], [110, -120]]); g.nodes = nodes; await cast('meteor');
  for (let i = 0; i < 300 && !g.impacts.some((o) => o.weight >= 2 && o.maxLife - o.life < 0.08); i++) window.__step(1);
  if (!g.impacts.length) throw new Error('nessun impatto'); window.__step(1);`;
const OPEN = 'window.__game.dungeon.open = true; window.__step(20);';

// Due giocatori col server vero nella stessa sala: due luci, viste da entrambi
const duoIn = (name, id, x, y, port) => async (page, stage) => openDuo(stage, () => {}, ['mage', 'warrior'], async ({ pages, tick, game, heroes }) => {
  if (id !== 'crypt') for (const m of heroes) m.dungeonClears = Object.fromEntries(EXPEDITIONS.map((e) => [e.id, 1]));
  if (!game.startDungeon(id)) throw new Error('ingresso rifiutato');
  const place = () => heroes.forEach((m, i) => { Object.assign(m.hero, { x: x + (i ? 200 : -190), y: y + (i ? -130 : 0), swingCooldown: 1e9 }); m.hero.guard = 1e9; });
  if (OFF) for (const p of pages) await p.run(LOOK_OFF);
  for (let i = 0; i < 9; i++) { place(); await tick(12); await sleep(120); }
  for (const [i, p] of pages.entries()) await save(p, i ? `${name}-compagno` : name);
}, { port });
const crypt = (name, x, y, options) => dungeon(name, 'crypt', x, y, options);
const DANGER = danger(1440, 2220);

// Per ogni spedizione: sala del combattimento coi tre pericoli, e Sala Boss coi quattro bracieri
const HALLS = { catacomb: 2220, treasure_cross: 1960, abyss_bridge: 2250, citadel: 2260 };
const halls = Object.fromEntries(EXPEDITIONS.filter((e) => e.id !== 'crypt').flatMap(({ id, layout }) => {
  const y = HALLS[layout];
  return [
    [`spedizioni/${id}-pericoli`, (n) => dungeon(n, id, 1440, y, { then: danger(1440, y) })],
    [`spedizioni/${id}-boss`, (n) => dungeon(n, id, 1440, 545, { then: OPEN })],
    [`spedridotte/${id}-ridotti`, (n) => dungeon(n, id, 1440, y, { reduced: true, then: danger(1440, y) })],
  ];
}));

const SCENES = {
  'lightshire/ls-villaggio': (n) => place(n, 'lightshire', 1440, 2400),
  'lightshire/ls-strada': (n) => place(n, 'lightshire', 1420, 1420),
  'lightshire/ls-bosco': (n) => place(n, 'lightshire', 2130, 1200),
  'lightshire/ls-prateria': (n) => place(n, 'lightshire', 800, 1500),
  'lightshire/ls-lotta': (n) => fight(n, 'lightshire', ['ratkin_king', 'wolf', 'ratkin'], 1900, 1250),
  'lightshire/ls-mappa': (n) => map(n, 'lightshire', 1440, 2320),
  'lightshire/ls-eroica': (n) => place(n, 'lightshire', 1420, 1420, { difficulty: 'heroic' }),
  'deserto/ds-oasi': (n) => place(n, 'deserto', 600, 1400),
  'deserto/ds-strada': (n) => place(n, 'deserto', 1500, 1420),
  'deserto/ds-cactus': (n) => place(n, 'deserto', 1000, 700),
  'deserto/ds-letto': (n) => place(n, 'deserto', 2150, 800),
  'deserto/ds-colosso': (n) => place(n, 'deserto', 1757, 1560),
  'deserto/ds-pozzo': (n) => place(n, 'deserto', 1079, 1580),
  'deserto/ds-lotta': (n) => fight(n, 'deserto', ['dune_scorpion', 'sun_priest', 'dune_scorpion'], 1700, 1250),
  'deserto/ds-mappa': (n) => map(n, 'deserto', 560, 1440),
  'cripta/cr-sala': (n) => crypt(n, 1440, 2230),
  'cripta/cr-ingresso': (n) => crypt(n, 1440, 2560),
  'cripta/cr-ignota': (n) => crypt(n, 1440, 1790),
  'cripta/cr-torce': (n) => crypt(n, 1440, 1420),
  'cripta/cr-boss': (n) => crypt(n, 1440, 760, { then: OPEN }),
  'cripta/cr-pericoli': (n) => crypt(n, 1440, 2220, { then: DANGER }),
  'cripta/cr-lampo': (n) => crypt(n, 1440, 2110, { hero: 'mage', then: FLASH }),
  'ridotti/cr-pericoli-ridotti': (n) => crypt(n, 1440, 2220, { reduced: true, then: DANGER }),
  'duo/cr-duo': (n) => duoIn(n, 'crypt', 1440, 2120, 8798),
  'duo/bastion-duo': (n) => duoIn(n, 'bastion', 1440, 2200, 8799),
  'duo/throne-duo': (n) => duoIn(n, 'throne', 1440, 2200, 8800),
  ...halls,
  'ridotti/ls-villaggio-ridotti': (n) => place(n, 'lightshire', 1440, 2400, { reduced: true }),
  'ridotti/ds-cactus-ridotti': (n) => place(n, 'deserto', 1000, 700, { reduced: true }),
  'ridotti/ds-oasi-ridotti': (n) => place(n, 'deserto', 600, 1400, { reduced: true }),
  'valscura/vs-campo': (n) => place(n, 'valscura', 1440, 2450),
  'valscura/vs-strada': (n) => place(n, 'valscura', 1440, 1500),
  'valscura/vs-santuario': (n) => place(n, 'valscura', 1311, 1760),
  'valscura/vs-bivacco': (n) => place(n, 'valscura', 1960, 1900),
  'valscura/vs-lotta': (n) => fight(n, 'valscura', ['ruin_raider', 'shadow_cultist', 'bone_guardian'], 1700, 1250),
  'valscura/vs-eroica': (n) => place(n, 'valscura', 1440, 1500, { difficulty: 'heroic' }),
  'valscura/vs-mappa': (n) => map(n, 'valscura', 1440, 2450),
  'ridotti/vs-strada-ridotti': (n) => place(n, 'valscura', 1440, 1500, { reduced: true }),
  'tundra/tu-campo': (n) => place(n, 'tundra', 1440, 2260),
  'tundra/tu-strada': (n) => place(n, 'tundra', 1440, 1440),
  'tundra/tu-ghiaccio': (n) => place(n, 'tundra', 1150, 760),
  'tundra/tu-faro': (n) => place(n, 'tundra', 2360, 1350),
  'tundra/tu-lotta': (n) => fight(n, 'tundra', ['frost_brute', 'rime_elemental', 'frost_brute'], 1750, 700),
  'tundra/tu-eroica': (n) => place(n, 'tundra', 1440, 1440, { difficulty: 'heroic' }),
  'tundra/tu-mappa': (n) => map(n, 'tundra', 1440, 2260),
  'ridotti/tu-ghiaccio-ridotti': (n) => place(n, 'tundra', 1150, 760, { reduced: true }),
  'ossidiana/os-campo': (n) => place(n, 'ossidiana', 620, 1920),
  'ossidiana/os-strada': (n) => place(n, 'ossidiana', 1440, 1380),
  'ossidiana/os-lava': (n) => place(n, 'ossidiana', 1050, 1600),
  'ossidiana/os-fenditura': (n) => place(n, 'ossidiana', 1850, 1650),
  'ossidiana/os-tana': (n) => place(n, 'ossidiana', 2330, 520),
  'ossidiana/os-lotta': (n) => fight(n, 'ossidiana', ['obsidian_fury', 'basalt_golem', 'obsidian_fury'], 1060, 1620),
  'ossidiana/os-eroica': (n) => place(n, 'ossidiana', 1440, 1380, { difficulty: 'heroic' }),
  'ossidiana/os-mappa': (n) => map(n, 'ossidiana', 620, 1920),
  'ridotti/os-lava-ridotti': (n) => place(n, 'ossidiana', 1050, 1600, { reduced: true }),
};

async function save(page, name) {
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(await page.shot(), 'base64'));
  console.log(`${name}.png`, `terreno ${await page.run("return (performance.getEntriesByName('terrain').length);")} cotture`);
}

const wants = (key) => !ONLY || ONLY.some((o) => key.split('/').includes(o));
const jobs = Object.entries(SCENES).filter(([key]) => wants(key));
if (jobs.length && !ONLY?.includes('tempi')) {
  const stage = await openStage();
  await Promise.all(Array.from({ length: Math.min(5, jobs.length) }, async () => {
    const page = await stage.page();
    while (jobs.length) {
      const [key, make] = jobs.shift();
      const name = key.split('/')[1];
      try { await make(name)(page, stage); } catch (error) { errors.push(`${name}: ${error.message}`); }
    }
  }));
  await stage.close();
}
if (ONLY?.includes('tempi')) {
  // Col limite dello schermo, come in partita: senza, i fotogrammi si accodano alla GPU e la pagina va a scatti
  // da 30-40 ms che nel gioco non esistono
  const live = await openStage({ flags: ['--window-size=1280,720'] });
  try { await sliceTimes(live, sleep, { at, before: OFF ? LOOK_OFF : '', size: SIZE, only: ONLY.filter((o) => o !== 'tempi') }); } catch (error) { errors.push(error.stack || String(error)); }
  await live.close();
}
console.log('cartella:', OUT);
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
