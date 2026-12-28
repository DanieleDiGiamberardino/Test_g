import { getClass, WORLD_SIZE } from '../data/config.js';
import { walkable, sees } from './DungeonLayout.js';
import { isInVillage } from './WorldSystem.js';

const STEP = 70;
// Trascinare un nemico oltre il suo guinzaglio lo farebbe tornare a casa curandosi
const HOME_LIMIT = 420;
// Col bersaglio coperto si aggira il pilastro, a meno di avere un nemico addosso
const PRESSED = 50;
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

// Oltre il guinzaglio il bersaglio rientra e si cura, viene colpito e riparte, senza fine: ci si riavvicina alla sua tana
function homeward(game) {
  const { hero } = game;
  const target = hero.attackTarget;
  if (game.dungeon || !target || target.def.leash || !['chase', 'return'].includes(target.state)) return null;
  const dx = target.homeX - hero.x;
  const dy = target.homeY - hero.y;
  const far = Math.hypot(dx, dy);
  return far > HOME_LIMIT ? { x: hero.x + (dx / far) * STEP, y: hero.y + (dy / far) * STEP } : null;
}

// Dove arretrare, o null se nessun nemico in mischia è troppo vicino
export function findKitePoint(game) {
  const hero = game.hero;
  const cls = getClass(hero.classId);
  const kite = (game.dungeon ? cls.dungeonKite : null) ?? cls.kite;
  if (!kite) return null;
  const back = homeward(game);
  if (back) return back;
  let threat = null;
  let best = kite;
  for (const m of game.mobs) {
    if (m.dead || m.state !== 'chase' || m.def.keepRange) continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y) - m.radius;
    if (d < best) { best = d; threat = m; }
  }
  if (!threat) return null;
  const target = hero.attackTarget;
  if (target && best > PRESSED && !sees(game, target)) return null;
  const away = Math.atan2(hero.y - threat.y, hero.x - threat.x);
  // Il primo punto libero da cui si vede ancora il bersaglio; se non c'è, il primo libero
  let blind = null;
  for (const turn of TURNS) {
    const x = hero.x + Math.cos(away + turn) * STEP;
    const y = hero.y + Math.sin(away + turn) * STEP;
    const dragged = !game.dungeon && Math.hypot(x - threat.homeX, y - threat.homeY) > HOME_LIMIT;
    if (dragged || !isFree(game, x, y)) continue;
    if (!target || sees(game, target, { x, y })) return { x, y };
    blind ||= { x, y };
  }
  return blind;
}
