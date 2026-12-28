// Corsi d'acqua, ghiaccio, sabbia e lava: solo disegno, si attraversano. Dove passa una strada
// c'è un ponte o un guado; un ostacolo caduto nel letto poggia su un isolotto
import { curveLine, ribbonEdges } from './roadShape.js';
import { blob, polyline, ribbon, scatter, trace } from './paint.js';

const STYLES = {
  water: { bank: '#6f7f52', body: '#3d7f94', deep: '#2f687f', glint: 'rgba(220, 245, 255, 0.4)', cross: 'planks' },
  murk: { bank: '#2a302c', body: '#2c4a4c', deep: '#223b3e', glint: 'rgba(150, 200, 190, 0.22)', cross: 'stone' },
  // Terra crepata, più scura e fredda della sabbia battuta delle strade
  wadi: { bank: '#5f4c3a', body: '#8b7b66', deep: '#76685a', glint: 'rgba(222, 208, 184, 0.5)', cross: 'ford' },
  ice: { bank: '#dcebf5', body: '#7fc0de', deep: '#68aacd', glint: 'rgba(255, 255, 255, 0.6)', cross: 'ford' },
  lava: { bank: '#180d18', body: '#7a2410', deep: '#a8360f', glint: 'rgba(253, 176, 74, 0.8)', cross: 'stone' },
};

export function streamPaths(streams, rng) {
  return streams.map((s, i) => {
    const seed = rng.fork(`stream_${i}`).seed;
    return { ...s, seed, points: curveLine(s.line, seed) };
  });
}

// Letto asciutto: sponde a gradino, crepe a zolle e ciottoli
function drawDryBed(ctx, p, half, rng) {
  for (const side of ['left', 'right']) {
    const edge = ribbonEdges(p.points, half + 1, p.seed + 2, 7)[side];
    polyline(ctx, edge, 5, '#46372a');
    polyline(ctx, edge.map(([x, y]) => [x, y + 5]), 2, 'rgba(226, 204, 168, 0.45)');
  }
  for (let i = 1; i < p.points.length - 1; i++) {
    const [x, y] = p.points[i];
    const [nx, ny] = p.points[i + 1];
    const length = Math.hypot(nx - x, ny - y) || 1;
    const ux = (nx - x) / length;
    const uy = (ny - y) / length;
    const at = (along, side) => [x + ux * along - uy * side, y + uy * along + ux * side];
    const mid = rng.range(-0.25, 0.25) * half;
    const reach = half * 0.82;
    polyline(ctx, [at(rng.range(-6, 6), -reach), at(rng.range(-9, 9), mid), at(rng.range(-6, 6), reach)], 2, 'rgba(52, 40, 32, 0.6)');
    polyline(ctx, [at(0, mid), at(length * 0.5, mid + rng.range(-10, 10)), at(length, rng.range(-0.25, 0.25) * half)], 1.6, 'rgba(52, 40, 32, 0.5)');
    if (i % 2) continue;
    const side = rng.next() < 0.5 ? -1 : 1;
    const [px, py] = at(0, side * half * 0.8);
    scatter(ctx, rng, px, py + 1.5, 13, 4, [2.5, 5], 'rgba(48, 38, 32, 0.6)');
    scatter(ctx, rng, px, py, 13, 5, [2, 4.5], '#b3a894');
  }
}

export function drawStreams(ctx, paths, nodes, rng) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const p of paths) {
    const style = STYLES[p.kind];
    const half = p.width / 2;
    ribbon(ctx, ribbonEdges(p.points, half + 9, p.seed + 1, 9), style.bank);
    ribbon(ctx, ribbonEdges(p.points, half, p.seed + 2, 7), style.body);
    ribbon(ctx, ribbonEdges(p.points, half * 0.55, p.seed + 3, 10), style.deep);
    if (p.kind === 'wadi') drawDryBed(ctx, p, half, rng);
    // Riflessi, ciottoli o bolle lungo il letto
    for (let i = 2; p.kind !== 'wadi' && i < p.points.length - 2; i += 3) {
      const [x, y] = p.points[i];
      const [bx, by] = p.points[i + 2];
      const length = Math.hypot(bx - x, by - y) || 1;
      const off = rng.range(-0.7, 0.7) * half;
      const sx = x - ((by - y) / length) * off;
      const sy = y + ((bx - x) / length) * off;
      polyline(ctx, [[sx, sy], [sx + ((bx - x) / length) * 14, sy + ((by - y) / length) * 14]], 2, style.glint);
      if (p.kind === 'ice' && i % 4 === 2) polyline(ctx, [[sx, sy], [sx + rng.range(-24, 24), sy + rng.range(-20, 20)]], 1.4, 'rgba(255, 255, 255, 0.75)');
    }
    const inBed = (n) => p.points.some(([x, y]) => Math.hypot(n.x - x, n.y - y) < half + n.radius);
    for (const n of nodes) {
      if (!inBed(n)) continue;
      blob(ctx, n.x, n.y + n.radius * 0.35, n.radius * 1.45, n.radius * 1.05, 0, style.bank);
    }
  }
  ctx.restore();
}

function intersection([ax, ay], [bx, by], [cx, cy], [dx, dy]) {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (!d) return null;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [ax + (bx - ax) * t, ay + (by - ay) * t] : null;
}

// Punti in cui una strada taglia un corso, con la direzione della strada
export function crossings(roads, streams) {
  const out = [];
  for (const stream of streams) {
    for (const road of roads) {
      for (let i = 1; i < road.points.length; i++) {
        for (let j = 1; j < stream.points.length; j++) {
          const at = intersection(road.points[i - 1], road.points[i], stream.points[j - 1], stream.points[j]);
          if (!at || out.some((c) => Math.hypot(c.x - at[0], c.y - at[1]) < 90)) continue;
          const angle = Math.atan2(road.points[i][1] - road.points[i - 1][1], road.points[i][0] - road.points[i - 1][0]);
          out.push({ x: at[0], y: at[1], angle, stream, half: road.width.edge });
        }
      }
    }
  }
  return out;
}

export function drawCrossings(ctx, list, rng, ford = 'rgba(235, 228, 208, 0.45)') {
  for (const c of list) {
    const style = STYLES[c.stream.kind];
    const span = c.stream.width / 2 + 24;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    if (style.cross === 'ford') {
      // Guado: pietre piatte, il letto si intravede
      for (let x = -span + 8; x < span; x += 17) {
        for (let y = -c.half + 10; y < c.half; y += 18) {
          blob(ctx, x + rng.range(-3, 3), y + rng.range(-3, 3), 8, 7, rng.next(), ford);
        }
      }
    } else {
      const stone = style.cross === 'stone';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(-span, -c.half + 6, span * 2, c.half * 2);
      ctx.fillStyle = stone ? '#6a6470' : '#8a6238';
      ctx.fillRect(-span, -c.half + 2, span * 2, c.half * 2 - 4);
      ctx.strokeStyle = 'rgba(20, 14, 16, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -span + (stone ? 22 : 13); x < span; x += stone ? 22 : 13) {
        ctx.moveTo(x, -c.half + 2);
        ctx.lineTo(x, c.half - 2);
      }
      ctx.stroke();
      for (const side of [-1, 1]) {
        trace(ctx, [[-span - 4, side * (c.half - 2)], [span + 4, side * (c.half - 2)]]);
        ctx.strokeStyle = stone ? '#35303c' : '#4a3018';
        ctx.lineWidth = 7;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
