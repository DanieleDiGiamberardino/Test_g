// Dove si completa la Taglia in evidenza: regione, varco o luogo. Solo un'indicazione discreta:
// AFK e Campagna seguono ancora `ObjectiveGuide.js`
import { ZONES, ENEMY_TYPES } from '../data/config.js';
import { BOUNTY_BY_ID } from '../data/bounties.js';
import { getZone } from './ZoneSystem.js';
import { firstStep } from './ObjectiveGuide.js';
import { isComplete } from './BountySystem.js';
import { eventSpots, regionWait } from './ZoneEventSystem.js';

// La Taglia da mostrare: quella da riscattare, altrimenti la più avanzata
export function pinnedBounty(game) {
  const ratio = (b) => b.progress / BOUNTY_BY_ID[b.id].goal;
  return [...game.bounties.active].sort((a, b) => ratio(b) - ratio(a))[0] || null;
}

function towards(game, matches) {
  const exit = firstStep(game, (id) => matches(ZONES[id]));
  return exit ? { label: `➜ ${exit.name}`, point: exit } : null;
}

function spawnHint(game, matches) {
  const { hero } = game;
  const range = (s) => Math.hypot(s.x - hero.x, s.y - hero.y);
  const here = getZone(game).spawns.filter((s) => matches(ENEMY_TYPES[s.type])).sort((a, b) => range(a) - range(b))[0];
  if (here) return { label: `➜ ${here.name}`, point: here };
  return towards(game, (zone) => zone.spawns.some((s) => matches(ENEMY_TYPES[s.type])));
}

function eventHint(game, type) {
  const fits = (spot) => !type || spot.event === type;
  const open = (zoneId) => eventSpots(zoneId).some(fits) && regionWait(game, zoneId) <= 0;
  const ev = game.zoneEvent;
  if (ev && fits(ev.spot)) return { label: `➜ ${ev.spot.name}`, point: ev.spot };
  if (open(game.currentZone)) return { label: `Evento atteso: ${getZone(game).name}`, point: null };
  return towards(game, (zone) => open(zone.id)) || { label: 'Eventi in attesa nelle regioni', point: null };
}

// `{ label, point }` per la Taglia in evidenza, o null se si fa ovunque o è già completa
export function bountyHint(game) {
  const entry = pinnedBounty(game);
  if (!entry || isComplete(entry) || game.dungeon) return null;
  const { event, where = {} } = BOUNTY_BY_ID[entry.id];
  if (event === 'treasure' || where.guardian) return { label: 'In una Spedizione: alcova del Tesoro', point: null };
  if (event === 'zoneEvent') return eventHint(game, where.event);
  if (where.id) return spawnHint(game, (def) => def.id === where.id);
  if (where.dragon) return spawnHint(game, (def) => def.dragon);
  return null;
}
