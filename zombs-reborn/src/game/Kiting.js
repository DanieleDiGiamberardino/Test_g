import { getClass, WORLD_SIZE } from '../data/config.js';
import { walkable } from './DungeonLayout.js';
import { isInVillage } from './WorldSystem.js';

const STEP = 70;
// Trascinare un nemico oltre il suo guinzaglio lo farebbe tornare a casa curandosi
const HOME_LIMIT = 420;
// Prima dritto via dalla minaccia, poi scartando di lato se la strada è chiusa
const TURNS = [0, 1.1, -1.1, 1.9, -1.9];

function isFree(game, x, y) {
  const pad = game.hero.radius;
  if (x < pad || y < pad || x > WORLD_SIZE - pad || y > WORLD_SIZE - pad) return false;
  if (game.dungeon) {
    return walkable(game.dungeon.layout, game.dungeon.open, x, y, pad)
      && !game.nodes.some((n) => Math.hypot(x - n.x, y - n.y) < pad + n.radius * 0.75);
  }
  if (isInVillage(game, x, y, pad)) return false;
  return !game.nodes.some((n) => Math.hypot(x - n.x, y - n.y) < pad + n.radius * 0.75);
}

// Dove arretrare, o null se nessun nemico in mischia è troppo vicino
export function findKitePoint(game) {
  const hero = game.hero;
  const { kite } = getClass(hero.classId);
  if (!kite) return null;
  let threat = null;
  let best = kite;
  for (const m of game.mobs) {
    if (m.dead || m.state !== 'chase' || m.def.keepRange) continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y) - m.radius;
    if (d < best) { best = d; threat = m; }
  }
  if (!threat) return null;
  const away = Math.atan2(hero.y - threat.y, hero.x - threat.x);
  for (const turn of TURNS) {
    const x = hero.x + Math.cos(away + turn) * STEP;
    const y = hero.y + Math.sin(away + turn) * STEP;
    const dragged = !game.dungeon && Math.hypot(x - threat.homeX, y - threat.homeY) > HOME_LIMIT;
    if (!dragged && isFree(game, x, y)) return { x, y };
  }
  return null;
}
