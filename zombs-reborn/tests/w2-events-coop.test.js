// Ciclo 2: Eventi di Zona in squadra — stesso evento per tutti, premi incassati dal client
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resetWorld, restoreRandom, createItem } from './helpers3b.js';
import { coopGame, hero, member, step, openField, match, netRoom, hello } from './helpers-coop.js';
import { spotOf } from './helpers-events.js';

const { offerZoneEvent } = await import('../src/game/ZoneEventSystem.js');
const { EVENT_RULES, EVENT_REWARDS } = await import('../src/data/zoneEvents.js');
const { collectRewards } = await import('../src/coop/CoopRewards.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { dragonClock } = await import('../src/game/DragonRewards.js');
const { readAccount } = await import('../src/game/AccountStore.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const { INVENTORY_SIZE } = await import('../src/data/config.js');

const NOW = 5e12;
beforeEach(() => { resetWorld(); dragonClock.now = () => NOW; });
afterEach(() => { restoreRandom(); dragonClock.now = () => Date.now(); });

const STONE = spotOf('lightshire', 'pietra');
const CAMPAIGN = { t: 'SETUP', activity: 'campaign' };
const eventMobs = (game) => game.mobs.filter((m) => m.def.event && !m.dead);

function team() {
  const game = coopGame([['warrior', 30], ['cleric', 30]]);
  game.zoneEventsOn = true;
  openField(game, STONE.x, STONE.y);
  Object.assign(game, { mobs: [], packs: [] });
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  return game;
}
const inCircle = (game, ids = ['h1']) => () => { for (const id of ids) Object.assign(hero(game, id), { x: STONE.x, y: STONE.y, guard: 1e9 }); };
const zoneEvents = (game, id) => (collectRewards(member(game, id))?.events || []).filter((e) => e.type === 'zoneEvent');

test('co-op: lo avvia solo il server, da vicino; un compagno nel cerchio basta', () => {
  const game = team();
  offerZoneEvent(game, STONE.id);
  hero(game, 'h2').x += 900;
  game.command('h2', 'INTERACT_EVENT');
  assert.equal(game.zoneEvent.state, 'offer');
  game.command('h1', 'INTERACT_EVENT');
  assert.equal(game.zoneEvent.state, 'active');
  step(game, 25.2, inCircle(game));
  assert.equal(game.zoneEvent, null);
  assert.equal(eventMobs(game).length, 0);
  assert.deepEqual(zoneEvents(game, 'h1'), [{ type: 'zoneEvent', zone: 'lightshire', event: 'pietra', level: 7 }]);
  assert.equal(zoneEvents(game, 'h2').length, 0, 'chi è lontano non prende nulla');
  // Il server non accredita e la regione aspetta
  step(game, EVENT_RULES.every + 5);
  assert.equal(game.zoneEvent, null);
});

test('co-op: disconnesso senza premio, viaggio del Leader senza nemici residui', () => {
  const game = team();
  offerZoneEvent(game, STONE.id);
  game.command('h1', 'INTERACT_EVENT');
  step(game, 20, inCircle(game, ['h1', 'h2']));
  member(game, 'h2').connected = false;
  step(game, 6, inCircle(game, ['h1', 'h2']));
  assert.equal(zoneEvents(game, 'h1').length, 1);
  assert.equal(zoneEvents(game, 'h2').length, 0);

  offerZoneEvent(game, STONE.id);
  game.command('h1', 'INTERACT_EVENT');
  step(game, 1, inCircle(game));
  assert.ok(eventMobs(game).length);
  game.party.runAs('h1', () => assert.ok(travelTo(game, 'valscura')));
  assert.equal(game.zoneEvent, null);
  assert.ok(!Object.values(game.zoneState).some((z) => z.mobs.some((m) => m.def.event)));
});

test('rete: due client vedono lo stesso evento, tempo e avanzamento compresi; chi entra dopo pure', () => {
  const room = match([['warrior', 30], ['cleric', 30]], { setup: CAMPAIGN });
  const { game, players: [a, b] } = room;
  assert.ok(game.zoneEventsOn, 'acceso dal server');
  const stay = () => { inCircle(game, ['h1', 'h2'])(); };
  offerZoneEvent(game, STONE.id);
  room.play(500, stay);
  for (const p of [a, b]) {
    assert.equal(p.session.view.zoneEvent.state, 'offer');
    assert.equal(p.session.view.zoneEvent.spot.id, STONE.id);
  }
  a.session.command('INTERACT_EVENT');
  room.play(6000, stay);
  for (const p of [a, b]) {
    const ev = p.session.view.zoneEvent;
    assert.equal(ev.state, 'active');
    assert.ok(Math.abs(ev.progress - game.zoneEvent.progress) <= 1);
    assert.ok(Math.abs(ev.time - game.zoneEvent.time) < 0.5, `${ev.time} ${game.zoneEvent.time}`);
    assert.equal(p.session.view.lastBanner.title, 'PIETRA PROFANATA');
  }
  const late = room.player('mage', 30);
  late.session.connect({ action: 'join', code: room.code });
  room.play(1500, stay);
  assert.equal(late.session.view.zoneEvent.state, 'active');
  room.play(22000, stay);
  assert.equal(game.zoneEvent, null);
  assert.equal(a.session.view.zoneEvent, null);
  for (const p of [a, b]) assert.equal(p.rewards.flatMap((r) => r.events).filter((e) => e.type === 'zoneEvent').length, 1);
});

test('snapshot: a evento fermo la voce non cambia da un pacchetto all’altro', async () => {
  const { buildState } = await import('../src/net/Snapshot.js');
  const game = team();
  offerZoneEvent(game, STONE.id);
  const seen = new Set();
  step(game, 5, () => seen.add(JSON.stringify(buildState(game, member(game, 'h1')).g.ze)));
  assert.equal(seen.size, 1);
});

const ritual = (level = 18) => ({ events: [{ type: 'zoneEvent', zone: 'valscura', event: 'rituale', level }] });

test('client: il Rituale incassa una volta, sblocca l’aspetto e salva; in attesa nessun oggetto', () => {
  const profile = newGame(30);
  profile.inventory = [];
  const before = JSON.stringify(readAccount().wardrobe);
  // La stanza si ricrea e l'evento si ripete: conta l'attesa del proprio account
  applyRewards(profile, ritual());
  applyRewards(profile, ritual());
  assert.equal(profile.inventory.length, 1);
  assert.equal(readAccount().sigils, EVENT_REWARDS.sigils);
  const [item] = profile.inventory;
  assert.equal(item.level, 18);
  assert.ok(['rare', 'epic', 'legendary'].includes(item.rarity));
  assert.match(profile.toasts.at(-1).sub, /già riscosso \(attesa 10m\) — valido nelle altre regioni/);
  assert.equal(JSON.parse(localStorage.getItem('idle_rpg_save_v1')).inventory.length, 1, 'già su disco');
  // Armi, elmi e corazze hanno un aspetto: si riprova finché ne esce uno
  for (let i = 1; i < 30 && JSON.stringify(readAccount().wardrobe) === before; i++) {
    dragonClock.now = () => NOW + i * 700_000;
    applyRewards(profile, ritual());
  }
  assert.notEqual(JSON.stringify(readAccount().wardrobe), before, 'aspetto sbloccato nel Guardaroba');
});

test('client: zaino pieno e auto-riciclo passano dal flusso normale', () => {
  const full = newGame(30);
  full.inventory = Array.from({ length: INVENTORY_SIZE }, () => ({ ...createItem(full, { rarity: 'epic', level: 30 }), locked: true }));
  const kept = full.inventory.map((i) => i.uid);
  const { gold } = full;
  applyRewards(full, ritual());
  assert.deepEqual(full.inventory.map((i) => i.uid), kept, 'nessun pezzo protetto va perso');
  assert.ok(full.gold > gold && full.fragments > EVENT_REWARDS.fragments, 'il pezzo nuovo diventa Oro e Frammenti');

  dragonClock.now = () => NOW + 700_000;
  const auto = newGame(30);
  auto.inventory = [];
  Object.assign(auto.autoSalvage, { rare: true, epic: true });
  for (let i = 0; i < 6; i++) {
    dragonClock.now = () => NOW + (i + 2) * 700_000;
    applyRewards(auto, ritual());
  }
  assert.ok(auto.inventory.every((i) => i.rarity === 'legendary'), 'Rari ed Epici riciclati subito');
  assert.match(auto.toasts.map((t) => t.sub).join('|'), /riciclato/);
});

test('client: dati manomessi non pagano, e il livello non supera l’eroe', () => {
  const profile = newGame(20);
  profile.inventory = [];
  for (const e of [{ zone: 'atlantide', event: 'pietra' }, { zone: 'valscura', event: 'toString' }, { zone: '__proto__', event: 'rituale' }]) {
    applyRewards(profile, { events: [{ type: 'zoneEvent', level: 5, ...e }] });
  }
  assert.equal(readAccount().sigils, 0);
  applyRewards(profile, ritual(999));
  assert.equal(profile.inventory[0].level, 20);
});

test('avvisi: quelli del profilo compaiono anche se la vista co-op ne ha già mostrati di più', async () => {
  const { renderToasts } = await import('../src/ui/Toast.js');
  const shown = [];
  const node = () => ({ children: [], append(...kids) { this.children.push(...kids); }, remove() {} });
  const before = globalThis.document;
  globalThis.document = { createElement: node, getElementById: () => ({ append: (el) => shown.push(el.children[1].textContent) }) };
  try {
    const [profile, view] = [newGame(10), newGame(10)];
    profile.toasts = [];
    view.toasts = [];
    for (const n of ['a', 'b', 'c']) view.pushToast('vista', n, 0);
    renderToasts(view);
    profile.toastSeq = 0;
    profile.pushToast('premio', 'attesa', 0);
    view.toasts = [...view.toasts, ...profile.toasts.splice(0)];
    renderToasts(view);
    renderToasts(view);
    assert.deepEqual(shown, ['a', 'b', 'c', 'attesa']);
  } finally {
    globalThis.document = before;
  }
});

test('un client col protocollo 7 viene rifiutato', () => {
  assert.equal(PROTOCOL, 9);
  const { client, run } = netRoom();
  const c = client();
  hello(c, 'create', 'warrior', 30);
  run(300);
  assert.ok(c.last('WELCOME'));
  const old = client();
  old.send({ t: 'HELLO_HERO', v: 7, action: 'create' });
  run(300);
  assert.equal(old.last('ERROR').code, 'version');
});
