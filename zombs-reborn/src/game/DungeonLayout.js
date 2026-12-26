// Geometria pura delle piante: contenimento nell'unione di sale e corridoi, linea di tiro e percorso
import { DUNGEON_LAYOUTS, PILLAR_RADIUS } from '../data/dungeonLayouts.js';
import { EXPEDITION_BY_ID } from '../data/dungeons.js';

// Raggio di collisione di un pilastro: come ogni ostacolo, tre quarti del disegno
export const PILLAR_BLOCK = PILLAR_RADIUS * 0.75;
// Quanto i capi di un corridoio stanno dentro i suoi lati corti
const END_INSET = 60;
const STEP = 20;

export const layoutFor = (id) => DUNGEON_LAYOUTS[EXPEDITION_BY_ID[id].layout];

export const roomById = (layout, id) => layout.rooms.find((r) => r.id === id);

export const allPillars = (layout) => layout.rooms.flatMap((r) => r.pillars || []);

// I pilastri sono ostacoli come gli altri: collisioni e schivata dei compagni li conoscono già
export const pillarNodes = (layout) => allPillars(layout).map((p) => ({ type: 'dpillar', x: p.x, y: p.y, radius: PILLAR_RADIUS, seed: 0 }));

export function inShape(s, x, y, pad = 0) {
  if (s.radius !== undefined) return (x - s.x) ** 2 + (y - s.y) ** 2 <= (s.radius - pad) ** 2;
  return x >= s.x + pad && x <= s.x + s.w - pad && y >= s.y + pad && y <= s.y + s.h - pad;
}

// Cerchio di pari area: serve a preavvisi e torri nella sala
export function roomCircle(shape) {
  if (shape.radius !== undefined) return shape;
  return { x: shape.x + shape.w / 2, y: shape.y + shape.h / 2, radius: Math.sqrt((shape.w * shape.h) / Math.PI) };
}

export const roomAt = (layout, x, y) => layout.rooms.find((r) => inShape(r.shape, x, y)) || null;

// A barriera chiusa la Sala Boss non esiste e il suo corridoio finisce alla barriera
const cache = new WeakMap();
export function openShapes(layout, open) {
  let entry = cache.get(layout);
  if (!entry) {
    const clip = ({ shape, barrier }) => (barrier ? { x: shape.x, y: barrier, w: shape.w, h: shape.y + shape.h - barrier } : shape);
    entry = {
      open: [...layout.rooms, ...layout.corridors].map((r) => r.shape),
      closed: [...layout.rooms.filter((r) => !r.boss).map((r) => r.shape), ...layout.corridors.map(clip)],
    };
    cache.set(layout, entry);
  }
  return open ? entry.open : entry.closed;
}

export const walkable = (layout, open, x, y, pad = 0) => openShapes(layout, open).some((s) => inShape(s, x, y, pad));

function nearestIn(s, x, y, pad) {
  if (s.radius !== undefined) {
    const d = Math.hypot(x - s.x, y - s.y) || 1;
    const k = Math.min(1, (s.radius - pad) / d);
    return { x: s.x + (x - s.x) * k, y: s.y + (y - s.y) * k };
  }
  return {
    x: Math.max(s.x + pad, Math.min(s.x + s.w - pad, x)),
    y: Math.max(s.y + pad, Math.min(s.y + s.h - pad, y)),
  };
}

// Riporta l'entità nel punto percorribile più vicino: lungo un muro si scivola
export function keepInLayout(layout, open, ent) {
  if (walkable(layout, open, ent.x, ent.y, ent.radius)) return;
  let best = null;
  let gap = Infinity;
  for (const s of openShapes(layout, open)) {
    const p = nearestIn(s, ent.x, ent.y, ent.radius);
    const d = (p.x - ent.x) ** 2 + (p.y - ent.y) ** 2;
    if (d < gap) { gap = d; best = p; }
  }
  ent.x = best.x;
  ent.y = best.y;
}

// Primo pilastro sul segmento, allargato di `pad`
function blocker(layout, a, b, pad) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy || 1;
  let found = null;
  let first = Infinity;
  for (const p of allPillars(layout)) {
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len));
    if (Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y) < PILLAR_BLOCK + pad && t < first) { first = t; found = p; }
  }
  return found;
}

function insideWalls(layout, open, a, b, pad) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / STEP);
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    if (!walkable(layout, open, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, pad)) return false;
  }
  return true;
}

// Muri e pilastri fermano dardi e preavvisi mirati
export const lineOfSight = (layout, open, a, b) => !blocker(layout, a, b, 0) && insideWalls(layout, open, a, b, 0);

// Lo stesso per l'eroe: fuori dalle spedizioni si vede sempre
export const sees = (game, to, from = game.hero) => !game.dungeon || lineOfSight(game.dungeon.layout, game.dungeon.open, from, to);

// Un proiettile qui è contro un muro, la barriera chiusa o un pilastro
export const blockedAt = (layout, open, x, y) => !walkable(layout, open, x, y)
  || allPillars(layout).some((p) => Math.hypot(x - p.x, y - p.y) < PILLAR_BLOCK);

function ends({ shape: s }) {
  if (s.h >= s.w) return [{ x: s.x + s.w / 2, y: s.y + s.h - END_INSET }, { x: s.x + s.w / 2, y: s.y + END_INSET }];
  return [{ x: s.x + END_INSET, y: s.y + s.h / 2 }, { x: s.x + s.w - END_INSET, y: s.y + s.h / 2 }];
}

// Passi di corridoio da ogni sala fino a `target`
function hops(layout, target) {
  const dist = { [target]: 0 };
  const queue = [target];
  for (const id of queue) {
    for (const c of layout.corridors) {
      const other = c.a === id ? c.b : c.b === id ? c.a : null;
      if (other && dist[other] === undefined) { dist[other] = dist[id] + 1; queue.push(other); }
    }
  }
  return dist;
}

// Sala di un punto; se è in un corridoio, quella del capo più vicino
function nodeOf(layout, p) {
  const room = roomAt(layout, p.x, p.y);
  if (room) return room.id;
  let best = 'entry';
  let gap = Infinity;
  for (const c of layout.corridors) {
    if (!inShape(c.shape, p.x, p.y, -30)) continue;
    ends(c).forEach((end, i) => {
      const d = Math.hypot(end.x - p.x, end.y - p.y);
      if (d < gap) { gap = d; best = i ? c.b : c.a; }
    });
  }
  return best;
}

// Scarta di lato il primo pilastro sulla strada
function around(layout, open, from, to, pad) {
  const p = blocker(layout, from, to, pad + 1);
  if (!p) return to;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const side = (p.x - from.x) * -dy + (p.y - from.y) * dx > 0 ? -1 : 1;
  const reach = PILLAR_BLOCK + pad + 16;
  for (const s of [side, -side]) {
    const spot = { x: p.x - (dy / len) * reach * s, y: p.y + (dx / len) * reach * s };
    if (walkable(layout, open, spot.x, spot.y, pad)) return spot;
  }
  return to;
}

// Il prossimo punto verso cui camminare per arrivare a `to`: dritto, se si può
export function routeStep(layout, open, from, to, pad = 16) {
  if (insideWalls(layout, open, from, to, pad * 0.95)) return around(layout, open, from, to, pad);
  const goal = nodeOf(layout, to);
  const dist = hops(layout, goal);
  const rank = (id) => dist[id] ?? Infinity;
  // Già in un corridoio: si va al capo che avvicina (non se si è già nella sala di quel capo)
  const room = roomAt(layout, from.x, from.y)?.id;
  for (const c of layout.corridors) {
    if (!inShape(c.shape, from.x, from.y, pad) || room === (rank(c.b) < rank(c.a) ? c.b : c.a)) continue;
    const [a, b] = ends(c);
    const next = rank(c.b) < rank(c.a) ? b : a;
    if (rank(c.a) !== rank(c.b) && Math.hypot(next.x - from.x, next.y - from.y) > 40) return next;
  }
  const here = nodeOf(layout, from);
  if (here === goal) return around(layout, open, from, to, pad);
  let best = null;
  for (const c of layout.corridors) {
    if (c.a !== here && c.b !== here) continue;
    const other = c.a === here ? c.b : c.a;
    if (rank(other) >= rank(here)) continue;
    const [a, b] = ends(c);
    const near = c.a === here ? a : b;
    best = Math.hypot(near.x - from.x, near.y - from.y) < 40 ? (c.a === here ? b : a) : near;
  }
  return best ? around(layout, open, from, best, pad) : to;
}
