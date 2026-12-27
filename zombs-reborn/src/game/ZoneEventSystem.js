// Eventi di Zona: proposta su un landmark, attivazione a mano, ondate ed esito. Si accendono con
// `game.zoneEventsOn` (`main.js` e `server/RoomSim.js`): senza, nessun effetto e nessun tiro.
// I nemici dell'evento (`def.event`) non lasciano oro né oggetti: il premio arriva solo alla fine
import { ENEMY_TYPES, ZONES } from '../data/config.js';
import { ZONE_EVENTS, EVENT_FOES, EVENT_RULES, EVENT_REWARDS } from '../data/zoneEvents.js';
import { landscapeOf } from '../data/landscape.js';
import { RNG } from '../core/RNG.js';
import { getDifficulty, scaleMob, zoneLevels } from './DifficultySystem.js';
import { createMob, scaleToLevel } from './SpawnSystem.js';
import { makeElite, pickAffixes } from './EliteSystem.js';
import { resolveCollisions } from './WorldSystem.js';
import { addFloatingText, addRing } from './Effects.js';
import { dropZoneEvent } from './ZoneEventState.js';
import { payZoneEvent, zoneEventWait } from './ZoneEventRewards.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const aliveHeroes = (game) => (game.party ? game.party.alive().map((m) => m.hero) : game.hero.dead ? [] : [game.hero]);
const foesOf = (game) => game.mobs.filter((m) => m.def.event && !m.dead);

function eventRng(game) {
  game.eventClock.rolls += 1;
  return new RNG(game.worldSeed).fork(`event_${game.currentZone}_${game.eventClock.rolls}`);
}

export const eventSpots = (zoneId) => landscapeOf(zoneId).landmarks.filter((l) => l.event);

// Secondi prima della prossima proposta possibile qui. In squadra l'attesa è della stanza, non dei singoli
export function regionWait(game, zoneId = game.currentZone) {
  const room = (game.eventClock.waits[zoneId] || 0) - game.time;
  return Math.max(0, room, game.party ? 0 : zoneEventWait(zoneId, game.camp));
}

function propose(game, dt) {
  const clock = game.eventClock;
  if (!aliveHeroes(game).length) return;
  clock.idle += dt;
  if (clock.idle < EVENT_RULES.every || regionWait(game) > 0) return;
  clock.idle = 0;
  offerZoneEvent(game);
}

// `spotId`: un luogo preciso (test e strumenti), altrimenti a turno tra quelli della regione
export function offerZoneEvent(game, spotId = null) {
  const spots = eventSpots(game.currentZone);
  const spot = spots.find((s) => s.id === spotId)
    || eventRng(game).pick(spots.length > 1 ? spots.filter((s) => s.id !== game.eventClock.last) : spots);
  if (!spot) return false;
  dropZoneEvent(game);
  game.eventClock.last = spot.id;
  game.zoneEvent = {
    type: spot.event, spot, state: 'offer', endsAt: game.time + EVENT_RULES.offer, time: EVENT_RULES.offer,
    progress: 0, goal: goalOf(spot.event),
  };
  // In AFK resta la riga nel tracker, senza avvisi ripetuti
  if (!game.party && !game.auto.enabled) game.pushToast(`Evento: ${ZONE_EVENTS[spot.event].name}`, `${spot.name} • raggiungilo e premi [E]`);
  return true;
}

function goalOf(type) {
  const def = ZONE_EVENTS[type];
  if (type === 'pietra') return def.hold;
  return type === 'rituale' ? 1 : def.waves.flat().length;
}

export const canStartEvent = (game) => Boolean(game.zoneEventsOn) && game.zoneEvent?.state === 'offer' && !game.dungeon
  && !game.hero.dead && dist(game.hero, game.zoneEvent.spot) <= EVENT_RULES.startRange;

export function startZoneEvent(game) {
  if (!canStartEvent(game)) return false;
  const ev = game.zoneEvent;
  const def = ZONE_EVENTS[ev.type];
  const [lo, hi] = zoneLevels(game, ZONES[game.currentZone]);
  Object.assign(ev, {
    state: 'active', endsAt: game.time + def.limit, time: def.limit, level: Math.max(lo, Math.min(hi, game.hero.level)),
    rng: eventRng(game), wave: 0, clock: 0, waveAt: 0, spawned: 0, held: 0, away: 0, leader: null,
  });
  game.pushBanner('boss', 'EVENTO', def.name.toUpperCase(), def.goal, def.color, 2600);
  addFloatingText(game, ev.spot.x, ev.spot.y - 70, def.name.toUpperCase(), def.color, 2);
  addRing(game, ev.spot.x, ev.spot.y, def.radius, def.color, 0.6);
  game.sound.playRoar();
  game.emitHud();
  return true;
}

// I valori base di alcuni nemici partono da un livello più alto dell'1
function foeDef(game, id, level, leads) {
  const base = ENEMY_TYPES[id];
  const difficulty = getDifficulty(game);
  const def = difficulty.floor ? scaleMob(base, level, difficulty) : { ...scaleToLevel(base, level - base.level + 1), level };
  const { foeHp, foeDamage, leaderHp, leaderDamage } = EVENT_RULES;
  const { power } = EVENT_FOES[game.currentZone];
  return { ...def, hp: Math.round(def.hp * (leads ? leaderHp : foeHp) * power), damage: Math.round(def.damage * (leads ? leaderDamage : foeDamage) * power) };
}

function spawnWave(game, ev) {
  const def = ZONE_EVENTS[ev.type];
  const { rng, spot, level } = ev;
  const pack = { spawn: { id: 'zone_event', respawn: 0 }, x: spot.x, y: spot.y, alive: 0, timer: 0 };
  const kinds = def.waves[ev.wave];
  const turn = rng.range(0, Math.PI * 2);
  kinds.forEach((kind, i) => {
    const foes = EVENT_FOES[game.currentZone];
    const id = ENEMY_TYPES[foes[kind]].level <= level ? foes[kind] : foes.light;
    const leads = ev.type === 'rituale' && i === 0;
    let mobDef = foeDef(game, id, level, leads);
    if (leads) {
      const affixes = pickAffixes([def.affixes, def.affixes], () => rng.next(), game.difficulty);
      mobDef = { ...makeElite(mobDef, affixes, {}), name: def.leader };
    }
    mobDef = { ...mobDef, event: true, leash: EVENT_RULES.leash, gold: [0, 0], dropChance: 0, dropCount: 0, fragments: 0, setDrop: undefined };
    const a = turn + (i / kinds.length) * Math.PI * 2;
    const at = { x: spot.x + Math.cos(a) * EVENT_RULES.spawn, y: spot.y + Math.sin(a) * EVENT_RULES.spawn, radius: mobDef.radius };
    resolveCollisions(game, at);
    const mob = createMob(mobDef, pack, at.x, at.y);
    mob.state = 'chase';
    pack.alive += 1;
    game.mobs.push(mob);
    addRing(game, at.x, at.y, mobDef.radius + 16, def.color, 0.5);
    if (leads) ev.leader = mob;
  });
  ev.wave += 1;
  ev.waveAt = ev.clock;
  ev.spawned += kinds.length;
}

// Ogni regola fa entrare le ondate, aggiorna l'avanzamento e dice se l'obiettivo è raggiunto
const RULES = {
  pietra(game, ev, dt, heroes) {
    const def = ZONE_EVENTS.pietra;
    if (ev.wave < def.waves.length && ev.clock >= ev.wave * def.waveEvery) spawnWave(game, ev);
    if (heroes.some((h) => dist(h, ev.spot) <= def.radius)) ev.held += dt;
    ev.progress = Math.min(def.hold, Math.floor(ev.held + 1e-6));
    return ev.progress >= def.hold;
  },
  rituale(game, ev) {
    if (!ev.wave) spawnWave(game, ev);
    ev.progress = ev.leader.dead ? 1 : 0;
    return ev.leader.dead;
  },
  imboscata(game, ev) {
    const def = ZONE_EVENTS.imboscata;
    const left = foesOf(game).length;
    if (ev.wave < def.waves.length && (!left || ev.clock - ev.waveAt >= def.waveEvery)) spawnWave(game, ev);
    const alive = foesOf(game).length;
    ev.progress = ev.spawned - alive;
    return ev.wave === def.waves.length && !alive;
  },
};

function finish(game, ev, reason) {
  const def = ZONE_EVENTS[ev.type];
  const zone = game.currentZone;
  const { spot, type, level } = ev;
  dropZoneEvent(game);
  if (reason) {
    addFloatingText(game, spot.x, spot.y - 145, `EVENTO FALLITO: ${reason}`, '#f87171', 2.4);
    if (!game.party) game.pushToast(`${def.name}: fallito`, reason);
    game.emitHud();
    return;
  }
  game.eventClock.waits[zone] = game.time + EVENT_REWARDS.wait;
  addFloatingText(game, spot.x, spot.y - 145, 'EVENTO COMPLETATO', '#facc15', 2.4);
  addRing(game, spot.x, spot.y, def.radius, '#facc15', 0.8);
  game.sound.playDawn();
  const result = { zone, event: type, level };
  if (!game.party) payZoneEvent(game, result);
  // Il server non accredita: ogni client incassa con l'attesa del proprio account
  else for (const m of game.party.members.values()) {
    if (m.connected && dist(m.hero, spot) <= EVENT_RULES.range) m.out.events.push({ type: 'zoneEvent', ...result });
  }
  game.emitHud();
}

export function updateZoneEvent(game, dt) {
  if (!game.zoneEventsOn || game.dungeon) return;
  const ev = game.zoneEvent;
  if (!ev) {
    propose(game, dt);
    return;
  }
  ev.time = Math.max(0, ev.endsAt - game.time);
  if (ev.state === 'offer') {
    if (ev.time <= 0) dropZoneEvent(game);
    return;
  }
  ev.clock += dt;
  const heroes = aliveHeroes(game).filter((h) => dist(h, ev.spot) <= EVENT_RULES.range);
  ev.away = heroes.length ? 0 : ev.away + dt;
  // Chi è tornato indietro riprende la caccia
  if (heroes.length) for (const m of game.mobs) if (m.def.event && m.state === 'idle') m.state = 'chase';
  if (RULES[ev.type](game, ev, dt, heroes)) finish(game, ev);
  else if (ev.time <= 0) finish(game, ev, 'tempo scaduto');
  else if (ev.away >= EVENT_RULES.away) finish(game, ev, 'luogo abbandonato');
}
