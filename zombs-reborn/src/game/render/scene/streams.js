// Corsi che non sono acqua: ghiaccio a lastre e colata di lava, cotti nel terreno
import { edgeBumps, softStroke } from './edges.js';
import { cobble, inBed, island } from './details.js';

// Direzione e punto a lato di ogni vertice del tracciato
function along(points, visit) {
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [bx, by] = points[i + 1];
    const length = Math.hypot(bx - x, by - y) || 1;
    const [ux, uy] = [(bx - x) / length, (by - y) / length];
    visit(i, (ahead, side) => [x + ux * ahead - uy * side, y + uy * ahead + ux * side]);
  }
}

function lines(ctx, segments, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const line of segments) line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// Neve sulla sponda, ghiaccio profondo al centro, lastre incrinate e graffi di luce
export function iceFloe(ctx, p, look, nodes, rng) {
  const c = look.ice;
  const half = p.width / 2;
  const line = [p.points];
  const bumps = edgeBumps(rng, p.points, 9);
  softStroke(ctx, line, half + 16, 20, c.bank, { bumps });
  // La sponda fa ombra sul ghiaccio, dal lato della luce
  softStroke(ctx, line, half + 1, 7, c.shade, { bumps });
  softStroke(ctx, line, half - 3, 8, c.body, { bumps, dx: 2, dy: 3 });
  softStroke(ctx, line, half * 0.42, half * 0.9, c.deep, { dx: 2, dy: 3 });
  const [cracks, glints] = [[], []];
  let last = null;
  along(p.points, (i, at) => {
    const mid = at(0, rng.range(-0.3, 0.3) * half);
    if (last && i % 5) cracks.push([last, mid]);
    last = mid;
    if (i % 3 === 0) cracks.push([at(rng.range(-12, 12), -half * 0.86), mid, at(rng.range(-12, 12), half * 0.86)]);
    if (i % 2) return;
    const [side, w] = [rng.range(-0.7, 0.7) * half, rng.range(10, 26)];
    glints.push([at(0, side), at(w, side - w * 0.4)]);
    if (rng.next() < 0.6) glints.push([at(5, side + 6), at(5 + w * 0.5, side + 6 - w * 0.2)]);
  });
  lines(ctx, cracks.map((l) => l.map(([x, y]) => [x + 1.5, y + 2])), 2.6, c.under);
  lines(ctx, cracks, 1.4, c.crack);
  lines(ctx, glints, 2.2, c.glint);
  for (const n of nodes) if (inBed(p, n, half)) island(ctx, rng, n, c.bank);
}

// Sponda bruciata, corpo rosso, vena chiara e zattere di crosta che galleggiano
export function lavaFlow(ctx, p, look, nodes, rng) {
  const c = look.lava;
  const half = p.width / 2;
  const line = [p.points];
  const bumps = edgeBumps(rng, p.points, 8);
  softStroke(ctx, line, half + 34, 46, c.heat, { bumps, alpha: 0.4 });
  softStroke(ctx, line, half + 11, 14, c.bank, { bumps });
  softStroke(ctx, line, half, 6, c.body, { bumps });
  softStroke(ctx, line, half * 0.5, half * 0.7, c.hot);
  softStroke(ctx, line, half * 0.1, half * 0.3, c.core, { alpha: 0.75 });
  along(p.points, (i, at) => {
    if (rng.next() < 0.62) {
      const [x, y] = at(rng.range(-9, 9), rng.range(-0.95, 0.95) * half);
      const [rx, ry, turn] = [rng.range(5, 15), rng.range(4, 9), rng.next() * Math.PI];
      for (const [k, color] of [[1.16, c.hot], [1, c.crust]]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let v = 0; v < 6; v++) {
          const a = turn + (v / 6) * Math.PI * 2;
          const r = k * (v % 2 ? 0.8 : 1);
          ctx[v ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    for (const side of [-1, 1]) {
      if (rng.next() > 0.4) continue;
      const [x, y] = at(0, side * (half + rng.range(8, 18)));
      cobble(ctx, x, y, rng.range(4, 9), rng.range(3, 6), rng.next() * 3, rng.pick(c.stone));
    }
  });
  for (const n of nodes) if (inBed(p, n, half)) island(ctx, rng, n, c.bank);
}
