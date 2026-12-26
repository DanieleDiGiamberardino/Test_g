// Slot degli eroi in co-op: il vero controller, su DOM finto e rete in memoria
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { netRoom, DT } from './helpers-coop.js';
import { store, sound, resetWorld, restoreRandom, createItem, Game, saveGame, loadGame } from './helpers3b.js';

// DOM minimo: al controller bastano classi, innerHTML e l'indirizzo della pagina
function fakeElement() {
  const classes = new Set();
  return {
    innerHTML: '',
    classes,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)),
    },
    addEventListener() {},
    querySelector: () => null,
  };
}
const elements = new Map();
const body = fakeElement();
globalThis.document = {
  body,
  getElementById: (id) => elements.get(id) || elements.set(id, fakeElement()).get(id),
};
const PAGE = 'http://localhost/';
const location = new URL(PAGE);
globalThis.window = {
  location,
  history: { replaceState: (_, __, url) => { location.href = new URL(url, location.href).href; } },
};
const tab = new Map();
globalThis.sessionStorage = {
  getItem: (k) => tab.get(k) ?? null,
  setItem: (k, v) => tab.set(k, String(v)),
  removeItem: (k) => tab.delete(k),
};

const { Save, slotKeys } = await import('../src/core/Save.js');
const { setActiveSlot, readIndex } = await import('../src/game/SlotStore.js');
const { equipItem } = await import('../src/game/InventorySystem.js');
const { createCoop } = await import('../src/ui/coop/coopController.js');
const { playCoopActions } = await import('../src/ui/coop/coopActions.js');
const { resetSignatures } = await import('../src/ui/dom.js');
const { getXpForLevel } = await import('../src/data/config.js');

const WARRIOR = 1;
const MAGE = 2;

beforeEach(() => {
  resetWorld();
  elements.clear();
  body.classes.clear();
  tab.clear();
  location.href = PAGE;
  resetSignatures();
  Save.slot = 1;
});
afterEach(restoreRandom);

const raw = (slot) => store.get(slotKeys(slot)[0]);
const saved = (slot) => Save.load(slot);
// L'eroe senza l'ora del salvataggio: risalvare il proprio slot non è una modifica
const content = (slot) => {
  const { lastSavedAt, ...hero } = saved(slot);
  return hero;
};

// Slot 1 Guerriero, Slot 2 Mago Lv. 24 a un passo dal 25. L'indice torna sullo Slot 1
function twoHeroes() {
  const game = new Game({ sound });
  assert.ok(game.createHero(WARRIOR, { classId: 'warrior', name: 'Brom' }));
  assert.ok(game.createHero(MAGE, { classId: 'mage', name: 'Lyra' }));
  game.hero.level = 24;
  game.hero.xp = getXpForLevel(24) - 1;
  assert.ok(saveGame(game));
  setActiveSlot(WARRIOR);
  Save.slot = 1;
}

// Stanza con un compagno vero: il suo eroe si prepara prima, perché `makeSave` svuota lo storage
function world() {
  const room = netRoom();
  const mate = room.player('cleric', 30);
  store.clear();
  twoHeroes();
  return { room, mate };
}

// Una pagina: profilo, controller e azioni, come in `main.js`
function page(room) {
  const profile = new Game({ sound });
  const coop = createCoop({
    profile, updateHud: () => {}, onWorldChange: () => {},
    transport: () => room.net.connect(), wake: async () => true,
  });
  const actions = playCoopActions(coop, { equip: (uid) => equipItem(profile, Number(uid)) });
  const play = (ms) => room.play(ms, () => coop.loop(DT));
  return { profile, coop, actions, play };
}

async function startDuo({ coop, play }, mate, slot = MAGE) {
  coop.open();
  coop.ui.slot = slot;
  await coop.create();
  play(400);
  const { code } = coop.session.room;
  mate.session.connect({ action: 'join', code });
  play(400);
  coop.session.send({ t: 'SETUP', activity: 'campaign' });
  play(300);
  coop.session.send({ t: 'READY', ready: true });
  mate.session.send({ t: 'READY', ready: true });
  play(4000);
  assert.ok(coop.playing(), 'in partita');
  return code;
}

// Il premio passa dalla strada vera: `REWARD` alla sessione
function reward(coop, profile) {
  const item = createItem(profile, { slot: 'ring', rarity: 'epic', level: 24 });
  coop.session.onREWARD({ rseq: coop.session.lastReward + 1, data: { xp: 500, gold: 77, items: [{ item }] } });
  return item.name;
}

test('Co-op con lo Slot 2: XP, livello, bottino ed equip vanno nello Slot 2, lo Slot 1 resta intatto', async () => {
  const { room, mate } = world();
  const tabA = page(room);
  assert.equal(tabA.profile.hero.classId, 'warrior', 'la pagina parte dallo Slot 1');
  const warrior = content(WARRIOR);
  await startDuo(tabA, mate);
  assert.equal(tabA.profile.saveSlot, MAGE);
  assert.equal(tabA.coop.session.view.saveSlot, MAGE);

  const gold = saved(MAGE).gold;
  const name = reward(tabA.coop, tabA.profile);
  assert.equal(saved(MAGE).hero.level, 25);
  assert.equal(saved(MAGE).gold, gold + 77);
  const dropped = tabA.profile.inventory.find((i) => i.name === name);
  assert.ok(dropped);
  tabA.actions.equip(dropped.uid);
  assert.equal(saved(MAGE).equipped.ring.uid, dropped.uid);
  tabA.play(2000);
  tabA.actions.cexit();

  assert.deepEqual(content(WARRIOR), warrior, 'Slot 1 intatto');
  assert.equal(saved(MAGE).classId, 'mage');
  assert.equal(saved(MAGE).hero.level, 25);
});

test('ricarica della pagina: si rientra con lo Slot 2 anche se l’indice dice Slot 1', async () => {
  const { room, mate } = world();
  const before = page(room);
  const warrior = content(WARRIOR);
  await startDuo(before, mate);
  assert.equal(JSON.parse(tab.get('coop.session')).slot, MAGE);

  // La pagina sparisce senza salutare, e un'altra scheda sceglie lo Slot 1
  before.coop.session.transport.close();
  before.coop.session = null;
  setActiveSlot(WARRIOR);
  const after = page(room);
  assert.equal(after.profile.hero.classId, 'warrior');
  assert.ok(after.coop.resume());
  assert.equal(after.profile.saveSlot, MAGE, 'eroe legato prima di collegarsi');
  // La sveglia del server è asincrona
  await new Promise((done) => setImmediate(done));
  after.play(3000);
  assert.ok(after.coop.playing(), 'rientrato');
  reward(after.coop, after.profile);
  after.actions.cexit();

  assert.deepEqual(content(WARRIOR), warrior);
  assert.equal(saved(MAGE).hero.level, 25);
});

test('ricarica: se l’eroe della stanza non c’è più, la sessione si scarta senza scrivere', () => {
  twoHeroes();
  const warrior = raw(WARRIOR);
  const mage = raw(MAGE);
  tab.set('coop.session', JSON.stringify({ code: 'ABCDEF', token: 't', slot: MAGE, uid: 'un-altro' }));
  const { coop } = page(netRoom());
  assert.equal(coop.resume(), false);
  assert.equal(tab.size, 0);
  assert.equal(raw(WARRIOR), warrior);
  assert.equal(raw(MAGE), mage);
});

test('due schede sullo stesso localStorage salvano alternandosi senza toccarsi', () => {
  twoHeroes();
  const first = new Game({ sound });
  assert.ok(first.selectHero(WARRIOR));
  const second = new Game({ sound });
  assert.ok(second.selectHero(MAGE));
  for (let i = 1; i <= 4; i++) {
    first.gold = 100 + i;
    second.gold = 200 + i;
    assert.ok(saveGame(first));
    assert.ok(saveGame(second));
    Save.slot = i % 2 ? MAGE : WARRIOR;
  }
  assert.deepEqual([saved(WARRIOR).classId, saved(WARRIOR).gold], ['warrior', 104]);
  assert.deepEqual([saved(MAGE).classId, saved(MAGE).gold], ['mage', 204]);
});

test('guardia: nessun eroe diverso sopra uno slot occupato', () => {
  twoHeroes();
  const game = new Game({ sound });
  assert.ok(game.selectHero(MAGE));
  const warrior = raw(WARRIOR);
  const backup = store.get(slotKeys(WARRIOR)[1]);
  const errors = [];
  const { error } = console;
  console.error = (text) => errors.push(text);
  try {
    // Classe diversa
    assert.equal(saveGame(game, WARRIOR), false);
    assert.equal(raw(WARRIOR), warrior);
    assert.equal(store.get(slotKeys(WARRIOR)[1]), backup, 'nemmeno i backup ruotano');
    // Stessa classe, altro eroe
    const other = new Game({ sound });
    assert.ok(other.createHero(3, { classId: 'mage' }));
    const third = raw(3);
    assert.equal(saveGame(game, 3), false);
    assert.equal(raw(3), third);
    // Slot illeggibile
    store.set(slotKeys(4)[0], '{rotto');
    assert.equal(saveGame(game, 4), false);
    assert.equal(raw(4), '{rotto');
  } finally {
    console.error = error;
  }
  assert.equal(errors.length, 3);
  assert.equal(game.toasts.filter((t) => t.title === 'Salvataggio bloccato').length, 1, 'un avviso solo');

  // Eliminare e ricreare resta possibile
  game.deleteHero(WARRIOR);
  assert.ok(game.createHero(WARRIOR, { classId: 'archer' }));
  assert.equal(saved(WARRIOR).classId, 'archer');
});

test('uid: stabile tra i caricamenti, aggiunto ai salvataggi che non lo hanno', () => {
  twoHeroes();
  const { uid } = saved(MAGE);
  assert.ok(uid);
  assert.notEqual(uid, saved(WARRIOR).uid);
  const { uid: _, ...old } = saved(MAGE);
  store.set(slotKeys(MAGE)[0], JSON.stringify(old));
  const [a, b] = [new Game({ sound }), new Game({ sound })];
  a.saveSlot = MAGE;
  b.saveSlot = MAGE;
  assert.ok(loadGame(a) && loadGame(b));
  assert.equal(a.heroUid, b.heroUid, 'due schede ricavano lo stesso');
  a.started = true;
  assert.ok(saveGame(a));
  assert.equal(saved(MAGE).uid, a.heroUid);
});

function assertClean({ coop, profile }, room) {
  assert.equal(coop.session, null);
  assert.equal(coop.playing(), false);
  assert.equal(tab.size, 0, 'token cancellato');
  assert.deepEqual([...body.classes].filter((c) => c.startsWith('coop')), []);
  assert.deepEqual([coop.ui.open, coop.ui.code, coop.ui.busy], [false, '', false]);
  assert.deepEqual([coop.keys, coop.pending, coop.sentSig, coop.wasPlaying], [{}, null, null, false]);
  assert.deepEqual([profile.inMenu, profile.panel, profile.overlay, profile.dungeonSummary, profile.offlineSummary], [true, null, null, null, null]);
  assert.ok(document.getElementById('coop-overlay').classes.has('hidden'));
  for (const server of room.hub.rooms.values()) assert.ok(server.members.size <= 1, 'uscito dalla stanza');
}

test('Cambia Eroe: nessun residuo, e si rientra subito in Solo e in una nuova stanza', async () => {
  const { room, mate } = world();
  const tabA = page(room);
  location.href = `${PAGE}?room=ABCDEF&ws=ws://altrove`;
  await startDuo(tabA, mate);
  reward(tabA.coop, tabA.profile);
  Object.assign(tabA.coop.session.view, { panel: 'role' });
  tabA.coop.keys.w = true;
  tabA.profile.dungeonSummary = { won: true, seq: 1, drops: [] };
  tabA.actions.menu();
  tabA.play(500);
  assertClean(tabA, room);
  assert.deepEqual([location.searchParams.has('room'), location.searchParams.get('ws')], [false, 'ws://altrove'], 'via l’invito, resta il server');

  // Solo, con l'altro eroe
  assert.ok(tabA.profile.selectHero(WARRIOR));
  assert.equal(tabA.profile.hero.classId, 'warrior');
  assert.equal(tabA.profile.saveSlot, WARRIOR);
  tabA.profile.update(1);
  assert.ok(saveGame(tabA.profile));
  assert.equal(saved(MAGE).classId, 'mage');
  tabA.profile.returnToMenu();

  // Di nuovo in Duo, in una stanza nuova
  mate.session.leave();
  await startDuo(tabA, mate, MAGE);
  assert.equal(tabA.coop.session.view.hero.classId, 'mage');
  assert.ok(body.classes.has('coop'));
  tabA.actions.cexit();
  assertClean(tabA, room);
  assert.equal(saved(WARRIOR).classId, 'warrior');
  assert.equal(saved(MAGE).classId, 'mage');
  assert.equal(readIndex().active, MAGE);
});

test('uscire subito dopo un invio non duplica l’oggetto: si aspetta la conferma', async () => {
  const { room, mate } = world();
  const tabA = page(room);
  await startDuo(tabA, mate);
  const { coop, profile, actions, play } = tabA;
  const item = { ...createItem(profile, { slot: 'ring', rarity: 'epic', level: 24 }), name: 'Anello conteso' };
  profile.inventory.push(item);
  const received = () => mate.rewards.filter((r) => r.transfer).length;
  const copies = () => profile.inventory.filter((i) => i.name === item.name).length + received();
  const to = coop.session.room.players.find((p) => p.id !== coop.session.you).id;
  actions.csend(`${item.uid}:${to}`);
  for (let i = 0; i < 60 && !received(); i++) play(1000 / 60);
  assert.equal(received(), 1, 'il compagno l’ha ricevuto');
  actions.cexit();
  play(1000);
  actions.cexit();
  play(500);
  assert.equal(coop.session, null, 'poi si esce');
  assert.equal(copies(), 1);
});
