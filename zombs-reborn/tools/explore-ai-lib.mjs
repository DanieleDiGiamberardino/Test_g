// Aiuti di explore-ai-visual.mjs: codice che gira nella pagina, controllo dell'HUD e tempo per fotogramma

// Nemici veri (AI, ricariche e preavvisi del gioco) contro un eroe che corre in tondo coi tasti, come chi gioca
export const FIELD = `const g = window.__game;
  const { createMob, scaleToLevel } = await import('/src/game/SpawnSystem.js');
  const { ENEMY_TYPES, DIFFICULTY_BY_ID, ZONES } = await import('/src/data/config.js');
  const HUGE = 1e12;
  const field = (types, x, y, level, change = (d) => d) => {
    Object.assign(g, { nodes: [], packs: [], drops: [], floatingTexts: [], zoneEvent: null });
    g.nodeGrid.rebuild([]);
    const pack = { spawn: { id: 'x', respawn: 99 }, alive: types.length };
    g.mobs = types.map((t, i) => Object.assign(createMob(change(scaleToLevel(ENEMY_TYPES[t], level)), pack, x + (i % 4) * 44, y + Math.floor(i / 4) * 50), { state: 'chase', hp: HUGE, maxHp: HUGE }));
    g.mobGrid.rebuild(g.mobs);
    g.auto.enabled = false;
  };
  const orbit = (ring = 230) => {
    Object.assign(g.hero, { x: g.mobs[0].x + ring, y: g.mobs[0].y, track: null });
    Object.assign(g.camera, { x: g.hero.x, y: g.hero.y });
    window.__each = (game) => {
      const { hero, mobs } = game;
      const c = mobs[0];
      hero.hp = hero.stats.maxHp;
      const gap = Math.hypot(hero.x - c.x, hero.y - c.y);
      const a = Math.atan2(hero.y - c.y, hero.x - c.x) + Math.PI / 2 + Math.max(-0.9, Math.min(0.9, (gap - ring) / 90));
      game.keys = { d: Math.cos(a) > 0.38, a: Math.cos(a) < -0.38, s: Math.sin(a) > 0.38, w: Math.sin(a) < -0.38 };
      for (const m of mobs) Object.assign(m, { homeX: m.x, homeY: m.y });
    };
  };
  // Passi veri della simulazione, senza disegnarli: si disegna solo il fotogramma dello scatto
  const until = (test, seconds, what) => {
    for (let i = 0; i < seconds * 60; i++) { g.update(1 / 60); if (test()) return window.__step(1); }
    throw new Error('mai visto: ' + what);
  };
  // Quota di preavviso già trascorsa
  const grown = (t) => 1 - t.time / t.windup;`;

// Riquadri HUD che si toccano, escono dallo schermo o coprono la freccia della Campagna (disegnata nel canvas)
export const OVERLAPS = `const ids = ['hero-panel', 'survival-pill', 'quest-tracker', 'toast-stack', 'side-column', 'coop-pill', 'coop-allies', 'loot-feed',
    'boss-bar', 'dungeon-hud', 'death-note', 'buff-bar', 'action-bar', 'menu-bar', 'map-panel'];
  const g = window.__game;
  const map = document.querySelector('#map-panel:not(.hidden)');
  const boxes = ids.filter((id) => !map || id === 'map-panel').map((id) => [id, document.getElementById(id)])
    .filter(([, el]) => el && !el.closest('.hidden')).map(([id, el]) => [id, el.getBoundingClientRect()])
    .filter(([, r]) => r.width > 1 && r.height > 1);
  if (g && !map) {
    const { drawObjectiveArrow } = await import('/src/game/render/ObjectiveArrow.js');
    let at = null;
    const ctx = new Proxy({}, { get: (_, k) => (k === 'translate' ? (x, y) => { at ||= { x, y }; } : () => {}), set: () => true });
    drawObjectiveArrow(ctx, g, g.camera.x - innerWidth / 2, g.camera.y - innerHeight / 2, innerWidth, innerHeight, 0, true);
    if (at) boxes.push(['freccia', { left: at.x - 22, right: at.x + 22, top: at.y - 20, bottom: at.y + 36 }]);
  }
  const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, p] = boxes[i], [b, q] = boxes[j];
    // I buff stanno dentro la barra delle azioni
    if (a === 'buff-bar' && b === 'action-bar') continue;
    if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(a + '×' + b);
  }
  for (const [id, r] of boxes) if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(id + ' fuori schermo');
  return { out, seen: boxes.map(([id]) => id) };`;

const rank = (list, q) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * q))];
const ms = (v) => `${v.toFixed(1)} ms`;

// 8 nemici in fuga continua, a orologio vero: lavoro di ogni fotogramma (simulazione, disegno, HUD) e distanza
// tra un fotogramma e il successivo, che comprende anche il raster di Chrome
export async function frameTimes(stage, sleep, { seconds = 6 } = {}) {
  const page = await stage.page();
  await page.play('archer', { live: true, level: 30, tweak: (g) => { g.bestiary = { ratkin_king: 1, ash_lord: 1 }; } });
  await page.run(`${FIELD} field(['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'], 1440, 1100, 20); orbit();`);
  await sleep(2500);
  const rows = [];
  for (const [name, open] of [['mappa chiusa', false], ['mappa aperta', true]]) {
    await page.run(`const g = window.__game; if ((g.panel === 'map') !== ${open}) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));`);
    await sleep(800);
    await page.run('window.__frames.length = 0;');
    await sleep(seconds * 1000);
    const { frames, mobs, panel } = await page.run("return { frames: window.__frames, mobs: window.__game.mobs.filter((m) => !m.dead).length, panel: window.__game.panel };");
    if (mobs !== 8 || (panel === 'map') !== open) throw new Error(`misura non valida: ${mobs} mob, pannello ${panel}`);
    const work = frames.map(([, w]) => w);
    const gaps = frames.slice(1).map(([t], i) => t - frames[i][0]);
    const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
    rows.push({ name, frames: frames.length, work: mean(work), p99: rank(work, 0.99), max: Math.max(...work), gap: mean(gaps), gap99: rank(gaps, 0.99) });
  }
  const gpu = await page.run("const gl = document.createElement('canvas').getContext('webgl'); return gl ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER) : 'nessuna';");
  console.log(`tempo per fotogramma, 8 mob, 1280×720 (${gpu})`);
  for (const r of rows) console.log(`  ${r.name}: lavoro ${ms(r.work)} medio, ${ms(r.p99)} p99, ${ms(r.max)} massimo • tra fotogrammi ${ms(r.gap)} medio, ${ms(r.gap99)} p99 (${r.frames} fotogrammi)`);
  return rows;
}
