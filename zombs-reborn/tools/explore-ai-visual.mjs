// Verifica a vista di esplorazione, obiettivi, Sopravvivenza e AI anti-kite a 1280×720, dal gioco vero: controlla
// le sovrapposizioni dell'HUD (freccia compresa) e misura il tempo per fotogramma. Non serve la build.
// Uso: node tools/explore-ai-visual.mjs <cartella> [scena,…]   (scene: chiavi di SCENES, `duo`, `tempi`)
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { errors, openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';
import { FIELD, OVERLAPS, frameTimes } from './explore-ai-lib.mjs';

const { EXPEDITIONS } = await import('../src/data/config.js');
const OUT = process.argv[2] || join(tmpdir(), 'explore-ai-visual');
const ONLY = process.argv[3]?.split(',');
mkdirSync(OUT, { recursive: true });
const clashes = [];
const born = Date.now();
const clock = () => `${((Date.now() - born) / 1000).toFixed(0)}s`;
const save = (name, data) => writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
const stage = await openStage();

async function shoot(page, name, note = '') {
  save(name, await page.shot());
  const { out } = await page.run(OVERLAPS);
  if (out.length) clashes.push(`${name}: ${out.join(', ')}`);
  console.log(clock().padStart(4), `${name}.png`, note, out.length ? `SOVRAPPOSTI ${out.join(', ')}` : '');
}

// Sprite e caratteri si caricano a tempo reale: si aspetta, poi si riprende l'orologio fermo
async function settle(page, ticks = 20) {
  await page.step(5);
  await page.run('await document.fonts.ready;');
  await sleep(900);
  await page.step(ticks);
}

const at = (zone, extra = {}) => (g) => {
  Object.assign(g, { currentZone: zone, discoveredPortals: [...new Set(['lightshire', zone])], bestiary: zone === 'lightshire' ? {} : { ratkin_king: 1 }, ...extra });
};
const move = (page, x, y) => page.run(`const g = window.__game; Object.assign(g.hero, { x: ${x}, y: ${y} }); Object.assign(g.camera, { x: ${x}, y: ${y} });`);
const map = (page) => page.run("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));");
const calm = (page) => page.run('const g = window.__game; g.mobs = []; g.packs = []; g.zoneEvent = null; g.mobGrid.rebuild([]);');

async function survival(page) {
  await page.play('archer', { level: 12, tweak: at('lightshire') });
  await calm(page);
  await settle(page);
  for (const [tag, value] of [['99', 99.8], ['100', 100]]) {
    await page.run(`window.__game.survival = ${value}; window.__game.emitHud();
      document.getElementById('survival-pill').dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));`);
    await page.step(2);
    await shoot(page, `01-sopravvivenza-${tag}`, await page.run("return document.getElementById('survival-pill').innerText.replace(/\\s+/g, ' ');"));
  }
}

// Freccia vuota (allenamento), piena (tana), piena verso un varco: tracker e mappa dicono la stessa cosa
async function tracker(page, tag, level, zone, [x, y], extra) {
  await page.play('warrior', { level, tweak: at(zone, extra) });
  await calm(page);
  await move(page, x, y);
  await settle(page, 40);
  const text = await page.run("return document.getElementById('quest-tracker').innerText.replace(/\\s+/g, ' ');");
  await shoot(page, `02-tracker-${tag}`, text);
  await map(page);
  await page.step(30);
  await shoot(page, `02-tracker-${tag}-mappa`);
}

// Un eroe nuovo cammina: nebbia iniziale, a metà e regione completa col Boss nel Bestiario
async function fog(page, reduced) {
  const tag = `03-nebbia${reduced ? '-ridotti' : ''}`;
  await page.play('archer', { level: 6, reduced, tweak: at('lightshire') });
  await calm(page);
  await settle(page);
  await map(page);
  await page.step(40);
  await shoot(page, `${tag}-1-inizio`);
  for (const [x, y] of [[1440, 1950], [1560, 1700], [1800, 1500], [2050, 1300]]) { await move(page, x, y); await page.step(2); }
  await page.step(40);
  const seen = await page.run("const c = window.__game.explored.lightshire; return Math.round(100 * c.reduce((a, b) => a + b, 0) / c.length);");
  await shoot(page, `${tag}-2-parziale`, `svelato ${seen}%`);
  await map(page);
  await page.step(10);
  await shoot(page, `${tag}-3-minimappa`);
}

async function expedition(page) {
  await page.play('archer', { level: 60 });
  await page.run("const { enterDungeon } = await import('/src/game/DungeonSystem.js'); if (enterDungeon(window.__game, 'crypt') === false) throw new Error('ingresso rifiutato'); window.__game.panel = null;");
  const safe = () => page.run('const g = window.__game; g.hero.hp = g.hero.stats.maxHp; g.hero.attackTarget = null;');
  const parts = () => page.run('return `parti viste ${window.__game.dungeonSeen.parts.size}`;');
  await settle(page);
  await shoot(page, '04-spedizione-1-ingresso', await parts());
  await move(page, 1440, 2330);
  await settle(page, 10);
  await safe();
  await shoot(page, '04-spedizione-2-corridoio', await parts());
  // Fino in fondo a piedi; poi la barriera si apre e la Sala del Boss si svela
  await page.run('const g = window.__game; g.mobs = g.mobs.filter((m) => m.def.isBoss); g.mobGrid.rebuild(g.mobs);');
  for (const y of [2030, 1730, 1330]) { await move(page, 1440, y); await page.step(10); }
  await page.run('window.__game.dungeon.open = true;');
  await move(page, 1440, 1060);
  await settle(page, 10);
  await safe();
  await shoot(page, '04-spedizione-3-boss', await parts());
}

// Cariche allargate: nascita, metà, fine del preavviso e scatto, più lo scatto a schermo intero
async function dash(page, { id, width, zone, x, y, reduced = false }) {
  const tag = `05-carica-${id}${reduced ? '-ridotti' : ''}`;
  await page.play('archer', { level: 20, reduced, tweak: at(zone) });
  await page.run(`${FIELD} field(['${id}'], ${x}, ${y}, 14); orbit();`);
  await settle(page, 1);
  const cells = [];
  for (const share of [0.05, 0.5, 0.92]) {
    const found = await page.run(`${FIELD} until(() => { const t = g.mobs[0].telegraph; return t?.lunge && t.width === ${width} && grown(t) >= ${share}; }, 25, 'carica da ${width} px');
      const t = g.mobs[0].telegraph; return [t.width, Math.round(t.length)];`);
    const clip = { x: 290, y: 80, width: 700, height: 500 };
    cells.push([`${Math.round(share * 100)}% del preavviso • ${found[0]}×${found[1]} px`, await page.shot(clip)]);
    if (share === 0.5) await shoot(page, tag, `larghezza ${found[0]} px, lunghezza ${found[1]} px`);
    if (share === 0.92) {
      await page.run(`${FIELD} until(() => g.mobs[0].lunge, 1, 'scatto'); window.__step(5);`);
      cells.push(['Scatto', await page.shot(clip)]);
    }
  }
  save(`${tag}-tavola`, await page.contact(`Carica contro chi gira in tondo • ${id}, ${width} px`, cells, { cols: 2, width: 700, ratio: 500 / 700 }));
}

async function caster(page, { id, zone, x, y, types = [id], level = 16 }) {
  await page.play('archer', { level: 20, tweak: at(zone) });
  await page.run(`${FIELD} field(${JSON.stringify(types)}, ${x}, ${y}, ${level}); orbit();`);
  await settle(page, 1);
  // Le due mosse del repertorio, a rotazione: dardo (o ventaglio) e zona sulla corsa
  for (const [name, test] of [['a-preavviso', 'm.telegraph?.shot && grown(m.telegraph) > 0.6'], ['b-dardi', 'g.shots.length'],
    [id === 'sun_priest' ? 'c-zona' : 'c-ventaglio', id === 'sun_priest' ? "m.kite > 1 && m.telegraph?.shape === 'circle' && grown(m.telegraph) > 0.6" : 'm.telegraph?.shot?.count === 3 && grown(m.telegraph) > 0.6']]) {
    await page.run(`${FIELD} until(() => g.mobs.some((m) => ${test}), 30, '${id} ${name}'); ${name === 'b-dardi' ? 'window.__step(14);' : ''}`);
    await shoot(page, `06-${id}-${name}`);
  }
}

// Uno dei Cultisti veri del Trono del Vuoto, rimasto solo nella sua sala
async function dungeonCaster(page) {
  await page.play('archer', { level: 80, tweak: (g) => { g.dungeonClears = Object.fromEntries(EXPEDITIONS.map((e) => [e.id, 1])); } });
  await page.run(`const { enterDungeon } = await import('/src/game/DungeonSystem.js'); if (enterDungeon(window.__game, 'throne') === false) throw new Error('ingresso rifiutato');
    ${FIELD} g.panel = null;
    window.__step(2);
    const m = g.mobs.find((x) => x.def.id === 'shadow_cultist');
    const { shape: s } = g.dungeon.layout.rooms.find((r) => r.id === m.room);
    Object.assign(m, { state: 'chase', hp: HUGE, maxHp: HUGE, x: s.radius ? s.x : s.x + s.w / 2, y: s.radius ? s.y : s.y + s.h / 2 });
    g.mobs = [m]; g.mobGrid.rebuild(g.mobs); orbit(130);`);
  await settle(page, 1);
  await page.run(`${FIELD} until(() => g.mobs[0].telegraph?.shot && grown(g.mobs[0].telegraph) > 0.6, 30, 'dardo in spedizione');`);
  await shoot(page, '06-cultista-spedizione', await page.run('return `dardi ${window.__game.mobs[0].telegraph.shot.count}`;'));
}

async function pack(page, reduced) {
  await page.play('archer', { level: 12, reduced, tweak: at('lightshire') });
  await page.run(`${FIELD} field(Array(8).fill('wolf'), 1900, 1250, 6); orbit();`);
  await settle(page, 1);
  // In otto, mai più di due preavvisi insieme: si conta su tutta la corsa
  const most = await page.run(`${FIELD} let most = 0; const count = () => g.mobs.filter((m) => m.telegraph).length;
    for (let i = 0; i < 900; i++) { g.update(1 / 60); most = Math.max(most, count()); }
    until(() => g.mobs.some((m) => m.telegraph && grown(m.telegraph) > 0.5), 20, 'carica del branco'); return most;`);
  if (most > 2) errors.push(`branco: ${most} preavvisi insieme`);
  await shoot(page, `07-branco${reduced ? '-ridotti' : ''}`, `massimo ${most} preavvisi insieme in 15 s`);
}

async function elite(page, reduced) {
  await page.play('archer', { level: 30, reduced, tweak: at('valscura', { bestiary: { ratkin_king: 1, ash_lord: 1 } }) });
  await page.run(`${FIELD} const { makeElite } = await import('/src/game/EliteSystem.js');
    g.difficulty = 'heroic';
    field(['bone_guardian', 'shadow_cultist'], 1440, 1700, 28, (d) => makeElite(d, ['swift'], DIFFICULTY_BY_ID.heroic)); orbit(200);`);
  await settle(page, 1);
  const tag = `08-elite${reduced ? '-ridotti' : ''}`;
  for (const [name, test] of reduced ? [['linea', "=== 'line'"]] : [['linea', "=== 'line'"], ['cerchio', "=== 'circle'"]]) {
    await page.run(`${FIELD} until(() => g.mobs.some((m) => m.telegraph?.shape ${test} && grown(m.telegraph) > 0.6), 40, 'Élite ${name}');`);
    await shoot(page, `${tag}-${name}`);
  }
}

// Arciere e Guerriero col server vero: nebbia condivisa, mosse contro l'Arciere, frecce verso compagno e meta
async function duo() {
  await openDuo(stage, save, ['archer', 'warrior'], async ({ pages, tick, game, heroes }) => {
    const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
    const { ENEMY_TYPES } = await import('../src/data/config.js');
    const [archer, warrior] = heroes.map((m) => m.hero);
    const both = async (name) => { for (const [i, who] of ['arciere', 'guerriero'].entries()) await shoot(pages[i], `09-duo-${name}-${who}`); };
    Object.assign(game, { nodes: [], packs: [], mobs: [], spawns: [] });
    game.nodeGrid.rebuild([]);
    const m = Object.assign(createMob(scaleToLevel(ENEMY_TYPES.sun_priest, 16), { alive: 1, spawn: { id: 'x', respawn: 99 } }, 1900, 1250), { state: 'chase', hp: 1e12, maxHp: 1e12 });
    game.mobs = [m];
    game.mobGrid.rebuild(game.mobs);
    Object.assign(archer, { x: 2130, y: 1250 });
    Object.assign(warrior, { x: 1700, y: 1480, swingCooldown: 1e9 });
    let keys = '';
    // I tasti partono dalla pagina dell'Arciere e attraversano la rete
    const run = async (test) => {
      for (let i = 0; i < 900; i++) {
        for (const h of [archer, warrior]) h.hp = h.stats.maxHp;
        Object.assign(m, { homeX: m.x, homeY: m.y });
        const gap = Math.hypot(archer.x - m.x, archer.y - m.y);
        const a = Math.atan2(archer.y - m.y, archer.x - m.x) + Math.PI / 2 + Math.max(-0.9, Math.min(0.9, (gap - 230) / 90));
        const next = `${Math.cos(a) > 0.38 ? 'd' : ''}${Math.cos(a) < -0.38 ? 'a' : ''}${Math.sin(a) > 0.38 ? 's' : ''}${Math.sin(a) < -0.38 ? 'w' : ''}`;
        const events = [...'wasd'].filter((k) => keys.includes(k) !== next.includes(k)).map((k) => [next.includes(k) ? 'keydown' : 'keyup', k]);
        if (events.length) await pages[0].run(`for (const [type, key] of ${JSON.stringify(events)}) window.dispatchEvent(new KeyboardEvent(type, { key }));`);
        keys = next;
        await tick(1);
        if (test()) return;
      }
      throw new Error('Duo: nessuna mossa contro l’Arciere');
    };
    await tick(20);
    await sleep(700);
    await run(() => m.kite > 1 && m.telegraph && m.telegraph.time < m.telegraph.windup * 0.4);
    await both('sacerdote');
    await pages[0].run("for (const key of 'wasd') window.dispatchEvent(new KeyboardEvent('keyup', { key }));");
    game.mobs = [];
    game.mobGrid.rebuild([]);
    Object.assign(warrior, { x: 700, y: 1700 });
    await tick(80);
    await both('lontani');
    for (const p of pages) await map(p);
    await tick(40);
    await both('mappa-condivisa');
  }, { port: 8796, options: { level: 12, tweak: at('lightshire') } });
}

const DUNES = { zone: 'deserto', x: 1700, y: 1350 };
const WOODS = { zone: 'lightshire', x: 1900, y: 1250 };
const SCENES = {
  sopravvivenza: [survival],
  tracker: [
    (p) => tracker(p, 'a-allenamento', 1, 'lightshire', [1440, 1950]),
    (p) => tracker(p, 'b-tana', 12, 'lightshire', [1440, 1950]),
    (p) => tracker(p, 'c-varco', 24, 'lightshire', [1440, 1950], { bestiary: { ratkin_king: 1 }, milestones: { done: { m_king: true }, claimed: { m_king: true }, seen: {} } }),
  ],
  nebbia: [(p) => fog(p, false), (p) => fog(p, true)],
  spedizione: [expedition],
  cariche: [
    (p) => dash(p, { id: 'dune_scorpion', width: 108, ...DUNES }), (p) => dash(p, { id: 'wolf', width: 92, ...WOODS }),
    (p) => dash(p, { id: 'dune_scorpion', width: 108, ...DUNES, reduced: true }),
  ],
  incantatori: [
    (p) => caster(p, { id: 'sun_priest', ...DUNES }), (p) => caster(p, { id: 'shadow_cultist', zone: 'valscura', x: 1440, y: 1700 }), dungeonCaster,
  ],
  branco: [(p) => pack(p, false), (p) => pack(p, true)],
  elite: [(p) => elite(p, false), (p) => elite(p, true)],
};

const wants = (name) => !ONLY || ONLY.includes(name);
try {
  const jobs = Object.entries(SCENES).filter(([name]) => wants(name)).flatMap(([name, list]) => list.map((scene) => async (page) => {
    try { await scene(page); } catch (error) {
      save(`errore-${name}`, await page.shot());
      errors.push(`${name}: ${error.message}`);
    }
  }));
  // Sei pagine insieme più le due del Duo, riusate: la seconda scena trova i moduli già in cache
  await Promise.all([wants('duo') && duo(), ...Array.from({ length: 6 }, async () => {
    if (!jobs.length) return;
    const page = await stage.page();
    while (jobs.length) await jobs.shift()(page);
  })]);
} catch (error) {
  errors.push(error.stack || String(error));
}
await stage.close();
// Da solo, a scatti finiti: nessun'altra pagina che rubi tempo. Senza vsync l'intervallo è il costo vero
if (wants('tempi')) {
  const live = await openStage({ flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--window-size=1280,720'] });
  try {
    const rows = await frameTimes(live, sleep);
    if (rows.some((r) => r.p99 >= 16.6 || r.gap >= 16.6)) errors.push('fotogramma oltre 16,6 ms');
  } catch (error) { errors.push(error.stack || String(error)); }
  await live.close();
}
console.log('sovrapposizioni:', clashes.length ? clashes : 'nessuna');
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length || clashes.length ? 1 : 0);
