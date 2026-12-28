// Dove andare: il Boss della Pietra Miliare corrente quando l'eroe è pronto, altrimenti
// la tana più forte che può affrontare. Usata da AFK, minimappa, mappa e tracker
import { ENEMY_TYPES, ZONES } from '../data/config.js';
import { currentMilestone, milestoneState } from './MilestoneSystem.js';
import { areaLevels } from './DifficultySystem.js';
import { getZone, canTravel } from './ZoneSystem.js';

// Livelli sopra l'eroe accettati per un'area: di più, il branco costringe a ripiegare senza fine
const REACH = 0;

const zoneOf = (type) => Object.values(ZONES).find((z) => z.spawns.some((s) => s.type === type));

// Il Boss della tappa aperta, se l'eroe è abbastanza forte
function bossTarget(game) {
  const stone = currentMilestone(game);
  if (!stone?.boss || milestoneState(game, stone.id) !== 'open') return null;
  const zone = zoneOf(stone.boss);
  const spawn = zone.spawns.find((s) => s.type === stone.boss);
  return game.hero.level >= areaLevels(game, spawn)[0] - 1 && canTravel(game, zone.id) ? stone.boss : null;
}

export function getObjectiveMobType(game) {
  const boss = bossTarget(game);
  if (boss) return boss;
  const fields = getZone(game).spawns.filter((s) => !ENEMY_TYPES[s.type].isBoss
    && areaLevels(game, s)[0] <= game.hero.level + REACH);
  return fields.sort((a, b) => areaLevels(game, b)[0] - areaLevels(game, a)[0])[0]?.type || null;
}

export function getObjectiveSpawn(game) {
  const type = getObjectiveMobType(game);
  const { x, y } = game.hero;
  const dist = (s) => Math.hypot(s.x - x, s.y - y);
  return getZone(game).spawns.filter((s) => s.type === type).sort((a, b) => dist(a) - dist(b))[0];
}

// Primo varco del percorso più breve verso una zona che soddisfa `wanted`, passando solo per regioni aperte
export function firstStep(game, wanted) {
  const seen = new Set([game.currentZone]);
  const queue = getZone(game).exits.map((exit) => ({ exit, to: exit.to }));
  while (queue.length) {
    const { exit, to } = queue.shift();
    if (seen.has(to) || !canTravel(game, to)) continue;
    if (wanted(to)) return exit;
    seen.add(to);
    queue.push(...ZONES[to].exits.map((next) => ({ exit, to: next.to })));
  }
  return null;
}

// Varco da prendere se l'obiettivo è in un'altra zona
export function getObjectiveExit(game) {
  const type = getObjectiveMobType(game);
  const zone = type && zoneOf(type)?.id;
  if (!zone || zone === game.currentZone || getZone(game).spawns.some((s) => s.type === type)) return null;
  return firstStep(game, (id) => id === zone);
}
