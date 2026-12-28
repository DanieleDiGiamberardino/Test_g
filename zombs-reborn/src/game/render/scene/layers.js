// Strati di dettaglio di un bioma, sopra la trama e sotto strade e corsi: lastricato perduto, ghiaccio
// affiorante, cumuli di neve, fessure laviche, detriti. Il profilo sceglie quali e di che colore
import { WORLD_SIZE } from '../../../data/config.js';
import { softShape, softStroke, wavyRing } from './edges.js';
import { cobble } from './details.js';

const spot = (rng, pad = 60) => pad + rng.next() * (WORLD_SIZE - pad * 2);

function crack(rng, x, y, turn, steps, stride) {
  let a = turn;
  const out = [[x, y]];
  for (let i = 0; i < steps; i++) {
    // Zigzag attorno a una direzione, non un filo che si arriccia
    a = turn + rng.range(-0.95, 0.95);
    out.push([x += Math.cos(a) * stride, y += Math.sin(a) * stride * 0.7]);
  }
  return out;
}

const PAINTERS = {
  // Resti di selciato: file di lastre, sempre più rade verso il bordo
  flags(ctx, rng, { count, colors, alpha }) {
    for (let i = 0; i < count; i++) {
      const [x, y, turn, reach] = [spot(rng), spot(rng), rng.range(-0.5, 0.5), rng.range(50, 110)];
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      for (let v = -reach; v < reach; v += 21) {
        for (let u = -reach; u < reach; u += 31) {
          if (rng.next() < 0.25 + Math.hypot(u, v) / reach * 0.75) continue;
          const [px, py] = [u + rng.range(-3, 3) + ((v / 21) % 2) * 9, v + rng.range(-2, 2)];
          ctx.globalAlpha = alpha * rng.range(0.6, 1);
          cobble(ctx, x + px * c - py * s, y + (px * s + py * c) * 0.8, rng.range(11, 15), rng.range(7, 9.5), turn, rng.pick(colors));
        }
      }
    }
  },
  rubble(ctx, rng, { count, colors, alpha = 0.8 }) {
    for (let i = 0; i < count; i++) {
      const [x, y] = [spot(rng), spot(rng)];
      ctx.globalAlpha = alpha;
      for (let k = 0; k < 5; k++) cobble(ctx, x + rng.range(-32, 32), y + rng.range(-20, 20), rng.range(2.5, 8), rng.range(2, 5.5), rng.next() * 3, rng.pick(colors));
    }
  },
  // Lastre di ghiaccio che affiorano dalla neve
  sheets(ctx, rng, { count, edge, body, shine }) {
    for (let i = 0; i < count; i++) {
      const [x, y, rx] = [spot(rng), spot(rng), rng.range(46, 120)];
      const ry = rx * rng.range(0.42, 0.62);
      const ring = wavyRing(rng, x, y, rx, ry, 0.12);
      softShape(ctx, ring, [x, y], 22, edge, { alpha: 0.7 });
      softShape(ctx, ring.map(([px, py]) => [x + (px - x) * 0.86 + 1, y + (py - y) * 0.82 + 2]), [x, y], 16, body, { alpha: 0.8 });
      ctx.strokeStyle = shine;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const [px, py, w] = [x + rng.range(-0.55, 0.4) * rx, y + rng.range(-0.4, 0.5) * ry, rng.range(9, 26)];
        ctx.moveTo(px, py);
        ctx.lineTo(px + w, py - w * 0.4);
      }
      ctx.stroke();
    }
  },
  // Cumuli: cresta in luce, ombra sottovento
  mounds(ctx, rng, { count, light, dark }) {
    for (let i = 0; i < count; i++) {
      const [x, y, w, lift] = [spot(rng), spot(rng), rng.range(70, 170), rng.range(10, 22)];
      const crest = Array.from({ length: 11 }, (_, k) => [x + (k / 10) * w, y - Math.sin((k / 10) * Math.PI) * lift + (k / 10) * 6]);
      softStroke(ctx, [crest], 6, 14, dark, { alpha: 0.24, steps: 4, dx: 4, dy: 8 });
      softStroke(ctx, [crest.slice(1, -1)], 3, 8, light, { alpha: 0.5, steps: 4 });
    }
  },
  // Fessure con la brace in fondo: alone, roccia bruciata, filo vivo
  fissures(ctx, rng, { count, glow, burnt, hot }) {
    // Un ramo principale e due laterali; la brace si vede solo dove la fessura è larga
    const main = Array.from({ length: count }, () => crack(rng, spot(rng), spot(rng), rng.next() * Math.PI * 2, 8, 15));
    const side = main.flatMap((l) => [3, 5].map((at) => crack(rng, ...l[at], rng.next() * Math.PI * 2, 3, 12)));
    softStroke(ctx, main, 8, 22, glow, { alpha: 0.26, steps: 5 });
    softStroke(ctx, [...main, ...side], 1, 1.4, burnt, { alpha: 0.9, steps: 2 });
    softStroke(ctx, main.map((l) => l.slice(1, -1)), 2.2, 2, burnt, { alpha: 0.9, steps: 3 });
    softStroke(ctx, main.map((l) => l.slice(2, -2)), 0.9, 1, hot, { alpha: 0.9, steps: 2 });
  },
};

export function paintLayers(ctx, rng, layers) {
  for (const { kind, ...data } of layers) {
    PAINTERS[kind](ctx, rng.fork(kind), data);
    ctx.globalAlpha = 1;
  }
}
