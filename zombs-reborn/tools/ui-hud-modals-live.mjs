// Finestre di E2 in co-op col server vero, trascinamenti col mouse e tempi a finestre aperte
import { sleep, errors } from './skill-stage.mjs';
import { click, createRoom } from './ui-hud-shell.mjs';

const { createItem } = await import('../src/game/LootSystem.js');
const { getZone } = await import('../src/game/ZoneSystem.js');
const key = (page, k) => page.run(`window.dispatchEvent(new KeyboardEvent('keydown', { key: '${k}' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: '${k}' }));`);
const settle = async (page, n = 12) => { for (let i = 0; i < n; i++) { await page.step(3); await sleep(45); } };

async function started(page) {
  const act = await createRoom(page, { friends: 2, ready: true, activity: 'campaign' });
  await click(page, '[data-action="cready"]');
  for (let i = 0; i < 200 && !act.room.sim; i++) { await page.step(1); await sleep(50); }
  if (!act.room.sim) throw new Error('la partita non è partita');
  const { game } = act.room.sim;
  const { stash } = getZone(game);
  const hold = setInterval(() => { game.mobs = game.mobs.filter((m) => m.def.dummy); game.packs = []; [...game.party.members.values()].forEach((m, i) => Object.assign(m.hero, { x: stash.x + 40 + i * 30, y: stash.y + 40, hp: m.hero.stats.maxHp })); }, 8);
  hold.unref();
  await settle(page, 24);
  await page.run("document.getElementById('game-canvas').style.visibility = 'hidden'; document.getElementById('event-banner')?.classList.remove('show');");
  return { ...act, game, stop: () => clearInterval(hold) };
}

export const MODALS_COOP = {
  'e2-coop-stanza': async (page) => { await createRoom(page, { friends: 1 }); await click(page, '#coop-lobby [data-action="role"]'); await settle(page, 6); },
  'e2-coop-scheda': async (page) => { const act = await started(page); await key(page, 'c'); await settle(page); return act.stop; },
  // Da compagno il teletrasporto è spento: la guida passa a un altro
  'e2-coop-mondo': async (page) => {
    const act = await started(page);
    act.room.setLeader([...act.room.members.keys()][1]);
    await key(page, 'n');
    await settle(page);
    return act.stop;
  },
  'e2-coop-riepilogo': async (page) => {
    const act = await started(page);
    const ctx = act.game.party.members.get([...act.room.members.keys()][0]);
    const items = ['legendary', 'epic', 'rare'].map((rarity, i) => createItem(act.game, { slot: ['weapon', 'helm', 'ring'][i], rarity, level: 60 }));
    ctx.out.items.push(...items.map((item) => ({ item, salvaged: false })));
    ctx.out.summary = { won: true, id: 'crypt', name: 'Cripta del Sapiente', mastery: true, stats: { time: 140, ratio: 1, perfectDodges: 4, parries: 5, breaks: 2, interrupts: 3, avoided: 2400 }, totals: { gold: 1200, fragments: 60, xp: 5200, sigils: 4 }, drops: items.map((item) => ({ item, gold: 0, fragments: 0, salvaged: false, upgrade: false })), cause: null };
    await settle(page);
    await click(page, '#summary-modal [data-action="sumsel"]');
    await settle(page, 4);
    return act.stop;
  },
  'e2-coop-squadra': async (page) => {
    const act = await started(page);
    const owners = [...act.room.members.keys()];
    ['legendary', 'epic', 'rare', 'common'].forEach((rarity, i) => act.room.stash.items.push({ eid: `t${i}`, owner: owners[i % owners.length], item: createItem(act.game, { slot: ['weapon', 'helm', 'armor', 'ring'][i], rarity, level: 60 }) }));
    act.room.stash.publish();
    await key(page, 'c');
    await settle(page);
    await click(page, '#role-panel [data-action="stash"]');
    await click(page, '#stash-panel [data-action="sttab"][data-arg="team"]');
    await click(page, '#stash-panel [data-action="stsel"]');
    await settle(page, 6);
    return act.stop;
  },
};

// Trascina col mouse vero da un selettore a un altro; a metà gesto controlla la copia e l'evidenziazione
async function drag(page, from, to) {
  const at = (selector) => page.run(`const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];`);
  await at(from);
  await at(to);
  const a = await at(from);
  const b = await at(to);
  if (!a || !b) throw new Error(`manca ${a ? to : from}`);
  await page.mouse('mouseMoved', ...a);
  await page.mouse('mousePressed', ...a, true);
  for (let i = 1; i <= 8; i++) { await page.mouse('mouseMoved', a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8, true); await page.step(1); }
  // Ai bordi la scheda scorre da sola: il puntatore segue il bersaglio, come farebbe una mano
  for (let i = 0; i < 6; i++) { const c = await at(to); if (Math.hypot(c[0] - b[0], c[1] - b[1]) < 1) break; b.splice(0, 2, ...c); await page.mouse('mouseMoved', ...b, true); await page.step(2); }
  const mid = await page.run("const g = document.querySelector('.drag-ghost'); return { copia: Boolean(g), over: Boolean(document.querySelector('.drag-over')), tip: getComputedStyle(document.getElementById('ui-tooltip')).display };");
  await page.mouse('mouseReleased', ...b);
  await page.step(4);
  await sleep(60);
  return mid;
}

export async function dragCheck(stage) {
  const page = await stage.page();
  await page.play('warrior', { level: 60 });
  await page.run(`const g = window.__game; const { createItem } = await import('/src/game/LootSystem.js'); const { getZone } = await import('/src/game/ZoneSystem.js'); const s = getZone(g).stash;
    g.zoneEventsOn = false; g.auto.enabled = false; g.inventory.length = 0; for (const slot of ['weapon', 'helm', 'armor']) g.inventory.push(createItem(g, { slot, rarity: 'epic', level: 50 }));
    window.__each = (x) => { x.mobs = []; Object.assign(x.hero, { x: s.x + 40, y: s.y + 30, hp: x.hero.stats.maxHp }); }; g.panel = 'role'; g.emitHud();`);
  await page.step(10);
  const state = () => page.run("const g = window.__game; const { readStash } = await import('/src/game/StashSystem.js'); return { arma: g.equipped.weapon?.uid, zaino: g.inventory.map((i) => i.uid), baule: readStash().items.length, barra: g.equippedSkills, combo: g.skillCombos };");
  const check = async (label, from, to, expected) => {
    const before = await state();
    const mid = await drag(page, from, to);
    const after = await state();
    const ok = mid.copia && mid.over && mid.tip === 'none' && expected(before, after);
    console.log(ok ? 'ok ' : 'NO ', label, JSON.stringify(mid));
    if (!ok) errors.push(`trascinamento: ${label} ${JSON.stringify([mid, before, after])}`);
  };
  await click(page, '#role-panel [data-action="tab"][data-arg="gear"]');
  await check('Zaino → Equip', '#role-panel [data-drop="bag"] [data-drag^="bag:"]', '#role-panel [data-drop="equip:weapon"]', (a, b) => b.arma === a.zaino[0]);
  await check('Equip → Zaino', '#role-panel [data-drag="equip:weapon"]', '#role-panel [data-drop="bag"] .item-slot.empty', (a, b) => !b.arma && b.zaino.includes(a.arma));
  await click(page, '#role-panel [data-action="tab"][data-arg="skills"]');
  await check('Skill → posto della scheda', '#role-panel .skill-chip.mounted[data-drag^="skill:"]', '#role-panel [data-drop="slot:4"]', (a, b) => JSON.stringify(a.barra) !== JSON.stringify(b.barra));
  await check('Skill → barra HUD', '#role-panel .skill-chip.mounted[data-drag^="skill:"]', '#skill-bar [data-drop="slot:2"]', (a, b) => JSON.stringify(a.barra) !== JSON.stringify(b.barra));
  await check('Skill → Combo', '#role-panel .combo-section .skill-chip[data-drag^="skill:"]', '#role-panel [data-drop="combo:0"]', (a, b) => b.combo[0].length === a.combo[0].length + 1);
  await check('Skill → Combo HUD', '#role-panel .combo-section .skill-chip:nth-child(2)', '#combo-0', (a, b) => b.combo[0].length === a.combo[0].length + 1);
  await check('Passo → via', '#role-panel [data-drag^="step:0:"]', '#role-panel [data-drop="remove"]', (a, b) => b.combo[0].length === a.combo[0].length - 1);
  await click(page, '#role-panel [data-action="stash"]');
  await check('Zaino → Baule', '#stash-panel [data-drag^="bag:"]', '#stash-panel [data-drop="stash"] .item-slot', (a, b) => b.baule === a.baule + 1);
  await check('Baule → Zaino', '#stash-panel [data-drag^="stash:"]', '#stash-panel [data-drop="bag"] .item-slot.empty', (a, b) => b.baule === a.baule - 1);
}

// Lavoro per fotogramma in partita a orologio vero, con e senza finestre
export async function modalTimes(stage, sizes) {
  const rows = [];
  const page = await stage.page();
  await page.play('warrior', { level: 60, live: true });
  await page.run(`const g = window.__game; const { createItem } = await import('/src/game/LootSystem.js'); g.zoneEventsOn = false; g.auto.enabled = false; g.inventory.length = 0;
    for (let i = 0; i < 40; i++) g.inventory.push(createItem(g, { rarity: ['common', 'rare', 'epic', 'legendary'][i % 4], level: 60 }));
    window.__each = (x) => { x.gold += 1; x.hero.hp = x.hero.stats.maxHp * (0.6 + 0.3 * Math.sin(performance.now() / 300)); x.mobs = x.mobs.filter((m) => m.def.dummy); };`);
  const show = { nessuna: "g.panel = null;", equip: "g.panel = 'role';", tooltip: "g.panel = 'role'; g.emitHud(); document.querySelector('#role-panel .inv-grid .item-slot:nth-child(4)').dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));", mappa: "g.mapTab = 'zone'; g.panel = 'map';", mondo: "g.mapTab = 'travel'; g.panel = 'map';" };
  for (const [w, h] of sizes) {
    await page.size(w, h);
    await page.run('window.dispatchEvent(new Event("resize"));');
    await sleep(1200);
    for (const [name, state] of Object.entries(show)) {
      await page.run(`const g = window.__game; ${state} g.emitHud();`);
      await sleep(700);
      await page.run('window.__frames.length = 0;');
      const from = await page.metrics();
      await sleep(4000);
      const to = await page.metrics();
      const frames = await page.run('return window.__frames;');
      const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
      const per = (k) => ((to[k] - from[k]) * 1000) / frames.length;
      const work = frames.map((f) => f[1]);
      const gaps = frames.slice(1).map(([t], i) => t - frames[i][0]);
      const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)];
      const row = { finestra: name, altezza: h, fotogrammi: frames.length, lavoro: mean(work), lavoro99: p99(work), intervallo: mean(gaps), intervallo99: p99(gaps), stile: per('RecalcStyleDuration'), layout: per('LayoutDuration'), attivita: per('TaskDuration') };
      for (const k of Object.keys(row)) if (typeof row[k] === 'number') row[k] = Math.round(row[k] * 100) / 100;
      rows.push(row);
      console.log(JSON.stringify(row));
    }
  }
  return rows;
}
