// Strade morbide: ghiaia scura ai bordi, terra battuta al centro, solchi e sassi
import { curveLine, ribbonEdges } from './roadShape.js';
import { polyline, ribbon, scatter } from './paint.js';

const HALF = { edge: 42, fill: 34 };
const TRAIL = { edge: 18, fill: 13 };

// Tracciati della zona; i sentieri dei varchi restano dritti e stretti, per il loro margine ridotto
export function roadPaths(zone, rng) {
  const path = (line, i, trail) => {
    const seed = rng.fork(`path_${trail ? 'g' : 'r'}${i}`).seed;
    const points = curveLine(line, seed, trail ? { waves: false, corners: false } : {});
    return { points, seed, width: trail ? TRAIL : HALF, trail };
  };
  return [
    ...zone.roads.map((line, i) => path(line, i, false)),
    ...(zone.gateTrails || []).map((line, i) => path(line, i, true)),
  ];
}

function disc(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawRoads(ctx, paths, theme, rng) {
  const [edge, fill] = theme.road || ['#8a6a43', '#b69367'];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Prima tutti i bordi e poi tutti i fondi, così agli incroci le strade si fondono
  for (const [layer, color] of [['edge', edge], ['fill', fill]]) {
    for (const p of paths) {
      const half = p.width[layer];
      ribbon(ctx, ribbonEdges(p.points, half, p.seed + half, p.trail ? 2 : 4), color);
      // Capi tondi: da lì parte il sentiero stretto dei varchi
      if (!p.trail) for (const [x, y] of [p.points[0], p.points.at(-1)]) disc(ctx, x, y, half - 2, color);
    }
  }
  for (const p of paths) {
    if (!p.trail) {
      for (const side of [-1, 1]) {
        const rut = p.points.map(([x, y], i) => {
          const [bx, by] = p.points[Math.min(p.points.length - 1, i + 1)];
          const [ax, ay] = p.points[Math.max(0, i - 1)];
          const length = Math.hypot(bx - ax, by - ay) || 1;
          return [x - ((by - ay) / length) * 13 * side, y + ((bx - ax) / length) * 13 * side];
        });
        polyline(ctx, rut, 4, 'rgba(0, 0, 0, 0.09)');
      }
    }
    const spread = p.width.fill - 3;
    for (let i = 0; i < p.points.length; i += 3) {
      const [x, y] = p.points[i];
      scatter(ctx, rng, x, y, spread, 4, [1.2, 3], i % 2 ? 'rgba(255, 245, 225, 0.22)' : 'rgba(0, 0, 0, 0.18)');
    }
  }
  ctx.restore();
}
