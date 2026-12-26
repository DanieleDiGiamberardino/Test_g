// Geometria pura dei preavvisi: collisioni e copertura dell'arena
import { FAIR_MARGIN, ARENA_BUDGET } from '../data/config.js';
import { BOSS_ROOM } from '../data/dungeonLayouts.js';

// Vero se il punto è dentro la forma ristretta di `margin` rispetto al bordo disegnato
export function shapeContains(t, x, y, margin = FAIR_MARGIN) {
  if (t.shape === 'none') return false;
  const dx = x - t.x;
  const dy = y - t.y;
  if (t.shape === 'line') {
    // Coordinate locali: u lungo il raggio, v di lato
    const u = dx * t.ux + dy * t.uy;
    const v = dy * t.ux - dx * t.uy;
    return u >= 0 && u <= t.length - margin && Math.abs(v) <= t.width / 2 - margin;
  }
  const d = Math.hypot(dx, dy);
  if (d > t.radius - margin) return false;
  if (t.shape === 'circle') return true;
  if (t.shape === 'donut') return d >= t.inner + margin;
  if (d < 1e-6) return true;
  // Cono: prodotto scalare col suo asse, quindi nessun salto a ±π
  const cos = Math.max(-1, Math.min(1, (dx * t.ux + dy * t.uy) / d));
  const off = Math.acos(cos);
  const half = t.arc / 2;
  return off <= half && d * Math.sin(Math.min(half - off, Math.PI / 2)) >= margin;
}

const STEP = 14;
const grids = new Map();

// Punti di campionamento del cerchio di una sala (quella del Boss, se non si dice altro)
function arenaPoints({ x, y, radius } = BOSS_ROOM) {
  const key = `${x},${y},${radius}`;
  if (grids.has(key)) return grids.get(key);
  const grid = [];
  grids.set(key, grid);
  for (let px = x - radius + STEP / 2; px < x + radius; px += STEP) {
    for (let py = y - radius + STEP / 2; py < y + radius; py += STEP) {
      if ((px - x) ** 2 + (py - y) ** 2 <= radius * radius) grid.push({ x: px, y: py });
    }
  }
  return grid;
}

// Quota dell'arena coperta dall'unione delle forme (le torri da occupare sono zone buone)
export function arenaCoverage(list, arena) {
  const points = arenaPoints(arena);
  const danger = list.filter((t) => !t.soak);
  if (!danger.length) return 0;
  let hit = 0;
  for (const p of points) if (danger.some((t) => shapeContains(t, p.x, p.y, 0))) hit += 1;
  return hit / points.length;
}

const coversSafeCenter = (shape, donut, arena) => arenaPoints(arena).some((p) => (p.x - donut.x) ** 2 + (p.y - donut.y) ** 2 < donut.inner ** 2
  && shapeContains(shape, p.x, p.y, 0));

// Il nuovo preavviso sta nel budget e non toglie il centro sicuro di un Anello attivo
export function fitsArena(active, next, arena) {
  if (next.shape === 'none' || next.soak) return true;
  const danger = active.filter((t) => t.shape !== 'none' && !t.soak);
  if (danger.some((t) => t.shape === 'donut' && coversSafeCenter(next, t, arena))) return false;
  if (next.shape === 'donut' && danger.some((t) => coversSafeCenter(t, next, arena))) return false;
  return arenaCoverage([...danger, next], arena) <= ARENA_BUDGET;
}
