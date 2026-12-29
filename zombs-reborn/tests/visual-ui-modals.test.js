// Blocco visivo E2: ogni finestra interna, card e tooltip nella Forgia.
// HTML di ogni finestra e stato, contratto con trascinamento e strumenti, regole dei fogli nuovi
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, resetWorld, restoreRandom, createItem } from './helpers3b.js';

const HERE = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, HERE), 'utf8');
const list = (dir) => fs.readdirSync(new URL(dir, HERE)).map((f) => `${dir}${f}`);
const bare = (path) => read(path).replace(/\/\*[\s\S]*?\*\//g, '');
const SHEETS = [...list('src/ui/styles/modals/'), 'src/ui/styles/forge/parts.css', 'src/ui/styles/forge/sockets.css'];
const PAGE = read('index.html');

const nodes = new Map();
function node(id) {
  if (!nodes.has(id)) {
    const classes = new Set(id === 'item-overlay' ? ['hidden'] : []);
    nodes.set(id, { id, innerHTML: '', textContent: '', classes, dataset: {}, style: { setProperty() {} }, addEventListener() {}, querySelector: () => null,
      getBoundingClientRect: () => ({ left: 0, right: 300, top: 0, width: 300, height: 200 }), offsetWidth: 300, offsetHeight: 200,
      classList: { contains: (n) => classes.has(n), add: (...n) => n.forEach((x) => classes.add(x)), remove: (...n) => n.forEach((x) => classes.delete(x)), toggle: (n, on) => (on ? classes.add(n) : classes.delete(n)) } });
  }
  return nodes.get(id);
}
globalThis.document = { body: node('body'), getElementById: node };
globalThis.window = { innerWidth: 1280, innerHeight: 720 };

const { RARITY_ORDER, ITEM_SETS, GEAR_SLOTS } = await import('../src/data/config.js');
const { inventoryTabHtml } = await import('../src/ui/role/InventoryTab.js');
const { skillTabHtml } = await import('../src/ui/role/SkillTab.js');
const { enhanceTabHtml } = await import('../src/ui/role/EnhanceTab.js');
const { talentTabHtml } = await import('../src/ui/role/TalentTab.js');
const { starTabHtml } = await import('../src/ui/role/StarTab.js');
const { itemCardHtml } = await import('../src/ui/role/ItemCard.js');
const { slotButton } = await import('../src/ui/role/shared.js');
const { itemTooltip } = await import('../src/ui/ItemTooltip.js');
const { renderStashPanel, selectStashItem, selectStashTab, stashEntry, resetStashUi } = await import('../src/ui/StashPanel.js');
const { registerTooltip, bindTooltips } = await import('../src/ui/Tooltip.js');
const { ITEM_ART, setRimVar } = await import('../src/ui/forge/itemArt.js');
const { startSelection } = await import('../src/game/BatchInventorySystem.js');
const { buildUi } = await import('../src/ui/buildState.js');
const { renderRoleModal } = await import('../src/ui/RoleModal.js');
const { renderCampPanel } = await import('../src/ui/camp/CampPanel.js');
const { renderQuestHud, selectQuestTab } = await import('../src/ui/QuestHud.js');
const { renderMapPanel } = await import('../src/ui/MapPanel.js');
const { renderDungeonPanel, selectDungeonMode, selectSetPiece, resetDungeonUi } = await import('../src/ui/DungeonPanel.js');
const { renderDungeonSummary, selectDrop } = await import('../src/ui/DungeonSummaryModal.js');
const { createRelic } = await import('../src/game/RelicSystem.js');
const { MILESTONES } = await import('../src/data/milestones.js');
const { PORTALS } = await import('../src/game/Portals.js');

beforeEach(resetWorld);
afterEach(() => { buildUi.wardrobe = false; resetStashUi(); resetDungeonUi(); selectQuestTab('campaign'); restoreRandom(); });

function wellFormed(html, label) {
  assert.doesNotMatch(html, /undefined|\bNaN\b|\[object/, label);
  const stack = [];
  for (const [, close, tag, rest] of html.matchAll(/<(\/?)([a-zA-Z][\w]*)((?:"[^"]*"|[^>"])*)>/g)) {
    if (/^(input|br|img|hr)$/.test(tag) || rest.endsWith('/')) continue;
    if (close) assert.equal(stack.pop(), tag, `${label}: </${tag}>`);
    else stack.push(tag);
  }
  assert.deepEqual(stack, [], label);
}

function stocked(level = 60) {
  const game = newGame(level);
  game.inventory.length = 0;
  GEAR_SLOTS.forEach((slot, i) => game.inventory.push(createItem(game, { slot: slot.id, rarity: RARITY_ORDER[i % RARITY_ORDER.length], level })));
  game.equipped.weapon = createItem(game, { slot: 'weapon', rarity: 'legendary', level });
  return game;
}

test('Scheda: ogni linguetta e ogni stato è HTML ben formato', () => {
  for (const level of [1, 30, 80]) {
    const game = stocked(level);
    for (const [name, render] of Object.entries({ equip: inventoryTabHtml, skill: skillTabHtml, enhance: enhanceTabHtml, talenti: talentTabHtml, stelle: starTabHtml })) {
      wellFormed(render(game), `${name} ${level}`);
    }
    game.panel = 'role';
    startSelection(game, { all: true });
    const selecting = inventoryTabHtml(game);
    wellFormed(selecting, 'selezione multipla');
    assert.match(selecting, /class="batch-bar"/);
    buildUi.wardrobe = true;
    for (const slot of ['weapon', 'helm', 'armor']) { buildUi.wardrobeSlot = slot; wellFormed(inventoryTabHtml(game), `guardaroba ${slot}`); }
    buildUi.wardrobe = false;
  }
});

test('Equip: eroe e Zaino affiancati, con sorgenti e bersagli del trascinamento', () => {
  const html = inventoryTabHtml(stocked());
  assert.ok(html.indexOf('sheet-hero') < html.indexOf('sheet-bag'));
  for (const slot of [...GEAR_SLOTS.map((s) => s.id), 'relic']) assert.ok(html.includes(`data-drop="equip:${slot}"`), slot);
  assert.ok(html.includes('data-drag="equip:weapon"') && html.includes('data-drop="bag"'));
  assert.equal(html.match(/data-drag="bag:/g).length, GEAR_SLOTS.length);
  assert.equal(html.match(/data-action="autoequip"/g).length, 1);
  assert.match(html, /<canvas class="hero-preview"/);
});

test('Equip: il saldo cambia da solo, senza ridisegnare lo Zaino; un oggetto nuovo sì', () => {
  const game = stocked();
  game.panel = 'role';
  const el = node('role-panel');
  const wallet = { textContent: '' };
  let draws = 0;
  let html = '';
  Object.defineProperty(el, 'innerHTML', { configurable: true, get: () => html, set: (v) => { draws += 1; html = v; } });
  el.querySelector = (sel) => (sel === '.role-wallet' ? wallet : null);
  renderRoleModal(game);
  const before = [draws, wallet.textContent];
  game.gold += 5000;
  game.fragments += 7;
  renderRoleModal(game);
  assert.equal(draws, before[0]);
  assert.notEqual(wallet.textContent, before[1]);
  game.inventory.pop();
  renderRoleModal(game);
  assert.equal(draws, before[0] + 1);
});

test('castoni: sei cornici diverse e valide, il Set ha la sua', () => {
  const rims = [...RARITY_ORDER.map((r) => ITEM_ART[`rim-${r}`]), ITEM_ART[`rim-set-${Object.keys(ITEM_SETS)[0].replaceAll('_', '-')}`]];
  assert.equal(new Set(rims).size, 6);
  // Il numero di segni cresce con la rarità: si distinguono anche senza colore
  const marks = RARITY_ORDER.map((r) => ITEM_ART[`rim-${r}`].split('<path').length - 1);
  assert.deepEqual(marks, [...marks].sort((a, b) => a - b));
  assert.equal(marks[0], 0);
  assert.equal(new Set(marks.slice(0, 4)).size, 4);
  for (const id of Object.keys(ITEM_SETS)) assert.ok(ITEM_ART[setRimVar(id).slice(10, -1)], id);
  const css = bare('src/ui/styles/forge/sockets.css');
  for (const r of RARITY_ORDER) assert.ok(css.includes(`--rim: var(--art-rim-${r})`), r);
});

test('slot: azione e chiave adiacenti, nome leggibile, tooltip al posto del title', () => {
  const game = stocked();
  const item = game.inventory[0];
  const html = slotButton(item, null, { drag: `bag:${item.uid}` });
  assert.ok(html.includes(`data-action="select" data-arg="${item.uid}" data-tip="item:${item.uid}"`));
  assert.ok(html.includes(`aria-label="${item.name}`));
  assert.doesNotMatch(html, / title="/);
});

test('tooltip oggetto: due card senza pulsanti, una sola per il pezzo indossato o lo slot vuoto', () => {
  const game = stocked();
  const cards = (html) => html.match(/<article/g).length;
  const weapon = game.inventory.find((i) => i.slot === 'weapon');
  const pair = itemTooltip(game, String(weapon.uid));
  wellFormed(pair, 'coppia');
  assert.equal(cards(pair), 2);
  assert.ok(pair.indexOf('Equipaggiato') > pair.indexOf('</article>'), 'il pezzo indossato sta accanto, per secondo');
  assert.doesNotMatch(pair, /data-action|<button/);
  assert.equal(cards(itemTooltip(game, String(game.equipped.weapon.uid))), 1);
  game.equipped.helm = null;
  assert.equal(cards(itemTooltip(game, String(game.inventory.find((i) => i.slot === 'helm').uid))), 1);
  assert.equal(itemTooltip(game, '999999'), null);
});

test('tooltip: sotto la finestra del confronto quello degli oggetti non compare', () => {
  const heard = {};
  node('hud').addEventListener = (type, fn) => { heard[type] = fn; };
  registerTooltip('item', () => '<p>oggetto</p>');
  bindTooltips({});
  const anchor = { dataset: { tip: 'item:1' }, closest: (s) => (s === '[data-tip]' ? anchor : null), getBoundingClientRect: () => ({ left: 100, right: 140, top: 100, width: 40, height: 40 }) };
  heard.pointerover({ target: anchor });
  assert.ok(!node('ui-tooltip').classes.has('hidden') && node('ui-tooltip').classes.has('items'));
  // Coppia più larga dello spazio e più alta dello schermo: resta una card, accorciata
  Object.assign(node('ui-tooltip'), { offsetWidth: 1300, offsetHeight: 900 });
  heard.pointerover({ target: anchor });
  assert.ok(node('ui-tooltip').classes.has('single') && node('ui-tooltip').classes.has('tight'));
  node('item-overlay').classes.delete('hidden');
  heard.pointerover({ target: anchor });
  assert.ok(node('ui-tooltip').classes.has('hidden'));
  node('item-overlay').classes.add('hidden');
});

test('Baule: chiavi proprie per tooltip e trascinamento, anche in Squadra', () => {
  const game = stocked();
  game.panel = 'stash';
  const stored = { ...createItem(game, { slot: 'ring', rarity: 'epic', level: 60 }), stashId: 'x1' };
  selectStashItem(`bag:${game.inventory[0].uid}`);
  renderStashPanel(game);
  const html = node('stash-panel').innerHTML;
  wellFormed(html, 'Baule');
  assert.ok(html.includes(`data-action="stsel" data-arg="bag:${game.inventory[0].uid}" data-tip="item:${game.inventory[0].uid}"`));
  assert.ok(html.includes('data-drop="bag"') && html.includes('data-drop="stash"'));
  assert.doesNotMatch(html, /data-action="select"/);
  game.net = { you: 'me', stash: [{ eid: 'e7', owner: 'tu', ownerName: 'Ada', locked: false, item: stored }] };
  selectStashTab('team');
  selectStashItem('team:e7');
  renderStashPanel(game);
  const team = node('stash-panel').innerHTML;
  wellFormed(team, 'Squadra');
  assert.ok(team.includes('data-tip="item:team:e7"') && team.includes('data-drag="team:e7"'));
  assert.equal(stashEntry('team', 'e7').eid, 'e7');
  assert.ok(itemTooltip(game, 'team:e7').includes('<article'));
});

test('card: riforgia, blocco e azioni restano nella finestra del clic', () => {
  const game = stocked();
  const html = itemCardHtml(game, game.inventory.find((i) => i.rarity === 'legendary'));
  wellFormed(html, 'card');
  for (const action of ['lock', 'equip', 'recycle', 'reforge']) assert.ok(html.includes(`data-action="${action}"`), action);
});

test('finestre: classi della Forgia aggiunte senza toccare quelle di prima', () => {
  for (const id of ['role-panel', 'stash-panel', 'quest-panel', 'dungeon-panel', 'map-panel', 'camp-panel']) assert.match(PAGE, new RegExp(`id="${id}" class="panel window forge forge-win hidden"`));
  assert.match(PAGE, /id="summary-modal" class="modal forge forge-window"/);
  assert.match(PAGE, /id="ui-tooltip" class="forge hidden"/);
  assert.match(read('src/ui/dragDrop.js'), /drag-ghost forge/);
  assert.match(read('src/ui/RoleModal.js'), /class="role-body"/);
});

test('fogli nuovi: sotto `.forge`, animazioni di sola opacità e trasformazione, fermi con gli effetti ridotti', () => {
  const main = read('src/main.js');
  for (const path of SHEETS) {
    const css = bare(path);
    assert.ok(read(path).split('\n').length < 350, path);
    assert.ok(main.includes(`import './${path.slice(4)}';`), path);
    assert.doesNotMatch(css, /backdrop-filter|https?:|@import|#ef4444|drop-shadow/i, path);
    for (const [, body] of css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
      for (const [, prop] of body.matchAll(/[{;]\s*([\w-]+)\s*:/g)) assert.match(prop, /^(opacity|transform)$/, path);
    }
    const rules = css.replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').replace(/@media[^{]*\{/g, '');
    for (const [, head] of rules.matchAll(/(?:^|[{}])\s*([^{}]+)\{/g)) {
      for (const one of head.replace(/\([^()]*\)/g, '').split(',')) assert.match(one.trim(), /^(\.forge\b|body\.dragging \.forge\b)/, `${path}: ${one.trim()}`);
    }
  }
  // Il respiro parte da uno strato già acceso: fermo resta visibile
  const breath = SHEETS.map(bare).join('\n').match(/[^{}]*::after \{[^}]*forge-breath[^}]*\}/g);
  assert.equal(breath.length, 3);
  for (const rule of breath) assert.match(rule, /opacity: 0\.[4-9]/);
});

test('niente più bagliori animati, nessun rosso dei preavvisi, vecchi fogli spariti', () => {
  const walk = (dir) => fs.readdirSync(new URL(dir, HERE), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}${f.name}/`) : `${dir}${f.name}`));
  const sheets = walk('src/ui/styles/');
  const css = sheets.map(bare).join('\n');
  assert.doesNotMatch(css, /@keyframes (glow|pulse)\b|animation:[^;]*(?<![\w-])(glow|pulse)\b/);
  assert.doesNotMatch(css, /#ef4444/i);
  const main = read('src/main.js');
  for (const path of sheets) assert.ok(main.includes(`import './${path.slice(4)}';`), `mai importato: ${path}`);
  for (const [, path] of main.matchAll(/import '\.\/(ui\/styles\/[^']+)'/g)) assert.ok(sheets.includes(`src/${path}`), `non esiste: ${path}`);
  for (const name of ['bag', 'camp', 'cards', 'dungeon', 'endgame', 'enhance', 'gear', 'map', 'role', 'skills', 'stars', 'stash', 'talents', 'tappa3', 'tracker', 'wardrobe']) assert.ok(!sheets.includes(`src/ui/styles/${name}.css`), name);
});

// Disegna una finestra e ne restituisce l'HTML; `inner` sono i contenitori che il codice riprende dopo il disegno
function drawn(id, render, game, inner = []) {
  const el = node(id);
  const boxes = Object.fromEntries(inner.map((key) => [key, { scrollTop: 0 }]));
  el.querySelector = (sel) => boxes[sel] || null;
  render(game);
  wellFormed(el.innerHTML, id);
  return el.innerHTML;
}

test('Campo Base: ogni postazione, le due linguette della Forgia, cassa pronta e Reliquie', () => {
  for (const level of [1, 60]) {
    const game = stocked(level);
    game.panel = 'camp';
    game.inventory.push(createRelic(game, 'midas'));
    const draw = (tab) => { game.campTab = tab; return drawn('camp-panel', renderCampPanel, game, ['.camp-body']); };
    for (const tab of ['fire', 'board', 'altar', 'stable']) assert.match(draw(tab), /class="camp-body"/, tab);
    for (const forge of ['targeted', 'enhance']) { game.forgeTab = forge; assert.match(draw('forge'), /sub-tabs/, forge); }
    game.camp.stations.altar = 3;
    game.camp.sigils = 90;
    game.bounties.points = 50;
    for (const tab of ['altar', 'board']) draw(tab);
    assert.match(draw('board'), /data-action="chest"/);
  }
});

test('Diario: Campagna, Taglie e Bestiario; la tinta della creatura passa da una variabile', () => {
  const game = stocked();
  game.panel = 'quest';
  const draw = (tab) => { selectQuestTab(tab); return drawn('quest-panel', renderQuestHud, game, ['ul']); };
  assert.equal(draw('campaign').match(/<li/g).length, MILESTONES.length);
  assert.match(draw('bounties'), /guild-chest/);
  assert.match(draw('bestiary'), /beast-row/);
  // Lo Scorpione porta il rosso dei preavvisi nei dati: il foglio lo smorza
  assert.match(bare('src/ui/styles/modals/journal.css'), /color-mix\(in srgb, var\(--[\w-]+\) \d+%/);
});

test('Mappa: carta da 500 unità con legenda, Mondo con portali, meta della Campagna accesa', () => {
  const game = stocked();
  game.panel = 'map';
  game.mapTab = 'zone';
  for (const m of MILESTONES) game.milestones.claimed[m.id] = true;
  delete game.milestones.claimed[MILESTONES[1].id];
  delete game.milestones.done[MILESTONES[1].id];
  const zone = drawn('map-panel', renderMapPanel, game);
  assert.ok(zone.includes('id="tactical-base"') && zone.includes('id="tactical-hero"') && zone.includes('tmap-legend'));
  assert.match(zone, /class="tmap-marker exit quest-primary"/);
  const css = bare('src/ui/styles/modals/map.css');
  assert.match(css, /\.forge \.tmap \{[^}]*width: calc\(var\(--h\) \* 500\); height: calc\(var\(--h\) \* 500\)/);
  game.mapTab = 'travel';
  game.discoveredPortals = PORTALS.map((p) => p.id);
  const world = drawn('map-panel', renderMapPanel, game);
  assert.equal(world.match(/class="world-node /g).length, 5);
});

test('Spedizioni: elenco e dettaglio Solo e Team, avviso di livello, pezzo del Set', () => {
  for (const level of [10, 60]) {
    const game = stocked(level);
    game.panel = 'dungeon';
    for (const mode of ['solo', 'team']) {
      selectDungeonMode(mode);
      const html = drawn('dungeon-panel', renderDungeonPanel, game);
      for (const part of ['class="dlist"', 'ddetail-body', 'boss-preview', 'data-action="dsel"']) assert.ok(html.includes(part), part);
      assert.equal(/<p class="danger-badge"/.test(html), level < 25);
    }
    selectSetPiece('helm');
    drawn('dungeon-panel', renderDungeonPanel, game);
  }
});

test('Riepilogo: vittoria, sconfitta e conto alla rovescia', () => {
  const game = stocked();
  const stats = { time: 88, ratio: 0.4, perfectDodges: 0, parries: 1, breaks: 0, interrupts: 0, avoided: 120 };
  const totals = { gold: 10, fragments: 1, xp: 300, sigils: 2 };
  const drops = game.inventory.map((item) => ({ item, salvaged: false, upgrade: true }));
  const draw = (summary) => { game.summarySeq += 1; game.dungeonSummary = { seq: game.summarySeq, id: 'crypt', name: 'Cripta', stats, totals, cause: null, ...summary }; return drawn('summary-modal', renderDungeonSummary, game, ['.sum-loot', '.sum-count']); };
  selectDrop(drops[0].item.uid);
  const won = draw({ won: true, mastery: true, drops });
  assert.ok(won.includes('sum-header won') && won.includes('data-action="sumrepeat"') && won.includes('sum-actions'));
  assert.match(draw({ won: false, drops: [], cause: { reason: 'TEMPO SCADUTO', cp: 9, safeCp: 14, sack: true, wasAfk: true } }), /sum-header lost/);
  game.rerun = { id: 'crypt', partySize: 1, zone: game.currentZone, timer: 5, keepMode: true };
  assert.match(draw({ won: true, mastery: false, drops: [] }), /data-action="sumstop".*class="sum-count"/);
});
