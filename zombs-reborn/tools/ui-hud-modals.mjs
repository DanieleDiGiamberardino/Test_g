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

const open = (state, after = null, { reduced = false, level = 60, classId = 'warrior' } = {}) => async (page) => {
  await page.play(classId, { level, reduced });
  await page.run(`${START} ${HIDE} ${state} g.emitHud();`);
  await page.step(10);
  if (after) await after(page);
  await page.run(HIDE);
};
const tab = (id, more, { state = '', ...options } = {}) => open(`${state} g.panel = 'role';`, async (page) => { await click(page, `#role-panel [data-action="tab"][data-arg="${id}"]`); await more?.(page); }, options);
// Fuori dal villaggio il Campo si chiude da solo
const atCamp = "const { getZone: zoneOf } = await import('/src/game/ZoneSystem.js'); const v = zoneOf(g).village; const keep = window.__each; window.__each = (x) => { keep(x); Object.assign(x.hero, { x: v.x, y: v.y }); }; Object.assign(g.hero, { x: v.x, y: v.y });";
const camp = (id, more = null, state = '', options = {}) => open(`${atCamp} g.camp.sigils = 40; ${state} g.campTab = '${id}'; g.panel = 'camp';`, more, options);
// Il puntatore sopra un elemento: apre il suo tooltip, se ne ha uno
const hover = (selector) => async (page) => { await page.run(`const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('manca'); el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));`); await page.step(2); };
// Zaino con un pezzo per caso in testa: Comune, Leggendario, Set con quattro affissi, Reliquia, bloccato
const CASES = `const { rollRelicDrop } = await import('/src/game/RelicSystem.js'); const { stampClass } = await import('/src/game/ClassLoot.js');
  const put = (o) => { const it = createItem(g, o); stampClass(g, it, { own: true }); g.inventory.unshift(it); return it; };
  g.equipped.relic = rollRelicDrop(g, 'boss', 1); g.inventory.unshift(rollRelicDrop(g, 'boss', 1)); g.toasts.length = 0;
  put({ slot: 'ring', rarity: 'epic', level: 60 }).locked = true;
  put({ setId: 'sage', level: 60, fromDungeon: true }); put({ slot: 'weapon', rarity: 'legendary', level: 60 }); put({ slot: 'helm', rarity: 'common', level: 5 });`;
const bagItem = (n, state = CASES, options = {}) => tab('gear', hover(`#role-panel .inv-grid .item-slot:nth-child(${n})`), { state, ...options });
const pick = (n) => (page) => click(page, `#role-panel .inv-grid .item-slot:nth-child(${n})`);
const atStash = "const { getZone } = await import('/src/game/ZoneSystem.js'); const s = getZone(g).stash; const each = window.__each; window.__each = (x) => { each(x); Object.assign(x.hero, { x: s.x + 40, y: s.y + 30 }); }; Object.assign(g.hero, { x: s.x + 40, y: s.y + 30 });";
const lost = `g.summarySeq += 1; g.dungeonSummary = { seq: g.summarySeq, won: false, id: 'crypt', name: 'Cripta del Sapiente', mastery: false, stats: { time: 88, ratio: 0.4, perfectDodges: 0, parries: 1, breaks: 0, interrupts: 0, avoided: 120 }, totals: { gold: 0, fragments: 0, xp: 300, sigils: 0 }, drops: [], cause: { reason: 'MORTE', hit: { label: 'Schianto Funebre', damage: 18200 }, cp: 9000, safeCp: 14000, wasAfk: true, sack: true } };`;

const won = `g.summarySeq += 1; const drops = g.inventory.slice(0, 9).map((item) => ({ item, gold: 0, fragments: 0, salvaged: false, upgrade: item.rarity === 'legendary' }));
    g.dungeonSummary = { seq: g.summarySeq, won: true, id: 'crypt', name: 'Cripta del Sapiente', mastery: true, stats: { time: 100, ratio: 0.9, perfectDodges: 2, parries: 3, breaks: 1, interrupts: 1, avoided: 900 }, totals: { gold: 900, fragments: 40, xp: 3000, sigils: 0 }, drops, cause: null };`;
const ALTAR = `${CASES} g.camp.stations.altar = 3;`;

// Meta della Campagna nella regione accanto: si accende il varco, col suo respiro
const GOAL = `const { MILESTONES } = await import('/src/data/milestones.js'); for (const m of MILESTONES) g.milestones.claimed[m.id] = true;
    const next = MILESTONES[1].id; delete g.milestones.claimed[next]; delete g.milestones.done[next]; g.fogOn = false; g.mapTab = 'zone'; g.panel = 'map';`;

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
  'e2-riepilogo': open(won),
  'e2-tooltip': tab('talents', async (p) => { await p.run("document.querySelector('#role-panel [data-tip]').dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));"); }),
  'e2-selezione': tab('gear', (p) => click(p, '[data-action="ballstart"]'), { state: CASES }),
  'e2-castoni': tab('gear', null, { state: CASES }),
  'e2-stelle-chiuse': tab('gear', null, { level: 12 }),
  'e2-statistica': open("g.panel = 'role'; g.setOverlay({ type: 'stats', stat: 'crit' });"),
  'e2-comune': tab('gear', pick(1), { state: CASES }),
  'e2-set': tab('gear', pick(3), { state: CASES }),
  'e2-riforgia': tab('gear', async (p) => { await p.run('const g = window.__game; const i = g.inventory[1]; i.reforge = { index: 0, count: 1, pending: { ...i.affixes[1] } };'); await pick(2)(p); }, { state: CASES }),
  'e2-tip-comune': bagItem(1), 'e2-tip-leggendario': bagItem(2), 'e2-tip-set': bagItem(3), 'e2-tip-reliquia': bagItem(5),
  'e2-tip-indossato': tab('gear', hover('#role-panel .paperdoll .item-slot')),
  'e2-tip-ultimo': bagItem(24, ''),
  'e2-tip-skill': tab('skills', hover('#role-panel .skill-chip')),
  'e2-tip-buff': tab('skills', async (p) => { await p.run("const { applyBuff } = await import('/src/game/BuffSystem.js'); applyBuff(window.__game, 'warcry', { duration: 9, stacks: 1 }); window.__game.emitHud();"); await hover('#buff-bar [data-tip]')(p); }),
  'e2-mago-skill': tab('skills', null, { classId: 'mage' }),
  'e2-ridotti-equip': tab('gear', null, { reduced: true, state: CASES }),
  'e2-ridotti-enhance': tab('enhance', null, { reduced: true, state: `${CASES} g.enhance.weapon = 4; g.enhance.helm = 9;` }),
  'e2-risveglio': tab('enhance', null, { state: `${CASES} g.enhance.weapon = 4; g.enhance.helm = 9;` }),
  'e2-ridotti-oggetto': tab('gear', pick(2), { reduced: true, state: CASES }),
  'e2-baule-pieno': open(`${CASES} const { depositItem } = await import('/src/game/StashSystem.js'); ${atStash} for (const i of g.inventory.filter((x) => !x.locked).slice(4, 14)) depositItem(g, i.uid); g.panel = 'stash';`, async (p) => { await p.step(5); await click(p, '#stash-panel .item-slot:not(.empty)'); }),
  'e2-guardaroba-elmo': tab('gear', async (p) => { await click(p, '[data-action="wopen"]'); await click(p, '[data-action="wslot"][data-arg="helm"]'); }),
  'e2-forgia-enhance': camp('forge', (p) => click(p, '[data-action="forgetab"][data-arg="enhance"]')),
  'e2-bacheca-cassa': open(`${atCamp} g.camp.sigils = 40; g.bounties.points = 900; g.campTab = 'board'; g.panel = 'camp';`),
  'e2-sconfitta': open(lost),
  'e2-spedizione-team': open("g.panel = 'dungeon';", (p) => click(p, '[data-action="dtab"][data-arg="team"]')),
  'e2-spedizione-set': open("g.panel = 'dungeon';", async (p) => { await click(p, '#dungeon-panel [data-action="dpiece"]'); await p.step(4); await p.run("const b = document.querySelector('.ddetail-body'); b.scrollTop = b.scrollHeight;"); }),
  'e2-spedizione-chiusa': open("g.panel = 'dungeon';", (p) => p.run("[...document.querySelectorAll('#dungeon-panel .drow.locked')].at(-1)?.click();"), { level: 20 }),
  'e2-altare-reliquia': camp('altar', null, ALTAR), 'e2-ridotti-altare': camp('altar', null, ALTAR, { reduced: true }),
  'e2-riepilogo-conto': open(`${won} g.rerun = { id: 'crypt', partySize: 1, zone: g.currentZone, timer: 60 };`),
  'e2-ridotti-riepilogo': open(won, (p) => click(p, '#summary-modal [data-action="sumsel"]'), { reduced: true }),
  'e2-mondo-portali': open("const { PORTALS } = await import('/src/game/Portals.js'); g.discoveredPortals = PORTALS.map((p) => p.id); g.mapTab = 'travel'; g.panel = 'map';", null, { level: 80 }),
  'e2-mappa-meta': open(GOAL), 'e2-ridotti-mappa': open(GOAL, null, { reduced: true }),
};

// Finestre, overlay e tooltip a vista: fuori schermo, testo tagliato, scorrimento orizzontale, barra coperta
export const E2_MEASURE = `const out = []; const vis = (el) => { if (!el || el.closest('.hidden')) return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = (el) => (el.id ? '#' + el.id : '.' + String(el.className?.baseVal ?? el.className).trim().split(/\\s+/).slice(0, 2).join('.')) + (el.textContent.trim() ? ' «' + el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 22) + '»' : '');
  const roots = [...document.querySelectorAll('#hud > .window, #item-modal, #stats-modal, #summary-modal, #ui-tooltip')].filter(vis);
  const dock = document.querySelector('#action-bar').getBoundingClientRect(); const boxes = {};
  for (const root of roots) {
    const b = root.getBoundingClientRect(); boxes[root.id] = [b.left, b.top, b.right, b.bottom].map(Math.round);
    if (b.left < 0 || b.top < 0 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5) out.push(name(root) + ' fuori schermo');
    if (root.matches('.window') && dock.width && b.bottom > dock.top + 0.5) out.push('#' + root.id + ' copre la barra di ' + Math.round(b.bottom - dock.top));
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.closest('svg') || !vis(el)) continue;
      const css = getComputedStyle(el);
      if (css.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1 && el.clientWidth) out.push('scorre o taglia in larghezza: ' + name(el));
      if (css.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 1 && el.clientHeight) out.push('taglia in altezza: ' + name(el));
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const range = document.createRange(); range.selectNodeContents(el); const host = el.closest('button, li, .item-slot, .talent-cell, .world-node, article') || root;
      const t = range.getBoundingClientRect(); const h = host.getBoundingClientRect();
      if (t.left < h.left - 1 || t.right > h.right + 1 || (host.matches('button') && t.bottom > h.bottom + 1)) out.push('testo fuori da ' + name(host) + ': ' + name(el));
    }
  }
  const scrolls = [...document.querySelectorAll('.role-body, .camp-body, .inv-grid, .bag-scroll')].filter(vis).filter((el) => el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible').map((el) => name(el).slice(0, 14) + ' +' + (el.scrollHeight - el.clientHeight));
  return { out: [...new Set(out)], limits: [], boxes, scrolls };`;
