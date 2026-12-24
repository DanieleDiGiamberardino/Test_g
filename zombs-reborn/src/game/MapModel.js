import { ENEMY_TYPES, WORLD_SIZE } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { getDifficulty, getSpawnLevel } from './DifficultySystem.js';
import { getActiveQuest, getQuestExit, getQuestMobType } from './QuestSystem.js';

// Fascia di livello di uno o più spawn dello stesso tipo
export function formatLevels(spawns, def, game = null) {
  // Oltre Normale il livello segue l'eroe
  const scaled = game && getDifficulty(game).floor ? spawns.map((s) => getSpawnLevel(game, s)) : null;
  const lo = Math.min(...(scaled || spawns.map((s) => s.levels?.[0] ?? def.level)));
  const hi = Math.max(...(scaled || spawns.map((s) => s.levels?.[1] ?? def.level)));
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}

// 'primary' = dove andare adesso, 'secondary' = altri bersagli ancora aperti
function questMark(game, q, type) {
  if (type === getQuestMobType(game)) return 'primary';
  const open = q.type === 'multi' && q.targets[type] && (game.quest.counts?.[type] || 0) < q.targets[type];
  return open ? 'secondary' : null;
}

function pointsOfInterest(zone, exitId) {
  const poi = (id, kind, label, at, quest = null) => ({ id, kind, label, x: at.x, y: at.y, quest });
  return [
    poi('safe', 'safe', zone.safeName, zone.village),
    ...(zone.portal ? [poi(zone.portal.id, 'portal', zone.portal.name, zone.portal)] : []),
    ...zone.exits.map((e) => poi(e.id, 'exit', e.name, e, e.id === exitId ? 'primary' : null)),
    ...zone.npcs.map((n) => poi(n.id, 'npc', n.name, n)),
  ];
}

// Modello della mappa della zona corrente; nel dungeon non esiste
export function getTacticalMap(game) {
  if (game.dungeon) return null;
  const zone = getZone(game);
  const q = getActiveQuest(game);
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
      quest: questMark(game, q, s.type),
    };
  });
  return {
    zoneId: zone.id,
    zoneName: zone.name,
    size: WORLD_SIZE,
    safe: zone.village,
    areas,
    pois: pointsOfInterest(zone, getQuestExit(game)?.id),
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
