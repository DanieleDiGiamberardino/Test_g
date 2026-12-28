// Ciclo 2: Eventi di Zona in Solo — proposta, esiti, premi una volta ogni 10 minuti d'account
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, Game, sound, run, saveGame, config, seedRandom, damageMob } from './helpers3b.js';
import { eventGame, begin, slay, spotOf, fight } from './helpers-events.js';

const { offerZoneEvent, startZoneEvent, eventSpots } = await import('../src/game/ZoneEventSystem.js');
const { payZoneEvent, zoneEventWait, claimZoneEvent, waitMessage } = await import('../src/game/ZoneEventRewards.js');
const { ZONE_EVENTS, EVENT_RULES, EVENT_REWARDS, EVENT_FOES } = await import('../src/data/zoneEvents.js');
const { LANDSCAPES } = await import('../src/data/landscape.js');
const { dragonClock } = await import('../src/game/DragonRewards.js');
const { readAccount, isValidAccount, sanitizeAccount, CAMP_KEY } = await import('../src/game/AccountStore.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');
const { enterDungeon, abandonDungeon } = await import('../src/game/DungeonSystem.js');
const { setDifficulty } = await import('../src/game/DifficultySystem.js');
const { interactNearby, orderAt } = await import('../src/game/InteractionSystem.js');

const NOW = 5e12;
beforeEach(() => { resetWorld(); dragonClock.now = () => NOW; });
afterEach(() => { restoreRandom(); dragonClock.now = () => Date.now(); });

const STONE = spotOf('lightshire', 'pietra');
const CART = spotOf('lightshire', 'imboscata');
const RITUAL = spotOf('valscura', 'rituale');
const step = (game, seconds, each = () => {}) => {
  for (let t = 0; t < seconds - 1e-9; t += 0.05) { each(); game.update(0.05); }
};
const immortal = (game) => { game.hero.guard = 1e9; game.hero.hp = game.hero.stats.maxHp; };
const eventMobs = (game) => game.mobs.filter((m) => m.def.event);

test('dati: ogni landmark con evento ha tarature e nemici della regione', () => {
  for (const [zone, { landmarks }] of Object.entries(LANDSCAPES)) {
    for (const l of landmarks) if (l.event) assert.ok(ZONE_EVENTS[l.event], l.id);
    for (const kind of ['light', 'heavy']) assert.ok(config.ENEMY_TYPES[EVENT_FOES[zone][kind]], zone);
  }
});

test('spento: nessuna proposta e nessun tiro casuale in più', () => {
  const trace = (on) => {
    // Stesso mondo in entrambe le partite: il seme nasce anche dall'orologio
    const realNow = Date.now;
    Date.now = () => NOW;
    resetWorld();
    const game = newGame(5);
    Date.now = realNow;
    game.zoneEventsOn = on;
    game.hero.guard = 1e9;
    seedRandom(3);
    let rolls = 0;
    const base = Math.random;
    Math.random = () => { rolls += 1; return base(); };
    run(game, 80);
    return { rolls, event: game.zoneEvent };
  };
  const off = trace(false);
  assert.equal(off.event, null);
  assert.deepEqual(trace(true), off, 'anche acceso, finché non c’è un evento la partita non cambia');
});

test('proposta dopo 90 s, scade dopo 120 s, e l’AFK non la avvia mai', () => {
  const game = eventGame('lightshire', STONE);
  game.auto.enabled = true;
  step(game, EVENT_RULES.every - 1);
  assert.equal(game.zoneEvent, null);
  step(game, 2);
  assert.equal(game.zoneEvent.state, 'offer');
  const { spot } = game.zoneEvent;
  step(game, EVENT_RULES.offer - 5, () => { Object.assign(game.hero, { x: spot.x, y: spot.y }); });
  assert.equal(game.zoneEvent.state, 'offer', 'in AFK resta una proposta');
  step(game, 6);
  assert.equal(game.zoneEvent, null);
  step(game, EVENT_RULES.every + 1);
  assert.notEqual(game.zoneEvent.spot.id, spot.id, 'poi tocca all’altro luogo');
});

test('si avvia con E o col clic, solo da vicino', () => {
  const game = eventGame('lightshire', STONE);
  offerZoneEvent(game, STONE.id);
  game.hero.x += 400;
  assert.equal(startZoneEvent(game), false);
  assert.equal(interactNearby(game), false);
  game.hero.x = STONE.x;
  assert.ok(interactNearby(game));
  assert.equal(game.zoneEvent.state, 'active');
  assert.equal(startZoneEvent(game), false, 'una volta sola');

  offerZoneEvent(game, STONE.id);
  Object.assign(game.hero, { x: STONE.x + 200, y: STONE.y + 20 });
  assert.ok(orderAt(game, STONE.x, STONE.y - 20));
  step(game, 3);
  assert.equal(game.zoneEvent.state, 'active', 'il clic porta l’eroe e avvia');
});

test('Pietra Profanata: 25 s nel cerchio, tre ondate, premio e nessun nemico rimasto', () => {
  const game = eventGame('lightshire', STONE);
  assert.ok(begin(game, STONE));
  assert.equal(game.zoneEvent.level, 7, 'livello dell’eroe entro la fascia della regione');
  const { gold, fragments } = game;
  const home = game.mobs.length;
  Object.assign(game.hero, { x: STONE.x + 300, y: STONE.y });
  step(game, 5, () => immortal(game));
  assert.equal(game.zoneEvent.progress, 0, 'fuori dal cerchio non avanza');
  step(game, 24.9, () => { immortal(game); Object.assign(game.hero, { x: STONE.x, y: STONE.y }); });
  assert.equal(game.zoneEvent.wave, 3);
  assert.equal(game.zoneEvent.progress, 24);
  step(game, 0.3, () => immortal(game));
  assert.equal(game.zoneEvent, null);
  assert.equal(eventMobs(game).length, 0);
  assert.equal(game.mobs.length, home);
  assert.equal(readAccount().sigils, EVENT_REWARDS.sigils);
  assert.ok(game.gold > gold && game.fragments >= fragments + EVENT_REWARDS.fragments);
});

test('Imboscata: tre ondate una dopo l’altra; Rituale: Élite con 2 affissi e un oggetto almeno Raro', () => {
  const ambush = eventGame('lightshire', CART);
  begin(ambush, CART);
  const waves = [];
  step(ambush, 1, () => { immortal(ambush); if (ambush.zoneEvent?.wave > waves.length) { waves.push(ambush.zoneEvent.wave); slay(ambush); } });
  assert.deepEqual(waves, [1, 2, 3]);
  assert.equal(ambush.zoneEvent, null);
  assert.equal(readAccount().sigils, 2);

  const ritual = eventGame('valscura', RITUAL, { level: 18 });
  begin(ritual, RITUAL);
  step(ritual, 0.1, () => immortal(ritual));
  const [leader, ...guards] = eventMobs(ritual);
  assert.equal(leader.def.elite.length, 2);
  assert.equal(guards.length, 2);
  const bag = ritual.inventory.length;
  leader.dead = true;
  step(ritual, 0.1);
  assert.equal(ritual.zoneEvent, null);
  assert.equal(eventMobs(ritual).length, 0, 'le guardie se ne vanno');
  assert.equal(ritual.inventory.length, bag + 1);
  const item = ritual.inventory.at(-1);
  assert.ok(['rare', 'epic', 'legendary'].includes(item.rarity));
  assert.equal(item.level, 13, 'il livello della regione');
});

test('fallisce a tempo scaduto o se resta deserta 10 s, senza premi', () => {
  const late = eventGame('valscura', RITUAL);
  begin(late, RITUAL);
  step(late, ZONE_EVENTS.rituale.limit + 0.2, () => immortal(late));
  assert.equal(late.zoneEvent, null);
  assert.equal(eventMobs(late).length, 0);
  assert.match(late.toasts.at(-1).sub, /tempo scaduto/);

  const gone = eventGame('lightshire', STONE);
  begin(gone, STONE);
  step(gone, 1, () => immortal(gone));
  gone.hero.y += 800;
  step(gone, 9, () => immortal(gone));
  assert.ok(gone.zoneEvent);
  step(gone, 1.5, () => immortal(gone));
  assert.equal(gone.zoneEvent, null);
  assert.match(gone.toasts.at(-1).sub, /abbandonato/);
  assert.equal(readAccount().sigils, 0);
  assert.equal(zoneEventWait('lightshire'), 0, 'chi fallisce non perde il premio');
});

test('i nemici dell’evento non lasciano oro, frammenti né oggetti', () => {
  const game = eventGame('valscura', RITUAL, { level: 18 });
  begin(game, RITUAL);
  step(game, 0.1);
  const { gold, fragments } = game;
  const guard = eventMobs(game)[1];
  const leader = eventMobs(game)[0];
  damageMob(game, guard, 1e9);
  damageMob(game, leader, 1e9);
  assert.equal(game.gold, gold);
  assert.equal(game.fragments, fragments);
  assert.equal(game.drops.length, 0);
});

test('viaggio, spedizione, difficoltà e menu chiudono l’evento senza lasciare nemici', () => {
  const exits = {
    viaggio: (g) => assert.ok(travelTo(g, 'valscura')),
    spedizione: (g) => { assert.ok(enterDungeon(g, 'crypt')); abandonDungeon(g); },
    difficoltà: (g) => assert.ok(setDifficulty(g, 'heroic')),
    menu: (g) => g.returnToMenu(),
  };
  for (const [name, leave] of Object.entries(exits)) {
    const game = eventGame('lightshire', STONE, { clear: false });
    begin(game, STONE);
    step(game, 0.2, () => immortal(game));
    assert.ok(eventMobs(game).length, name);
    leave(game);
    assert.equal(game.zoneEvent, null, name);
    const everywhere = [...game.mobs, ...Object.values(game.zoneState).flatMap((z) => z.mobs)];
    assert.ok(!everywhere.some((m) => m.def.event), name);
  }
});

test('anti-exploit: un premio ogni 10 minuti per regione, tra eroi, schede e ricaricamenti', () => {
  const win = (game) => payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 });
  const first = eventGame('lightshire', STONE);
  assert.ok(win(first));
  assert.equal(win(first), false);
  // Altro eroe, altra scheda, stesso account
  const second = eventGame('lightshire', STONE, { classId: 'mage', keep: true });
  assert.equal(second.camp.sigils, 2);
  const { gold } = second;
  assert.equal(win(second), false);
  assert.equal(second.gold, gold);
  assert.equal(readAccount().sigils, 2);
  // In attesa la regione non propone nulla
  step(second, EVENT_RULES.every + 30);
  assert.equal(second.zoneEvent, null);
  assert.ok(payZoneEvent(second, { zone: 'valscura', event: 'pietra', level: 10 }), 'le altre regioni sì');
  dragonClock.now = () => NOW + 590_000;
  assert.equal(win(second), false);
  dragonClock.now = () => NOW + 596_000;
  assert.ok(win(second), 'tolleranza di pochi secondi');
  assert.equal(claimZoneEvent(second, 'constructor'), false);
  assert.equal(claimZoneEvent(second, 'atlantide'), false);
});

test('orologio spostato indietro: mai più di 10 minuti d’attesa', () => {
  assert.ok(claimZoneEvent(newGame(10), 'lightshire'));
  dragonClock.now = () => NOW - 86_400_000;
  assert.equal(zoneEventWait('lightshire'), 600);
  dragonClock.now = () => NOW + 3_600_000;
  assert.equal(zoneEventWait('lightshire'), 0);
});

test('regione in attesa: messaggio con i minuti residui per eccesso', () => {
  const game = eventGame('lightshire', STONE);
  payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 });
  dragonClock.now = () => NOW + 150_000;
  payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 });
  assert.equal(game.toasts.at(-1).sub, 'Premio di questa regione già riscosso (attesa 8m) — valido nelle altre regioni');
  assert.equal(waitMessage(600), waitMessage(599.1));
  assert.match(waitMessage(3), /attesa 1m/);
});

test('account: campo assente valido, manomesso ripulito, Campo illeggibile mai sovrascritto', () => {
  const { events, ...old } = sanitizeAccount({ sigils: 5 });
  assert.deepEqual(events, {});
  assert.ok(isValidAccount(old));
  assert.ok(!isValidAccount({ ...old, events: 7 }));
  assert.deepEqual(sanitizeAccount({ ...old, events: { lightshire: 'x', valscura: 9, deserto: -1 } }).events, { valscura: 9 });
  const game = eventGame('lightshire', STONE);
  store.set(CAMP_KEY, '{rotto');
  assert.equal(payZoneEvent(game, { zone: 'lightshire', event: 'pietra', level: 7 }), false);
  assert.match(game.toasts.at(-1).sub, /illeggibile/);
  assert.equal(store.get(CAMP_KEY), '{rotto');
});

test('l’evento non entra nel salvataggio', () => {
  const game = eventGame('lightshire', STONE);
  begin(game, STONE);
  step(game, 0.2, () => immortal(game));
  saveGame(game);
  const text = store.get('idle_rpg_save_v1');
  assert.ok(!text.includes('zoneEvent') && !text.includes('eventClock'));
  const again = new Game({ sound });
  assert.equal(again.zoneEvent, null);
});

test('difficoltà: senza mai schivare, al livello della regione si vince quasi sempre', () => {
  const cases = [['lightshire', 5], ['valscura', 18], ['deserto', 18], ['tundra', 25], ['ossidiana', 30]];
  for (const classId of ['warrior', 'mage', 'archer', 'cleric']) {
    let wins = 0;
    let total = 0;
    for (const [zone, level] of cases) {
      for (const spot of eventSpots(zone)) {
        for (const seed of [101, 102]) {
          total += 1;
          if (fight(eventGame(zone, spot, { classId, level, seed, gear: level < 25 ? 'uncommon' : 'rare' }), spot).win) wins += 1;
        }
      }
    }
    assert.ok(wins >= total * 0.7, `${classId}: ${wins}/${total}`);
  }
});
