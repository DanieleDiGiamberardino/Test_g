import { ENEMY_TYPES, WORLD_SIZE } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { landscapeOf } from '../data/landscape.js';
import { areaLevels, riskOf } from './DifficultySystem.js';
import { getObjectiveMobType, getObjectiveExit } from './ObjectiveGuide.js';

// Fascia di livello di uno o più spawn dello stesso tipo
export function formatLevels(spawns, def, game = null) {
  const bands = spawns.map((s) => (game ? areaLevels(game, s) : s.levels || [def.level, def.level]));
  const lo = Math.min(...bands.map((b) => b[0]));
  const hi = Math.max(...bands.map((b) => b[1]));
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}

function pointsOfInterest(zone, exitId) {
  const poi = (id, kind, label, at, quest = null) => ({ id, kind, label, x: at.x, y: at.y, quest });
  return [
    poi('safe', 'safe', zone.safeName, zone.village),
    ...(zone.portal ? [poi(zone.portal.id, 'portal', zone.portal.name, zone.portal)] : []),
    ...zone.waypoints.map((w) => poi(w.id === zone.id ? `portal_${w.id}` : w.id, 'waypoint', w.name, w)),
    ...zone.exits.map((e) => poi(e.id, 'exit', e.name, e, e.id === exitId ? 'primary' : null)),
    ...zone.npcs.map((n) => poi(n.id, 'npc', n.name, n)),
  ];
}

// Modello della mappa della zona corrente; nel dungeon non esiste
export function getTacticalMap(game) {
  if (game.dungeon) return null;
  const zone = getZone(game);
  const target = getObjectiveMobType(game);
  const areas = zone.spawns.map((s) => {
    const def = ENEMY_TYPES[s.type];
    return {
      id: s.id,
      name: s.name,
      type: s.type,
      label: `${def.shortName} Lv. ${formatLevels([s], def, game)}`,
      boss: Boolean(def.isBoss),
      x: s.x,
      y: s.y,
      radius: s.radius,
      quest: s.type === target ? 'primary' : null,
      risk: riskOf(game.hero.level, areaLevels(game, s)),
    };
  });
  return {
    zoneId: zone.id,
    zoneName: zone.name,
    size: WORLD_SIZE,
    safe: zone.village,
    areas,
    pois: pointsOfInterest(zone, getObjectiveExit(game)?.id),
    // A parte dai punti di interesse: solo icone, senza etichette
    landmarks: landscapeOf(zone.id).landmarks,
    hero: { x: game.hero.x, y: game.hero.y, angle: game.hero.angle },
  };
}

// M apre la scheda «Zona», N la scheda «Viaggio»; lo stesso tasto richiude
export function toggleMap(game, tab) {
  if (game.inMenu) return;
  const open = game.panel === 'map';
  if (open && (game.mapTab || 'zone') === tab) {
    game.setPanel('map');
    return;
  }
  game.mapTab = tab;
  if (open) game.emitHud();
  else game.setPanel('map');
}
