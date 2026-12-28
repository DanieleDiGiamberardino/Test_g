// Piazzali lastricati davanti agli ingressi delle spedizioni, ai Portali e alle soglie dell'area sicura
import { blob, jaggedRing, ribbon, trace } from './paint.js';
import { ribbonEdges } from './roadShape.js';

const PALETTE = {
  lightshire: ['#8d8a7e', '#b4b0a0'],
  valscura: ['#565760', '#7b7c86'],
  deserto: ['#a5774a', '#cfa06c'],
  tundra: ['#6e8ba3', '#a9c4d6'],
  ossidiana: ['#2a2234', '#4d415f'],
};

function paving(ctx, rng, x, y, radius, [base, top]) {
  const ring = jaggedRing(rng, x, y, radius, 22, 0.14);
  trace(ctx, ring);
  ctx.closePath();
  ctx.fillStyle = base;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(16, 12, 18, 0.35)';
  ctx.stroke();
  // Lastre ad anelli
  for (let r = 14; r < radius - 8; r += 20) {
    const count = Math.max(4, Math.floor((Math.PI * 2 * r) / 27));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + r;
      if (rng.next() < 0.14) continue;
      blob(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 11, 8, a + Math.PI / 2, rng.next() < 0.5 ? top : 'rgba(255, 255, 255, 0.08)');
    }
  }
  // Sassi staccati sul bordo
  for (let i = 0; i < 26; i++) {
    const a = rng.next() * Math.PI * 2;
    const d = radius + rng.range(2, 20);
    blob(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, rng.range(3, 7), rng.range(2, 5), a, base);
  }
}

// Il punto della strada più vicino, per unirlo al piazzale
export function nearestOnRoads(roads, at) {
  let best = null;
  for (const road of roads) {
    for (const [x, y] of road.points) {
      const d = Math.hypot(x - at.x, y - at.y);
      if (!best || d < best.d) best = { x, y, d };
    }
  }
  return best;
}

// Punti in cui le strade entrano nell'area sicura
export function thresholds(zone, roads) {
  const v = zone.village;
  const inside = ([x, y]) => Math.hypot(x - v.x, y - v.y) < v.radius;
  const out = [];
  for (const road of roads) {
    for (let i = 1; i < road.points.length; i++) {
      if (inside(road.points[i - 1]) === inside(road.points[i])) continue;
      const [x, y] = road.points[i];
      if (out.every((p) => Math.hypot(p.x - x, p.y - y) > 80)) out.push({ x, y });
    }
  }
  return out;
}

export function drawPlazas(ctx, zone, roads, rng) {
  const colors = PALETTE[zone.id] || PALETTE.lightshire;
  ctx.save();
  for (const [places, radius] of [[zone.entrances, 92], [zone.waypoints, 74], [thresholds(zone, roads), 46]]) {
    for (const p of places) {
      const road = nearestOnRoads(roads, p);
      if (road && road.d > 20 && road.d < 240) {
        ribbon(ctx, ribbonEdges([[p.x, p.y], [(p.x + road.x) / 2, (p.y + road.y) / 2], [road.x, road.y]], 26, p.x, 6), colors[0]);
      }
      paving(ctx, rng, p.x, p.y, radius, colors);
    }
  }
  ctx.restore();
}
