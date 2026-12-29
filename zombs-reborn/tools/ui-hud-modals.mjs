// Finestre interne di gioco (Blocco E2): fotografate senza il Canvas, per confrontarle pixel per pixel
import { click } from './ui-hud-shell.mjs';

const START = `const g = window.__game; const { createItem } = await import('/src/game/LootSystem.js');
  document.getElementById('game-canvas').style.visibility = 'hidden';
  window.__random(); g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false; g.gold = 90000; g.fragments = 4000;
  const S = ['weapon', 'helm', 'armor', 'pants', 'boots', 'ring'], R = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  g.inventory.length = 0;
  for (let i = 0; i < 24; i++) g.inventory.push(createItem(g, { slot: S[i % 6], rarity: R[(i + Math.floor(i / 6)) % 5], level: [5, 14, 30, 45, 60][i % 5] }));
  window.__each = (x) => { x.mobs = []; x.toasts.length = 0; x.lootFeed.entries.length = 0; Object.assign(x.hero, { x: 1440, y: 1500, hp: x.hero.stats.maxHp, mana: x.hero.stats.maxMana }); };`;
const HIDE = `for (const id of ['left-column', 'side-column', 'bottom-dock', 'boss-bar', 'loot-feed', 'death-note', 'event-banner']) { const el = document.getElementById(id); if (el) el.style.visibility = 'hidden'; }`;

const open = (state, after = null) => async (page) => {
  await page.play('warrior', { level: 60 });
  await page.run(`${START} ${HIDE} ${state} g.emitHud();`);
  await page.step(10);
  if (after) await after(page);
  await page.run(HIDE);
};
const tab = (id, more) => open("g.panel = 'role';", async (page) => { await click(page, `#role-panel [data-action="tab"][data-arg="${id}"]`); await more?.(page); });
const camp = (id) => open(`g.camp.sigils = 40; g.campTab = '${id}'; g.panel = 'camp';`);

export const MODALS = {
  'e2-equip': tab('gear'),
  'e2-guardaroba': tab('gear', (p) => click(p, '[data-action="wopen"]')),
  'e2-skill': tab('skills'),
  'e2-enhance': tab('enhance'),
  'e2-talenti': tab('talents'),
  'e2-stelle': tab('stars'),
  'e2-oggetto': tab('gear', async (p) => { await p.run("const g = window.__game; document.querySelector('[data-action=\"select\"][data-arg=\"' + g.inventory[4].uid + '\"]').click();"); }),
  'e2-statistiche': open("g.panel = 'role'; g.setOverlay({ type: 'stats', stat: null });"),
  'e2-baule': open("g.panel = 'stash';", async (p) => { await p.run("const g = window.__game; const { getZone } = await import('/src/game/ZoneSystem.js'); const s = getZone(g).stash; const each = window.__each; window.__each = (x) => { each(x); Object.assign(x.hero, { x: s.x + 40, y: s.y + 30 }); }; Object.assign(g.hero, { x: s.x + 40, y: s.y + 30 }); g.panel = 'stash'; g.emitHud();"); await p.step(5); }),
  'e2-falo': camp('fire'), 'e2-forgia': camp('forge'), 'e2-bacheca': camp('board'), 'e2-altare': camp('altar'), 'e2-stalla': camp('stable'),
  'e2-mappa': open("g.mapTab = 'zone'; g.panel = 'map';"),
  'e2-mondo': open("g.mapTab = 'travel'; g.panel = 'map';"),
  'e2-spedizioni': open("g.panel = 'dungeon';"),
  'e2-diario': open("g.panel = 'quest';"),
  'e2-taglie': open("g.panel = 'quest';", (p) => click(p, '[data-action="qtab"][data-arg="bounties"]')),
  'e2-bestiario': open("g.panel = 'quest';", (p) => click(p, '[data-action="qtab"][data-arg="bestiary"]')),
  'e2-riepilogo': open(`g.summarySeq += 1; const drops = g.inventory.slice(0, 9).map((item) => ({ item, gold: 0, fragments: 0, salvaged: false, upgrade: item.rarity === 'legendary' }));
    g.dungeonSummary = { seq: g.summarySeq, won: true, id: 'crypt', name: 'Cripta del Sapiente', mastery: true, stats: { time: 100, ratio: 0.9, perfectDodges: 2, parries: 3, breaks: 1, interrupts: 1, avoided: 900 }, totals: { gold: 900, fragments: 40, xp: 3000, sigils: 0 }, drops, cause: null };`),
  'e2-tooltip': tab('talents', async (p) => { await p.run("document.querySelector('#role-panel [data-tip]').dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));"); }),
};
