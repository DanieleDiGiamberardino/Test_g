// Impalcatura dei test di squadra: salvataggi veri di partenza e una CoopGame con 2-3 eroi
import { sound, seedRandom, store, createItem, config, Game, refill } from './helpers3b.js';

const { saveGame } = await import('../src/game/SaveSystem.js');
const { Save } = await import('../src/core/Save.js');
const { CoopGame } = await import('../src/coop/CoopGame.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { Rooms } = await import('../server/Rooms.js');
const { MemoryNetwork } = await import('../src/net/InMemoryTransport.js');
const { ClientSession } = await import('../src/net/ClientSession.js');
const { createView } = await import('../src/net/CoopView.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const { FIXED_STEP_MS } = config;

export const DT = 1 / 60;

// Il salvataggio di uno slot, com'è su disco
export function makeSave(classId = 'warrior', level = 30, { name = '', gear = 'rare', tweak = null } = {}) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId, name });
  game.hero.level = level;
  for (const { id } of config.GEAR_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: gear, level });
  refill(game);
  tweak?.(game);
  saveGame(game);
  return { save: Save.load(), camp: game.camp, slot: 1 };
}

// `specs`: elenco di [classe, livello]; gli id sono h1, h2, h3
export function coopGame(specs = [['warrior', 30], ['cleric', 30]], { seed = 77, ...options } = {}) {
  seedRandom(seed);
  const saves = specs.map(([classId, level, extra]) => makeSave(classId, level, extra));
  const game = new CoopGame({ sound, seed, ...options });
  saves.forEach((payload, i) => game.addHero(`h${i + 1}`, importHero(payload, sound)));
  return game;
}

export const hero = (game, id) => game.party.members.get(id).hero;
export const member = (game, id) => game.party.members.get(id);

export function step(game, seconds, each = () => {}) {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    each(i);
    game.update(DT);
  }
}

// Eroi in campo aperto, vicini, senza ostacoli
export function openField(game, x = 1440, y = 900) {
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  [...game.party.members.values()].forEach((m, i) => Object.assign(m.hero, { x: x + i * 30, y }));
}

// Stanza vera su rete finta: `run(ms)` fa avanzare rete e server insieme
export function netRoom({ latency = 50, jitter = 20, seed = 7 } = {}) {
  const hub = new Rooms({ seed: 1234 });
  const net = new MemoryNetwork(hub, { latency, jitter, seed });
  let debt = 0;
  const run = (ms) => {
    for (let t = 0; t < ms; t += FIXED_STEP_MS) {
      net.advance(FIXED_STEP_MS);
      hub.tick();
      debt += 1;
    }
    return debt;
  };
  const client = () => {
    const transport = net.connect();
    const inbox = [];
    transport.on('message', (m) => inbox.push(m));
    return {
      transport,
      inbox,
      send: (m) => transport.send(m),
      last: (t) => inbox.findLast((m) => m.t === t),
      all: (t) => inbox.filter((m) => m.t === t),
    };
  };
  // Un client vero (sessione, predizione, vista) che gira insieme alla stanza
  const sessions = [];
  const player = (classId, level, extra = {}) => {
    const payload = makeSave(classId, level, extra);
    const rewards = [];
    const session = new ClientSession({
      open: () => net.connect(),
      hello: () => payload,
      createView: () => createView(importHero(payload, sound), { sound }),
      onRewards: (data) => rewards.push(data),
    });
    const entry = { session, rewards, payload, input: { x: 0, y: 0 } };
    sessions.push(entry);
    return entry;
  };
  const play = (ms, each = () => {}) => {
    for (let t = 0; t < ms - 1e-6; t += FIXED_STEP_MS) {
      for (const s of sessions) s.session.tick(s.input);
      net.advance(FIXED_STEP_MS);
      hub.tick();
      for (const s of sessions) s.session.frame(DT);
      each();
    }
  };
  return { hub, net, run, client, player, play };
}

// Due o tre client veri già in partita
export function match(specs, { setup = { t: 'SETUP', activity: 'dungeon', expedition: 'crypt' }, ...options } = {}) {
  const room = netRoom(options);
  const players = specs.map(([classId, level, extra]) => room.player(classId, level, extra));
  players[0].session.connect({ action: 'create' });
  room.play(400);
  const { code } = players[0].session.room;
  for (const p of players.slice(1)) {
    p.session.connect({ action: 'join', code });
    room.play(400);
  }
  players[0].session.send(setup);
  room.play(300);
  for (const p of players) p.session.send({ t: 'READY', ready: true });
  room.play(4000);
  const server = room.hub.rooms.get(code);
  return { ...room, players, code, server, game: server.sim.game };
}

export function hello(client, action, classId, level, { code, name, gear, tweak, camp } = {}) {
  const payload = makeSave(classId, level, { name, gear, tweak });
  client.send({ t: 'HELLO_HERO', v: PROTOCOL, action, code, ...payload, ...(camp ? { camp } : {}) });
}
