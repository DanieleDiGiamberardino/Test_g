// Co-op: l'aspetto viaggia nella card di stanza e il bottino di squadra sblocca il Guardaroba del client
import test from 'node:test';
import assert from 'node:assert/strict';
import { match, netRoom, coopGame, member } from './helpers-coop.js';
import { store, sound, Game, createItem, saveGame } from './helpers3b.js';

const { Save } = await import('../src/core/Save.js');
const { CAMP_KEY, readAccount } = await import('../src/game/AccountStore.js');
const { buildState } = await import('../src/net/Snapshot.js');
const { dropItem } = await import('../src/game/LootSystem.js');
const { applyRewards } = await import('../src/net/applyRewards.js');
const { createView } = await import('../src/net/CoopView.js');
const { applyState } = await import('../src/net/ViewState.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const { INVENTORY_SIZE } = (await import('./helpers3b.js')).config;

const CAMPAIGN = { t: 'SETUP', activity: 'campaign' };
const dressed = (game) => {
  for (const slot of ['helm', 'armor']) game.equipped[slot] = createItem(game, { slot, level: 45, setId: 'void' });
  Object.assign(game.enhance, { weapon: 10, armor: 8 });
};

// Il salvataggio di uno slot rimesso sul disco del client, aperto dal gioco vero
function profileOf(payload, tweak) {
  store.clear();
  Save.save(structuredClone(payload.save));
  store.set(CAMP_KEY, JSON.stringify(payload.camp));
  const game = new Game({ sound });
  game.hero.dead = false;
  tweak?.(game);
  saveGame(game);
  return game;
}

// Il messaggio che il client manda dopo un cambio sulla scheda Personaggio
function update(payload, change) {
  const game = profileOf(payload, change);
  return { t: 'UPDATE_HERO', save: Save.load(), camp: game.camp, slot: 1 };
}

function duo(options = {}, extra = { tweak: dressed }) {
  const room = match([['warrior', 30, extra], ['cleric', 30]], options);
  const [a, b] = room.players;
  const id = a.session.you;
  const seen = () => b.session.view.allies.get(id).look;
  const send = (change) => { a.session.send(update(a.payload, change)); room.play(700); };
  return { ...room, a, b, id, seen, send };
}

test('il compagno vede Set, aure e accento; Trasmog ed elmo nascosto cambiano a partita in corso', () => {
  const { seen, send } = duo({ setup: CAMPAIGN });
  assert.equal(PROTOCOL, 7);
  assert.deepEqual(seen(), { classId: 'warrior', weapon: 'rare.2', helm: 'set.void', armor: 'set.void', accent: 'void', auraW: 3, auraA: 2 });
  send((game) => { game.transmog = { weapon: 'legendary.4', helm: null, armor: 'set.ashen', hideHelm: true }; });
  assert.deepEqual(seen(), { classId: 'warrior', weapon: 'legendary.4', helm: 'x', armor: 'set.ashen', accent: null, auraW: 3, auraA: 2 });
});

test('in Spedizione il compagno continua a vedere l’aspetto con cui si è entrati', () => {
  const { seen, send } = duo();
  send((game) => { game.transmog = { weapon: 'legendary.4', helm: null, armor: null, hideHelm: true }; });
  assert.equal(seen().weapon, 'rare.2');
  assert.equal(seen().helm, 'set.void');
});

test('nessun campo di aspetto nello snapshot: viaggia solo la card', () => {
  const game = coopGame([['warrior', 30, { tweak: dressed }], ['cleric', 30]]);
  const json = JSON.stringify(buildState(game, member(game, 'h2')));
  for (const key of ['"look"', '"transmog"', 'set.void', 'rare.2']) assert.ok(!json.includes(key), key);
});

test('una card malevola o vecchia diventa l’aspetto base', () => {
  const host = netRoom();
  const game = coopGame();
  const view = createView(importHero(host.player('warrior', 30).payload, sound), { sound });
  view.youId = 'h2';
  const state = buildState(game, member(game, 'h2'));
  for (const look of [undefined, 'boh', ['<svg>', 'set.nessuno', {}, 'x', 99, -1], { weapon: 'legendary.4' }]) {
    applyState(view, state, { seed: game.seed, cards: new Map([['h1', { id: 'h1', classId: 'warrior', name: 'A', look }]]) });
    const ally = view.allies.get('h1');
    const { auraW, auraA, ...shape } = ally.look;
    assert.deepEqual(shape, { classId: 'warrior', weapon: null, helm: null, armor: null, accent: null });
    for (const stage of [auraW, auraA]) assert.ok([0, 1, 2, 3].includes(stage), `aura fuori scala: ${stage}`);
  }
});

// Il server lascia cadere due pezzi ai piedi dell'eroe: uno si raccoglie, l'altro va nell'Auto-Ricicla
function loot() {
  const room = duo({ setup: CAMPAIGN }, { tweak: (g) => { g.autoSalvage.rare = true; } });
  const { game, id, a } = room;
  game.party.runAs(id, () => {
    dropItem(game, game.hero, createItem(game, { slot: 'helm', rarity: 'epic', level: 60 }), { spread: 0, silent: true });
    dropItem(game, game.hero, createItem(game, { slot: 'armor', rarity: 'rare', level: 45 }), { spread: 0, silent: true });
  });
  const disk = JSON.stringify([...store]);
  const from = a.rewards.length;
  room.play(1500);
  assert.equal(JSON.stringify([...store]), disk, 'il server non scrive sul disco del client');
  const rewards = a.rewards.slice(from).filter((r) => r.items.length);
  const items = rewards.flatMap((r) => r.items);
  assert.equal(items.find((i) => i.item.slot === 'helm')?.salvaged, false);
  assert.equal(items.find((i) => i.item.slot === 'armor')?.salvaged, true);
  return { payload: a.payload, rewards };
}

test('bottino Co-op: raccolti e auto-riciclati sbloccano l’aspetto sul client, senza doppioni', () => {
  const { payload, rewards } = loot();
  const profile = profileOf(payload);
  assert.ok(!readAccount().wardrobe.helm.includes('epic.4'));
  for (const data of [...rewards, ...rewards]) applyRewards(profile, structuredClone(data));
  const { wardrobe } = readAccount();
  assert.equal(wardrobe.helm.filter((l) => l === 'epic.4').length, 1);
  assert.equal(wardrobe.armor.filter((l) => l === 'rare.3').length, 1);
  assert.ok(profile.camp.wardrobe.helm.includes('epic.4'));
});

test('bottino Co-op a zaino pieno: l’aspetto si sblocca lo stesso', () => {
  const { payload, rewards } = loot();
  const profile = profileOf(payload, (game) => {
    game.inventory = Array.from({ length: INVENTORY_SIZE }, () => createItem(game, { slot: 'boots', rarity: 'legendary', level: 1 }));
  });
  for (const data of rewards) applyRewards(profile, structuredClone(data));
  assert.equal(profile.inventory.length, INVENTORY_SIZE);
  assert.ok(readAccount().wardrobe.helm.includes('epic.4'));
  assert.ok(readAccount().wardrobe.armor.includes('rare.3'));
});
