// Dettagli dipinti del terreno: ciuffi, ciottoli in rilievo, fiumi, letti asciutti e specchi d'acqua
import { edgeBumps, softShape, softStroke, wavyRing } from './edges.js';
import { shade } from '../art/bible.js';
import { iceFloe, lavaFlow } from './streams.js';

const TAU = Math.PI * 2;

// Fili d'erba raccolti: il colore cambia per filo, un tracciato per colore
export function tuft(ctx, rng, x, y, colors, count, spread) {
  ctx.lineWidth = 1.7;
  colors.forEach((color, c) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (let i = c; i < count; i += colors.length) {
      const px = x + rng.range(-spread, spread);
      const py = y + rng.range(-spread, spread) * 0.55;
      const h = rng.range(5, 9.5);
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px - 0.6, py - h * 0.6, px - 3.2, py - h);
      ctx.moveTo(px + 0.8, py);
      ctx.quadraticCurveTo(px + 1.2, py - h * 0.6, px + 3.4, py - h * 0.85);
    }
    ctx.stroke();
  });
}

// Sasso con la luce in alto a sinistra: ombra sotto, corpo, riflesso
export function cobble(ctx, x, y, rx, ry, angle, color) {
  const oval = (dx, dy, k, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, rx * k, ry * k, angle, 0, TAU);
    ctx.fill();
  };
  oval(1.2, 1.8, 1.04, 'rgba(28, 18, 22, 0.36)');
  oval(0, 0, 1, color);
  oval(-rx * 0.14, -ry * 0.18, 0.66, 'rgba(255, 246, 224, 0.17)');
}

export function island(ctx, rng, n, colors) {
  const [x, y] = [n.x, n.y + n.radius * 0.6];
  softShape(ctx, wavyRing(rng, x, y, n.radius * 1.4, n.radius * 0.95, 0.06), [x, y], 14, colors);
}

export const inBed = (p, n, half) => p.points.some(([x, y]) => Math.hypot(n.x - x, n.y - y) < half + n.radius);

function river(ctx, p, look, nodes, rng) {
  const c = look.water;
  const half = p.width / 2;
  const line = [p.points];
  const bumps = edgeBumps(rng, p.points, 7);
  softStroke(ctx, line, half + 15, 18, c.bank, { bumps });
  softStroke(ctx, line, half + 5, 9, c.wet, { bumps });
  softStroke(ctx, line, half, 6, c.edge, { bumps });
  // La sponda a nord-ovest fa ombra sull'acqua: il corpo scende di qualche pixel
  softStroke(ctx, line, half - 4, 8, c.body, { bumps, dx: 1, dy: 1 });
  softStroke(ctx, line, half * 0.5, half * 0.8, c.deep, { dx: 2, dy: 3 });
  for (let i = 1; i < p.points.length - 1; i++) {
    const [x, y] = p.points[i];
    const [bx, by] = p.points[i + 1];
    const length = Math.hypot(bx - x, by - y) || 1;
    const [ux, uy] = [(bx - x) / length, (by - y) / length];
    const off = rng.range(-0.75, 0.75) * half;
    const [sx, sy, w] = [x - uy * off, y + ux * off, rng.range(8, 22)];
    ctx.strokeStyle = `rgba(${c.glint}, ${rng.range(0.16, 0.5)})`;
    ctx.lineWidth = rng.range(1.2, 2.4);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + ux * w * 0.5 - uy * 2.5, sy + uy * w * 0.5 + ux * 2.5, sx + ux * w, sy + uy * w);
    ctx.stroke();
    for (const side of [-1, 1]) {
      const d = side * (half + rng.range(5, 15));
      const [ex, ey] = [x - uy * d, y + ux * d];
      const roll = rng.next();
      if (roll < 0.4) tuft(ctx, rng, ex, ey, look.ground.tufts.colors, 4, 8);
      else if (roll < 0.6) cobble(ctx, ex, ey, rng.range(3, 7), rng.range(2.5, 5), roll * 9, rng.pick(look.plaza.stone));
    }
  }
  for (const n of nodes) if (inBed(p, n, half)) island(ctx, rng, n, c.bank);
}

// Letto asciutto: ombra sotto la sponda in luce, fondo più chiaro, crepe a zolle
function wadi(ctx, p, look, nodes, rng) {
  const c = look.wadi;
  const half = p.width / 2;
  const line = [p.points];
  const bumps = edgeBumps(rng, p.points, 9);
  softStroke(ctx, line, half + 10, 20, c.bank, { bumps });
  softStroke(ctx, line, half, 8, c.shade, { bumps });
  softStroke(ctx, line, half - 6, 12, c.bed, { bumps, dx: 4, dy: 5 });
  ctx.strokeStyle = c.crack;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 1; i < p.points.length - 1; i++) {
    const [x, y] = p.points[i];
    const [bx, by] = p.points[i + 1];
    const length = Math.hypot(bx - x, by - y) || 1;
    const at = (along, side) => [x + ((bx - x) / length) * along - ((by - y) / length) * side, y + ((by - y) / length) * along + ((bx - x) / length) * side];
    const mid = rng.range(-0.3, 0.3) * half;
    ctx.moveTo(...at(rng.range(-8, 8), -half * 0.7));
    ctx.lineTo(...at(rng.range(-8, 8), mid));
    ctx.lineTo(...at(rng.range(-8, 8), half * 0.7));
    ctx.moveTo(...at(0, mid));
    ctx.lineTo(...at(length, mid + rng.range(-9, 9)));
  }
  ctx.stroke();
  for (let i = 2; i < p.points.length - 1; i += 2) {
    const side = rng.next() < 0.5 ? -1 : 1;
    const [x, y] = p.points[i];
    for (let k = 0; k < 3; k++) cobble(ctx, x + side * half * rng.range(0.5, 0.95), y + rng.range(-14, 14), rng.range(2.5, 6), rng.range(2, 4.4), k, rng.pick(c.stone));
  }
  for (const n of nodes) if (inBed(p, n, half)) island(ctx, rng, n, c.bank);
}

// Acqua limpida o torbida: stesso letto, colori dal profilo
const STREAMS = { water: river, murk: river, wadi, ice: iceFloe, lava: lavaFlow };
export const drawStream = (ctx, p, look, nodes, rng) => STREAMS[p.kind](ctx, p, look, nodes, rng);

function palm(ctx, x, y, h, lean) {
  const [tx, ty] = [x + lean, y - h];
  for (const [w, color] of [[9, '#14141c'], [5.5, '#9a6a3c'], [2, '#c99558']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.1, y - h * 0.6, tx, ty);
    ctx.stroke();
  }
  [2.9, 0.25, 3.7, -0.6, 2.2, 0.95, -1.5].forEach((a, i) => {
    const [ex, ey] = [tx + Math.cos(a) * 34, ty + Math.sin(a) * 20 + 9];
    const [cx, cy] = [tx + Math.cos(a) * 20, ty + Math.sin(a) * 14 - 12];
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.quadraticCurveTo(cx, cy + 12, tx, ty + 3);
    ctx.fillStyle = i % 2 ? '#5fa04a' : '#3d7d3c';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#14141c';
    ctx.stroke();
  });
}

// Specchio d'acqua: si attraversa, non ferma nessuno
export function drawPool(ctx, { x, y, rx, ry, palms = [] }, look, rng) {
  const c = look.water;
  const ring = wavyRing(rng, x, y, rx, ry, 0.05);
  const scaled = (k) => ring.map(([px, py]) => [x + (px - x) * k, y + (py - y) * (1 + (k - 1) * rx / ry)]);
  softShape(ctx, scaled(1.24), [x, y], 30, c.bank);
  softShape(ctx, scaled(1.1), [x, y], 14, c.wet);
  softShape(ctx, ring, [x, y], 8, c.edge);
  softShape(ctx, ring.map(([px, py]) => [x + (px - x) * 0.88 + 1, y + (py - y) * 0.82 + 2]), [x, y], 14, c.body);
  softShape(ctx, ring.map(([px, py]) => [x + (px - x) * 0.55 + 3, y + (py - y) * 0.5 + 4]), [x, y], 30, c.deep, { alpha: 0.85 });
  for (let i = 0; i < 9; i++) {
    const [px, py] = [x + rng.range(-0.65, 0.65) * rx, y + rng.range(-0.55, 0.55) * ry];
    ctx.strokeStyle = `rgba(${c.glint}, ${rng.range(0.25, 0.6)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + 9, py - 2.5, px + rng.range(14, 24), py);
    ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const a = rng.next() * TAU;
    const [px, py] = [x + Math.cos(a) * (rx + 9), y + Math.sin(a) * (ry + 8)];
    if (i % 4) tuft(ctx, rng, px, py, ['#3f7a3c', shade('#5fa04a', 0.1), '#a3b85a'], 6, 8);
    else cobble(ctx, px, py, rng.range(4, 7), rng.range(3, 5), a, rng.pick(look.plaza.stone));
  }
  for (const [dx, dy, h, lean] of palms) {
    softStroke(ctx, [[[x + dx, y + dy], [x + dx + h * look.light.reach[0] * 0.8, y + dy + h * look.light.reach[1] * 0.8]]], 3, 5, `rgb(${look.light.tint})`, { alpha: look.light.alpha, steps: 3 });
    softStroke(ctx, [[[x + dx + h * look.light.reach[0] * 0.8, y + dy + h * look.light.reach[1] * 0.8], [x + dx + h * look.light.reach[0] * 0.8 + 6, y + dy + h * look.light.reach[1] * 0.8 + 2]]], 17, 26, `rgb(${look.light.tint})`, { alpha: look.light.alpha * 0.55, steps: 7 });
    palm(ctx, x + dx, y + dy, h, lean);
  }
}
