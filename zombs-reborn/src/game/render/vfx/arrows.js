// Frecce e Martello Sacro in volo: il contesto è già sulla punta e ruotato. Sola lettura.
// La freccia semplice è anche l'attacco base dell'Arciere: sobria, e più ricca solo per le skill (`vfx: 'arrow'`)
import { INK, chunk, ink, noise, poly } from './brush.js';
import { blade } from './kit/blade.js';
import { glow, hot } from './kit/light.js';
import { fadeTail, flameTail, streak } from './kit/trail.js';

const WOOD = '#8a5a2b';
const STEEL = '#e2e8f0';
const scaleOf = (p) => Math.max(1, (p.size || 10) / 11);
const beatOf = (p) => Math.floor((p.x + p.y) / 14);

function shaft(ctx, from, to, half, edge = 1.3) {
  ctx.fillStyle = INK;
  ctx.fillRect(from - 1, -half - edge, to - from + 2, (half + edge) * 2);
  ctx.fillStyle = WOOD;
  ctx.fillRect(from, -half, to - from, half * 2);
}

function fletching(ctx, x, length, width, color, edge = 1.6) {
  for (const side of [-1, 1]) {
    poly(ctx, [[x, side], [x + length * 0.7, side], [x + length * 0.45, side * width], [x - length * 0.35, side * width]]);
    ink(ctx, color, edge);
  }
}

export function arrow(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const skill = p.vfx === 'arrow';
  const s = p.size > 8 && skill ? 1.35 : 1.15;
  if (!reduced) {
    if (skill && own) glow(ctx, -8, 0, 30, p.color, a * 0.55, { own });
    ctx.globalAlpha = a * (skill ? 0.7 : 0.6);
    ctx.fillStyle = p.color;
    if (skill) flameTail(ctx, 50 * s, 3.8 * s, now * 30 + p.angle * 7, 5, 0.5);
    else streak(ctx, 4, 0, -46, 0, 5.5);
    if (skill && own) {
      ctx.globalAlpha = a * 0.5;
      for (const side of [-1, 1]) streak(ctx, 6, side * 3.5, -30 - noise(beatOf(p), side + 3) * 14, side * 6.5, 1.8);
    }
  }
  ctx.globalAlpha = a;
  ctx.scale(s, s);
  // In raffica si coprono a vicenda: contorno sottile, o diventano una macchia scura
  shaft(ctx, -16, 8, 1.2, 0.8);
  fletching(ctx, -17, 10, skill ? 5 : 3.8, p.color, skill ? 1 : 0.7);
  poly(ctx, [[16, 0], [5, -5], [7.5, 0], [5, 5]]);
  ink(ctx, STEEL, skill ? 1.4 : 1);
}

// Dardo d'assedio: cuspide larga che spacca l'aria, due veli di vento ai lati
export function heavyarrow(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const s = scaleOf(p) * 1.15;
  fadeTail(ctx, p, (reduced ? 46 : 104) * s, 8 * s, own ? 0.75 : 0.5);
  if (!reduced) {
    glow(ctx, 6 * s, 0, 46 * s, p.color, a * 0.7, { own });
    ctx.fillStyle = p.color;
    const beat = Math.floor(beatOf(p) / 2);
    for (const side of [-1, 1]) {
      ctx.globalAlpha = a * 0.75;
      poly(ctx, [[33 * s, 0], [8 * s, side * 13 * s], [-34 * s - noise(beat, side + 1) * 16, side * 21 * s], [-4 * s, side * 10.5 * s]]);
      ctx.fill();
      if (!own) continue;
      ctx.globalAlpha = a * 0.55;
      streak(ctx, -20 * s, side * 6 * s, (-70 - noise(beat, side + 5) * 24) * s, side * 9 * s, 2.4);
    }
  }
  ctx.globalAlpha = a;
  ctx.scale(s, s);
  shaft(ctx, -31, 10, 1.7);
  fletching(ctx, -33, 15, 9, p.color);
  poly(ctx, [[27, 0], [7, -10], [12, 0], [7, 10]]);
  ink(ctx, '#94a3b8');
  poly(ctx, [[24, 0], [10, -6.5], [13, 0]]);
  ink(ctx, own ? '#f8fafc' : STEEL, 0);
}

// Martello che rotea: la testa lascia due falci di luce, la corsa una scia d'oro
export function hammer(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const spin = now * 18;
  if (!reduced) {
    glow(ctx, 0, 0, 50, '#ffc45c', a * 0.75, { own });
    ctx.globalAlpha = a * 0.6;
    ctx.fillStyle = '#f0a92e';
    flameTail(ctx, 58, 11, now * 26, 8, 1);
  }
  ctx.rotate(spin);
  ctx.scale(1.15, 1.15);
  const arcs = reduced ? 1 : 2;
  for (let i = 0; i < arcs; i++) {
    const head = i * Math.PI;
    blade(ctx, 24, head - 2, head, 11 - i * 3, i + 3, i ? '#f0a92e' : p.color, a * (reduced ? 0.5 : 0.8 - i * 0.25));
  }
  if (!reduced && own) blade(ctx, 24, -1, 0, 4, 9, hot(own, p.color), a * 0.9);
  ctx.globalAlpha = a;
  ctx.lineJoin = 'round';
  shaft(ctx, -17, 9, 2.3);
  poly(ctx, [[7, -13], [19, -11], [21, 0], [19, 11], [7, 13], [9, 0]]);
  ink(ctx, '#f0b83e', 2.6);
  poly(ctx, [[10, -9], [16, -8], [17.5, 0], [12, 0]]);
  ink(ctx, own ? '#fef3c7' : p.color, 0);
  chunk(ctx, -18, 0, 4, 2, 0, 5, 0.2);
  ink(ctx, '#f0b83e', 1.8);
}
