// Banco degli Eventi di Zona: un eroe vicino al luogo, che attacca i nemici dell'evento senza mai schivare
import { Game, sound, store, refill, createItem, config, seedRandom } from './helpers3b.js';

const { offerZoneEvent, startZoneEvent, eventSpots } = await import('../src/game/ZoneEventSystem.js');
const { loadZone } = await import('../src/game/ZoneSystem.js');

export const spotOf = (zone, event) => eventSpots(zone).find((s) => s.event === event);

// Eroe accanto al landmark, zona pronta e motore acceso. `keep`: conserva l'account già scritto
export function eventGame(zone, spot, { classId = 'warrior', level = 30, seed = 100, gear = 'rare', keep = false, clear = true } = {}) {
  if (!keep) store.clear();
  seedRandom(seed);
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  game.hero.level = level;
  game.worldSeed = seed;
  for (const { id } of config.GEAR_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: gear, level });
  if (level >= 25) for (const { id } of config.GEAR_SLOTS) game.enhance[id] = 5;
  if (zone !== 'lightshire') {
    game.currentZone = zone;
    loadZone(game);
  }
  if (clear) Object.assign(game, { mobs: [], packs: [] });
  game.zoneEventsOn = true;
  Object.assign(game.hero, { x: spot.x + 30, y: spot.y + 40 });
  refill(game);
  return game;
}

export function begin(game, spot) {
  offerZoneEvent(game, spot.id);
  return startZoneEvent(game);
}

// Abbatte subito tutti i nemici dell'evento
export const slay = (game) => { for (const m of game.mobs) if (m.def.event) Object.assign(m, { hp: 0, dead: true }); };

export function fight(game, spot) {
  begin(game, spot);
  game.auto.enabled = true;
  const start = game.time;
  const { hero } = game;
  const range = (o) => Math.hypot(o.x - hero.x, o.y - hero.y);
  while (game.zoneEvent && !hero.dead) {
    const near = game.mobs.filter((m) => m.def.event && !m.dead).sort((a, b) => range(a) - range(b))[0];
    const inside = near && Math.hypot(near.x - spot.x, near.y - spot.y) < 180;
    hero.order = near && (spot.event !== 'pietra' || inside) ? { kind: 'attack', target: near } : null;
    if (!hero.order) {
      hero.attackTarget = null;
      game.auto.hold = 1;
      hero.moveTarget = { x: spot.x, y: spot.y };
    }
    game.auto.retreating = false;
    game.update(1 / 60);
  }
  return { win: game.eventClock.waits[game.currentZone] > 0, time: game.time - start };
}
