// Blocco visivo E1: il contratto del DOM fissato su D2 (96b3abb), le regole del Design System «Forgia» e
// l'HTML delle schermate della Shell in ogni stato
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { store, newGame, enterDungeon } from './helpers3b.js';
import { makeSave } from './helpers-coop.js';

const HERE = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, HERE), 'utf8');
const walk = (dir, ext) => fs.readdirSync(new URL(dir, HERE), { withFileTypes: true }).flatMap((e) => (
  e.isDirectory() ? walk(`${dir}${e.name}/`, ext) : e.name.endsWith(ext) ? [`${dir}${e.name}`] : []));
const PAGE = read('index.html');
const UI = [PAGE, ...walk('src/ui/', '.js').map(read)].join('\n');
const NEW_CSS = [...walk('src/ui/styles/forge/', '.css'), ...walk('src/ui/styles/shell/', '.css'), ...walk('src/ui/styles/hud/', '.css')];
const HUD_CSS = walk('src/ui/styles/hud/', '.css').map((path) => [path, read(path).replace(/\/\*[\s\S]*?\*\//g, '')]);
const NEW_JS = [...walk('src/ui/forge/', '.js'), 'src/ui/icons/classCrests.js', 'src/ui/lobby/HeroStage.js', 'src/ui/lobby/RosterRail.js', 'src/ui/minimapSize.js'];

// DOM minimo per montare le schermate vere
const nodes = new Map();
function node(id) {
  if (!nodes.has(id)) {
    const classes = new Set();
    nodes.set(id, { id, innerHTML: '', textContent: '', classes, style: { setProperty() {} }, addEventListener() {}, querySelector: () => null,
      classList: { add: (n) => classes.add(n), remove: (n) => classes.delete(n), toggle: (n, on) => (on ? classes.add(n) : classes.delete(n)) } });
  }
  return nodes.get(id);
}
globalThis.document = { body: node('body'), getElementById: node };
const { resetSignatures } = await import('../src/ui/dom.js');
const { lobby } = await import('../src/ui/lobby/lobbyState.js');
const { renderLobby } = await import('../src/ui/lobby/Lobby.js');
const { renderCoopLobby } = await import('../src/ui/coop/CoopLobby.js');
const { CLASS_CRESTS } = await import('../src/ui/icons/classCrests.js');
const { ICON_DEFS } = await import('../src/ui/icons.js');
const { FORGE_ART, forgeCss } = await import('../src/ui/forge/art.js');
const { CLASS_IDS } = await import('../src/data/classes.js');
const { MANIFEST, variantKey, resOf } = await import('../src/game/render/art/manifest.js');
const { spriteOptions } = await import('../src/game/render/HeroLayers.js');

const IDS = `game-canvas hud left-column hero-panel portrait hero-name hero-cp hero-xp-fill hero-xp-text hero-gold hero-fragments survival-pill quest-tracker
  toast-stack side-column minimap minimap-expand difficulty-badge save-status btn-pause btn-settings btn-mute threat-hud dummy-panel boss-bar boss-name
  boss-hp-text boss-hp-fill boss-stagger boss-stagger-fill boss-stagger-text boss-target coop-pill coop-allies coop-revive death-note bottom-dock
  action-bar orb-hp orb-hp-fill orb-hp-text orb-shield-text skill-frame buff-bar dodge-pips combo-0 skill-bar combo-1 afk-btn mount-btn orb-mana-fill
  orb-mana-text menu-bar role-panel quest-panel dungeon-panel map-panel stash-panel camp-panel dungeon-hud item-overlay item-modal stats-overlay stats-modal offline-overlay offline-time offline-gold offline-xp pause-overlay loot-feed summary-overlay summary-modal ui-tooltip lobby-overlay lobby coop-overlay coop-lobby settings-overlay settings-modal`.split(/\s+/);
const ATTRS = {
  action: `acast auto autoequip autosalvage ballstart battle bcancel bless bounties brecycle bstart campopen campup cast cbadd cbclear cbsel ccopy ccreate cexit
  cfocus chest cjoin claimb claimm clobby closeoverlay coopopen cpreview cready cregen cretry csend cserver cserverreset cslot ctp denter dpiece dquit
  drepeat dsel dtab dummymode dummypractice dummyreset enhance equip forge forgetab lback lclass lcreate ldel ldelno ldelok learn lequip lnew lock lplay
  lsel lslot lundel map menu mount mountbuy mountpick mtab mute offline papply pause psave qtab qtoggle quest rdiscard recycle reforge refund relicup
  respec resume rkeep role save scopy sdownload select setchoice setclose settings settoggle sexport simport simportno simportok skillbook srestore
  srestoreno srestoreok star starreset stash stat stats stsel sttab sumauto sumclean sumclose sumequip sumlock sumrecycle sumrepeat sumsel sumstop
  syncmax tab tbranch transmute travel unequip wclose whelm wopen wpick wreset wslot`.split(/\s+/),
  drag: `skill: slot: step:`.split(/\s+/),
  drop: `bag bar combo: combo:0 combo:1 equip: equip:relic remove slot: step:`.split(/\s+/),
  tip: `buff: skill: survival:hero talent: tipo:chiave`.split(/\s+/),
};

test('contratto DOM: ID, data-action, trascinamento e tooltip di D2 ci sono tutti', () => {
  const ids = [...PAGE.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(IDS.filter((id) => !ids.includes(id)), []);
  assert.equal(new Set(ids).size, ids.length, 'ID doppi');
  for (const [name, values] of Object.entries(ATTRS)) {
    assert.deepEqual(values.filter((v) => v && !UI.includes(`data-${name}="${v}`)), [], `data-${name}`);
  }
});

test('contratto DOM: ordine dei figli letti per posizione dall’HUD', () => {
  assert.match(PAGE, /<div id="dodge-pips"><i><\/i><i><\/i><span class="keycap">SPC<\/span><\/div>/);
  const order = ['buff-bar', 'dodge-pips', 'combo-0', 'skill-bar', 'combo-1', 'afk-btn', 'mount-btn'].map((id) => PAGE.indexOf(`id="${id}"`));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(PAGE, /id="skill-frame" class="panel[^"]*" data-drop="bar"/);
});

test('CSS nuovo: aderisce solo dove serve, senza rete né effetti cari', () => {
  for (const path of NEW_CSS) {
    const css = read(path).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(read(path).split('\n').length < 350, path);
    assert.doesNotMatch(css, /backdrop-filter|https?:|@import|#ef4444/i, path);
    if (!path.includes('/forge/')) continue;
    for (const [, list] of css.matchAll(/(?:^|\})\s*([^{}@]+)\{/g)) {
      for (const selector of list.replace(/\([^()]*\)/g, '').split(',')) {
        assert.match(selector.trim(), /^(\.forge\b|:root$|body\.reduced-fx \.forge\b)/, `${path}: ${selector.trim()}`);
      }
    }
  }
  assert.doesNotMatch(PAGE, /<link[^>]+https?:/);
});

test('CSS: ogni variabile usata senza riserva ha una definizione', () => {
  const sheets = walk('src/ui/styles/', '.css').map(read).join('\n');
  const defined = new Set([...`${sheets}\n${forgeCss()}\n${UI}`.matchAll(/(--[\w-]+)\s*[:'"]/g)].map((m) => m[1]));
  const missing = NEW_CSS.flatMap((path) => [...read(path).matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1])).filter((name) => !defined.has(name));
  assert.deepEqual([...new Set(missing)], []);
});

test('font del progetto: file presenti, con la licenza', () => {
  const files = [...read('src/ui/styles/forge/fonts.css').matchAll(/url\(["']?\/(fonts\/[^"')]+)/g)].map((m) => m[1]);
  assert.ok(files.length >= 2);
  for (const file of files) assert.equal(fs.readFileSync(new URL(`public/${file}`, HERE)).subarray(0, 4).toString(), 'wOF2', file);
  for (const name of ['cinzel', 'rubik']) assert.match(read(`public/fonts/OFL-${name}.txt`), /Open Font License/i);
});

// Tag bilanciati e nessun valore mancante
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

test('arte e stemmi: SVG validi, gradienti esistenti, sempre uguali', () => {
  for (const [name, source] of Object.entries(FORGE_ART)) {
    wellFormed(source, name);
    for (const [, id] of source.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(source.includes(`id="${id}"`), `${name}: ${id}`);
  }
  assert.deepEqual(Object.keys(CLASS_CRESTS).sort(), [...CLASS_IDS].sort());
  assert.equal(new Set(Object.values(CLASS_CRESTS)).size, CLASS_IDS.length);
  for (const crest of Object.values(CLASS_CRESTS)) for (const [, id] of crest.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(ICON_DEFS.includes(`id="${id}"`), id);
  for (const path of NEW_JS) {
    assert.doesNotMatch(read(path), /Math\.random|shadowBlur/, path);
    assert.ok(read(path).split('\n').length < 350, path);
  }
});

test('risoluzione degli sprite: le chiavi di prima non cambiano, quella del palco è a parte', () => {
  const base = Object.keys(MANIFEST)[0];
  const known = [{}, { hd: true }, { hd: false }, { west: true }, { west: true, hd: true }];
  const spec = { res: 3 };
  assert.deepEqual(known.map((o) => resOf(spec, o)), [3, 4, 3, 3, 4]);
  assert.equal(resOf(spec, { hd: 8 }), 8);
  const look = { classId: 'warrior', weapon: null, helm: null, armor: null };
  const seen = [[1, false], [-1, false], [1, true], [-1, true], [1, 6], [-1, 6], [1, 8], [-1, 8]].map(([side, hd]) => spriteOptions(look, side, hd));
  assert.equal(new Set(seen).size, seen.length);
  assert.equal(spriteOptions(look, 1, undefined), seen[0]);
  assert.deepEqual(known.map((o) => variantKey(base, o)), [base, `${base}|hd`, base, `${base}|west`, `${base}|west,hd`]);
  assert.equal(variantKey(base, { hd: 8 }), `${base}|hd8`);
});

function save(slot, classId, name) {
  const payload = makeSave(classId, 60, { name }).save;
  return [`idle_rpg_save_v1${slot === 1 ? '' : `_s${slot}`}`, JSON.stringify(payload)];
}
function seed(entries) {
  store.clear();
  for (const [key, value] of entries) store.set(key, value);
}
function title(state = {}) {
  Object.assign(lobby, { view: 'list', selected: null, confirm: null, name: '', difficulty: {} }, state);
  resetSignatures();
  renderLobby({ inMenu: true });
  return node('lobby').innerHTML;
}
const actions = (html) => [...html.matchAll(/data-action="(\w+)"/g)].map((m) => m[1]);
const count = (html, name) => actions(html).filter((a) => a === name).length;

test('Titolo: roster pieno, misto, conferma e vuoto', () => {
  const heroes = [save(1, 'warrior', 'Aldric'), save(2, 'mage', '<b>Se'), save(3, 'archer', 'Fenn'), save(4, 'cleric', 'Mirta')];
  seed(heroes);
  let html = title();
  wellFormed(html, 'pieno');
  assert.equal(count(html, 'lsel'), 4);
  assert.equal(count(html, 'ldiff'), 4);
  for (const name of ['lplay', 'ldel', 'coopopen', 'settings']) assert.equal(count(html, name), 1, name);
  assert.ok(!html.includes('<b>Se'), 'nome senza escape');
  assert.equal([...html.matchAll(/class="lobby-hero" data-slot="\d"/g)].length, 4);

  html = title({ selected: 1, confirm: 1 });
  wellFormed(html, 'conferma');
  assert.deepEqual([count(html, 'ldelok'), count(html, 'ldelno'), count(html, 'ldel')], [1, 1, 0]);

  seed([heroes[0], ['idle_rpg_save_v1_s2', '{rotto']]);
  html = title();
  wellFormed(html, 'misto');
  assert.deepEqual([count(html, 'lsel'), count(html, 'lnew')], [1, 2]);
  assert.match(html, /Salvataggio illeggibile[\s\S]*data-action="ldel" data-arg="2"/);

  seed([]);
  html = title();
  wellFormed(html, 'vuoto');
  assert.equal(count(html, 'lnew'), 5, 'quattro posti e l’invito sul palco');
  assert.match(html, /data-action="lplay" disabled/);
});

test('Creazione: quattro classi, nome fuori dalla firma', () => {
  seed([]);
  for (const classId of CLASS_IDS) {
    const html = title({ view: 'create', createSlot: 2, classId });
    wellFormed(html, classId);
    assert.deepEqual([count(html, 'lclass'), count(html, 'lback'), count(html, 'lcreate')], [4, 1, 1]);
    assert.match(html, /id="hero-name-input"/);
    assert.equal([...html.matchAll(/class="skill-ico/g)].length, 4);
  }
  node('lobby').innerHTML = 'intatto';
  lobby.name = 'Al';
  renderLobby({ inMenu: true });
  assert.equal(node('lobby').innerHTML, 'intatto');
});

const player = (id, classId, extra = {}) => ({ id, classId, name: id, level: 60, cp: 1000, look: [], ready: false, connected: true, ...extra });
function team({ status = null, you = 'p1', room = {}, ui = {} } = {}) {
  const session = status && { status, you, error: null, room: {
    code: 'K7M4R9', leader: 'p1', state: 'lobby', countdown: 0, players: [player('p1', 'warrior')],
    settings: { activity: 'campaign', difficulty: 'normal', expedition: 'crypt', zone: 'lightshire', ...room.settings },
    unlocked: { difficulties: ['normal'], expeditions: ['crypt'], zones: ['lightshire'] }, ...room.over } };
  resetSignatures();
  renderCoopLobby({ ui: { open: true, slot: 1, code: '', server: 'ws://localhost', custom: false, wake: 'ready', ...ui }, session, playing: () => false });
  return node('coop-lobby').innerHTML;
}

test('Lobby co-op: menu, anteprima, stanza e conto alla rovescia', () => {
  seed([save(1, 'warrior', 'Aldric'), save(2, 'mage', 'Selene')]);
  let html = team();
  wellFormed(html, 'menu');
  for (const name of ['ccreate', 'cpreview', 'cserver', 'cserverreset', 'cclose']) assert.equal(count(html, name), 1, name);
  assert.equal(count(html, 'cslot'), 2);
  assert.match(html, /id="coop-code"[\s\S]*id="coop-server"/);
  assert.equal(count(team({ ui: { wake: 'offline' } }), 'cretry'), 1);

  html = team({ status: 'preview' });
  wellFormed(html, 'anteprima');
  assert.deepEqual([count(html, 'cjoin'), count(html, 'cexit'), count(html, 'cslot')], [1, 1, 2]);
  const players = [player('p1', 'warrior', { ready: true }), player('p2', 'mage', { level: 10 }), player('p3', 'cleric', { connected: false })];
  assert.equal(count(team({ status: 'preview', room: { over: { players } } }), 'cjoin'), 0, 'stanza piena');

  html = team({ status: 'joined' });
  wellFormed(html, 'host');
  for (const name of ['ccopy', 'cregen', 'role', 'cready', 'cexit']) assert.equal(count(html, name), 1, name);
  for (const name of ['cactivity', 'cdiff', 'czone']) assert.ok(count(html, name), name);
  assert.equal([...html.matchAll(/coop-player free/g)].length, 2);

  html = team({ status: 'joined', you: 'p2', room: { settings: { activity: 'dungeon' }, over: { players, state: 'countdown', countdown: 2 } } });
  wellFormed(html, 'trio');
  assert.deepEqual([count(html, 'cregen'), count(html, 'cactivity'), count(html, 'cexp')], [0, 0, 0], 'solo il Leader sceglie');
  assert.equal([...html.matchAll(/class="coop-figure" data-player="p\d"/g)].length, 3);
  assert.equal([...html.matchAll(/coop-crown/g)].length, 1);
  assert.equal([...html.matchAll(/coop-state forge-seal/g)].length, 1);
  assert.match(html, /sync mentor[\s\S]*sync sidekick/);
  assert.match(html, /disconnesso/);
  assert.match(html, /coop-countdown[^>]*aria-live="assertive">2</);
  assert.match(PAGE, /id="coop-copied" role="status" aria-live="polite"/);
});

test('HUD: niente animazioni che ridipingono, ombre strette, nessuna perdita sulle finestre di E2', () => {
  const costly = /(^|[;{\s])(box-shadow|filter|background(-position)?|(-webkit-)?mask[\w-]*|width|height|top|left)\s*:/;
  const own = /^(#(left-column|hero-panel|hero-name|hero-level|survival-pill|bottom-dock|action-bar|skill-frame|skill-bar|afk-btn|mount-btn|dodge-pips|menu-bar|buff-bar|side-column|minimap|save-status|difficulty-badge|threat-hud|dummy-panel|quest-tracker|dungeon-hud|coop-pill|coop-allies|coop-revive|boss-[\w-]+|death-note|toast-stack|loot-feed)\b|\.(portrait|hero-info|currencies|sv-|skill-|combo-|auto-badge|empty-btn|menu-tab|buff-|orb|wave|minimap-|qt-|dungeon-time|ally-|pill-|boss-head|stagger-track|event-banner|eb-|toast|feed-)|\.forge \.qt-)/;
  const names = [];
  for (const [path, css] of HUD_CSS) {
    for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
      names.push(name);
      assert.doesNotMatch(body, costly, `${path}: ${name}`);
    }
    for (const [, value] of css.matchAll(/box-shadow:\s*([^;}]+)/g)) {
      for (const layer of value.replace(/\([^()]*\)/g, '').split(',')) {
        const lengths = layer.match(/(?<![\w#])-?\d+(px)?\b/g) || [];
        assert.ok(parseFloat(lengths[2] || 0) <= 8, `${path}: ${layer.trim()}`);
      }
    }
    const rules = css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').replace(/@media[^{]+\{/g, '');
    for (const [, list] of rules.matchAll(/(?:^|\})\s*([^{}@]+)\{/g)) {
      for (const selector of list.replace(/\([^()]*\)/g, '').split(',')) {
        assert.match(selector.trim().replace(/^body(\.[\w-]+|:not)*\s+/, ''), own, `${path}: ${selector.trim()}`);
      }
    }
  }
  // Ogni animazione usata esiste, e le vecchie non sono tornate da nessuna parte
  const all = walk('src/ui/styles/', '.css').map(read).join('\n');
  for (const [, name] of HUD_CSS.map(([, css]) => css).join('\n').matchAll(/animation:\s*(?!none)([\w-]+)/g)) assert.ok(names.includes(name), name);
  assert.doesNotMatch(all, /@keyframes (heartbeat|ally-down|ally-blink|wave|autocast|buff-blink|ready)\s*\{/);
  assert.doesNotMatch(HUD_CSS.map(([, css]) => css).join(''), /animation:[^;]*\bpulse\b/);
});

test('HUD: con gli effetti ridotti gli stati si leggono da fermi', () => {
  const css = Object.fromEntries(HUD_CSS.map(([path, text]) => [path.split('/').pop(), text]));
  assert.match(read('src/ui/styles/theme.css'), /body\.reduced-fx \*::after \{ animation: none !important; \}/);
  assert.match(css['orbs.css'], /\.orb\.hp\.low \{ box-shadow: 0 0 0 3px/);
  assert.match(css['orbs.css'], /\.orb\.hp\.low \.orb-glass::before \{ opacity: 1;/);
  assert.match(css['dock.css'], /\.skill-slot\.autocast::before, \.skill-slot\.autocast::after \{[^}]*border: 2px solid/);
  assert.match(css['dock.css'], /\.buff-slot\.expiring::after \{ opacity: 1;/);
  assert.match(css['party.css'], /body\.reduced-fx \.ally-card\.down::after \{ opacity: 1; \}/);
});

test('HUD: la minimappa si ridisegna alla misura del telaio', async () => {
  const { fitMinimap } = await import('../src/ui/minimapSize.js');
  const size = (innerWidth, innerHeight) => {
    const renderer = { minimapCanvas: { width: 168, height: 168 }, minimapDirty: false };
    fitMinimap(renderer, { innerWidth, innerHeight });
    return [renderer.minimapCanvas.width, renderer.minimapCanvas.height, renderer.minimapDirty];
  };
  assert.deepEqual(size(1280, 720), [168, 168, false]);
  assert.deepEqual(size(1920, 1080), [224, 224, true]);
  assert.deepEqual(size(900, 600), [168, 168, false]);
  assert.match(read('src/ui/styles/forge/tokens.css'), /--h: clamp\(1px, min\(calc\(100vw \/ 1280\), calc\(100vh \/ 720\)\), 1\.3333px\)/);
});

test('HUD: HTML ben formato in ogni stato', async () => {
  const stub = () => { const el = { textContent: '', style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => stub(), querySelectorAll: () => [] }; return el; };
  const hud = (id) => Object.assign(node(id), { querySelector: () => stub(), querySelectorAll: () => [], dataset: {}, title: '', children: Array.from({ length: 10 }, () => Object.assign(stub(), { firstElementChild: stub() })) });
  const draw = (id, render) => { hud(id); resetSignatures(); render(); const html = node(id).innerHTML; wellFormed(html, id); return html; };
  for (const id of ['orb-hp', 'orb-hp-fill', 'orb-hp-text', 'orb-shield-text', 'orb-mana-fill', 'orb-mana-text', 'afk-btn', 'skill-bar']) hud(id);
  const { renderSkillHud } = await import('../src/ui/SkillHud.js');
  const { renderSurvivalHud } = await import('../src/ui/SurvivalHud.js');
  const { renderBuffHud } = await import('../src/ui/BuffHud.js');
  const { renderQuestTracker } = await import('../src/ui/QuestTracker.js');
  const { renderDungeonHud } = await import('../src/ui/DungeonHud.js');
  const { applyBuff } = await import('../src/game/BuffSystem.js');
  const game = newGame(40);
  game.skillAutoCast = [true, false, false, false, false];
  game.hero.hp = game.hero.stats.maxHp * 0.1;
  const bar = draw('skill-bar', () => renderSkillHud(game));
  assert.equal([...bar.matchAll(/class="skill-slot/g)].length, 5);
  assert.equal([...bar.matchAll(/skill-slot autocast/g)].length, 1);
  assert.ok(node('orb-hp').classes.has('low'));
  assert.doesNotMatch(draw('survival-pill', () => renderSurvivalHud(Object.assign(game, { survival: 40 }))), /MAX/);
  assert.match(draw('survival-pill', () => renderSurvivalHud(Object.assign(game, { survival: 100 }))), /MAX/);
  for (const id of ['warcry', 'chill', 'poison', 'frenzy', 'momentum', 'ferocity', 'focus', 'agility', 'ironwall', 'blessing']) applyBuff(game, id, { duration: 9 });
  assert.equal([...draw('buff-bar', () => renderBuffHud(game)).matchAll(/class="buff-slot/g)].length, 8, 'mai più di otto castoni');
  assert.match(draw('quest-tracker', () => renderQuestTracker(game)), /CAMPAGNA/);
  assert.notEqual(enterDungeon(game, 'crypt'), false);
  assert.match(draw('dungeon-hud', () => renderDungeonHud(game)), /dungeon-time[\s\S]*data-action="dquit"/);
});
