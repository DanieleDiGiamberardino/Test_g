import { STATIONS } from '../data/camp.js';
import { ZONES } from '../data/config.js';
import { getZone, canTravel, travelTo } from './ZoneSystem.js';
import { holdAuto } from './AutoPilot.js';
import { openStation } from './CampSystem.js';
import { canCollect } from './LootSystem.js';
import { addFloatingText } from './Effects.js';
import { canStartEvent, startZoneEvent } from './ZoneEventSystem.js';
import { interactables, openChest, useShrine } from './DungeonInteract.js';

const MOB_PICK_PAD = 10;
const DROP_PICK_RADIUS = 20;
const NPC_PICK_RADIUS = 28;
const PORTAL_PICK_RADIUS = 40;
const STATION_PICK_RADIUS = 34;
const EVENT_PICK_RADIUS = 64;
export const INTERACT_RANGE = 70;

export function clearOrder(game) {
  game.hero.order = null;
}

export function findTarget(game, x, y) {
  const near = (o, r) => Math.hypot(o.x - x, o.y - y) <= r;
  const mob = game.mobs.find((m) => !m.dead && near(m, m.radius + MOB_PICK_PAD));
  if (mob) return { kind: 'attack', target: mob };
  const drop = game.drops.find((d) => near(d, DROP_PICK_RADIUS));
  if (drop) return { kind: 'drop', target: drop };
  if (game.dungeon) return interactables(game).find((s) => near(s.target, PORTAL_PICK_RADIUS)) || null;
  const zone = getZone(game);
  const ev = game.zoneEvent;
  if (ev?.state === 'offer' && near({ x: ev.spot.x, y: ev.spot.y - 24 }, EVENT_PICK_RADIUS)) return { kind: 'event', target: ev.spot };
  const station = Object.keys(STATIONS).find((id) => near(zone.camp[id], STATION_PICK_RADIUS));
  if (station) return { kind: 'station', target: { id: station, ...zone.camp[station] } };
  if (near(zone.stash, PORTAL_PICK_RADIUS)) return { kind: 'stash', target: zone.stash };
  if (zone.portal && near(zone.portal, PORTAL_PICK_RADIUS)) return { kind: 'portal', target: zone.portal };
  const waypoint = zone.waypoints.find((w) => near(w, PORTAL_PICK_RADIUS));
  if (waypoint) return { kind: 'waypoint', target: waypoint };
  const entrance = zone.entrances.find((e) => near(e, PORTAL_PICK_RADIUS));
  if (entrance) return { kind: 'entrance', target: entrance };
  const exit = zone.exits.find((e) => near(e, PORTAL_PICK_RADIUS));
  if (exit) return { kind: 'exit', target: exit };
  const npc = zone.npcs.find((n) => near(n, NPC_PICK_RADIUS));
  return npc ? { kind: 'npc', target: npc } : null;
}

function interact(game, npc) {
  const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
  addFloatingText(game, npc.x, npc.y - 40, line, '#fde68a', 2.8);
  if (npc.questGiver) game.panel = 'quest';
  game.emitHud();
}

function useExit(game, exit) {
  if (canTravel(game, exit.to)) travelTo(game, exit.to, { viaGate: true });
  else addFloatingText(game, exit.x, exit.y + 50, ZONES[exit.to].unlock.hint, '#fca5a5', 2.8);
}

export function arrive(game, { kind, target }) {
  // In squadra il server muove solo i passaggi: finestre e battute le apre il client di chi arriva
  if (game.party && !['exit', 'chest', 'shrine', 'event'].includes(kind)) return;
  if (kind === 'chest') openChest(game, target);
  else if (kind === 'shrine') useShrine(game);
  else if (kind === 'event') startZoneEvent(game);
  else if (kind === 'portal' || kind === 'stash') {
    game.panel = kind === 'portal' ? 'dungeon' : 'stash';
    game.emitHud();
  } else if (kind === 'entrance') {
    // Il pannello si apre già sulla spedizione di quell'arco
    game.dungeonPick = target.id;
    game.panel = 'dungeon';
    game.emitHud();
  } else if (kind === 'waypoint') {
    game.mapTab = 'travel';
    game.panel = 'map';
    game.emitHud();
  } else if (kind === 'station') openStation(game, target.id);
  else if (kind === 'exit') useExit(game, target);
  else interact(game, target);
}

// Tasto E: la stazione, il Baule, il Portale, l'NPC (in spedizione: baule o Santuario) più vicino, se a portata
export function interactNearby(game) {
  if (game.hero.dead) return false;
  if (canStartEvent(game)) {
    clearOrder(game);
    return startZoneEvent(game);
  }
  const zone = game.dungeon ? null : getZone(game);
  const spots = game.dungeon ? interactables(game) : [
    ...Object.keys(STATIONS).map((id) => ({ kind: 'station', target: { id, ...zone.camp[id] } })),
    { kind: 'stash', target: zone.stash },
    ...(zone.portal ? [{ kind: 'portal', target: zone.portal }] : []),
    ...zone.npcs.map((npc) => ({ kind: 'npc', target: npc })),
    ...zone.waypoints.map((w) => ({ kind: 'waypoint', target: w })),
    ...zone.entrances.map((e) => ({ kind: 'entrance', target: e })),
  ];
  const range = ({ target }) => Math.hypot(target.x - game.hero.x, target.y - game.hero.y);
  const found = spots.filter((s) => range(s) <= INTERACT_RANGE).sort((a, b) => range(a) - range(b))[0];
  if (!found) return false;
  clearOrder(game);
  arrive(game, found);
  return true;
}

// Clic sul mondo (coordinate di gioco). Sul terreno vuoto non succede nulla.
export function orderAt(game, x, y) {
  const order = findTarget(game, x, y);
  if (!order) return false;
  holdAuto(game);
  game.lastManualInput = game.time;
  const hero = game.hero;
  // Un attacco ordinato chiude la schivata, i-frame compresi
  if (order.kind === 'attack') Object.assign(hero, { dodge: null, mount: null });
  hero.order = order;
  hero.attackTarget = order.kind === 'attack' ? order.target : null;
  hero.moveTarget = null;
  updateOrder(game);
  return true;
}

export function updateOrder(game) {
  const hero = game.hero;
  const order = hero.order;
  if (!order) return;
  const { kind, target } = order;

  if (hero.dead) { clearOrder(game); return; }
  if (kind === 'attack') {
    if (target.dead) { clearOrder(game); hero.attackTarget = null; return; }
    hero.attackTarget = target;
    return;
  }
  if (kind === 'drop') {
    if (!game.drops.includes(target) || !canCollect(game, target)) {
      clearOrder(game);
      hero.moveTarget = null;
      return;
    }
    hero.moveTarget = { x: target.x, y: target.y };
    return;
  }
  if (Math.hypot(target.x - hero.x, target.y - hero.y) <= INTERACT_RANGE) {
    clearOrder(game);
    hero.moveTarget = null;
    arrive(game, order);
    return;
  }
  hero.moveTarget = { x: target.x, y: target.y };
}
