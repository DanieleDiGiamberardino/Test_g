import { ENEMY_TYPES, WORLD_SIZE, EXPEDITION_BY_ID } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { landscapeOf } from '../data/landscape.js';
import { areaLevels, riskOf } from './DifficultySystem.js';
import { isKnown } from './ExploreSystem.js';
import { campaignGuide } from './CampaignGuide.js';

// Fascia di livello di uno o più spawn dello stesso tipo
export function formatLevels(spawns, def, game = null) {
  const bands = spawns.map((s) => (game ? areaLevels(game, s) : s.levels || [def.level, def.level]));
  const lo = Math.min(...bands.map((b) => b[0]));
  const hi = Math.max(...bands.map((b) => b[1]));
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}

function pointsOfInterest(zone, guide) {
  const poi = (id, kind, label, at, quest = null) => ({ id, kind, label, x: at.x, y: at.y, quest });
  // Gli ingressi delle spedizioni compaiono solo quando sono la meta della Campagna
  const entrance = zone.entrances.find((e) => e.id === guide?.entranceId);
  return [
    poi('safe', 'safe', zone.safeName, zone.village),
    ...(zone.portal ? [poi(zone.portal.id, 'portal', zone.portal.name, zone.portal)] : []),
    ...zone.waypoints.map((w) => poi(w.id === zone.id ? `portal_${w.id}` : w.id, 'waypoint', w.name, w)),
    ...zone.exits.map((e) => poi(e.id, 'exit', e.name, e, e.id === guide?.exit?.id ? 'primary' : null)),
    ...(entrance ? [poi(entrance.id, 'entrance', EXPEDITION_BY_ID[entrance.id].name, entrance, 'primary')] : []),
    ...zone.npcs.map((n) => poi(n.id, 'npc', n.name, n)),
  ];
}

// Modello della mappa della zona corrente; nel dungeon non esiste
export function getTacticalMap(game) {
  if (game.dungeon) return null;
  const zone = getZone(game);
  // Oro pieno: la meta della Campagna. Tratteggiato: dove allenarsi finché non si è pronti
  const guide = campaignGuide(game);
  // `hidden`: sotto la nebbia non hanno nome né icona. La meta della Campagna si vede comunque
  const veil = (list) => list.map((o) => ({ ...o, hidden: !isKnown(game, o.x, o.y) }));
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
      quest: s.id === guide?.spawnId ? 'primary' : s.id === guide?.training?.id ? 'secondary' : null,
      risk: riskOf(game.hero.level, areaLevels(game, s)),
    };
  });
  return {
    zoneId: zone.id,
    zoneName: zone.name,
    size: WORLD_SIZE,
    safe: zone.village,
    areas: veil(areas),
    pois: veil(pointsOfInterest(zone, guide)),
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
