// Frecce che piovono e si piantano. Le caselle sono fisse nel mondo: la zona può seguire l'eroe, le frecce no.
// Tre piogge, tre disegni: di fuoco, che rallenta, e il Diluvio (signatures/archer.js)
import { INK, clamp, easeOut, disc, ringRim, noise, hash } from './brush.js';

const frac = (v) => v - Math.floor(v);

// Freccia conficcata o in volo, con la punta in (0, 0)
function arrow(ctx, x, y, s, look, sunk) {
  const { slant, shaft, wood, tip, fletch } = look;
  const len = shaft * s;
  const dx = -slant * len;
  const at = (k) => [x + dx * k, y - len * k];
  ctx.lineCap = 'round';
  for (const [w, color] of [[5.5 * s, INK], [2.6 * s, wood]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(...at(0));
    ctx.lineTo(...at(1));
    ctx.stroke();
  }
  ctx.lineWidth = 4 * s;
  ctx.strokeStyle = fletch;
  ctx.beginPath();
  ctx.moveTo(...at(0.74));
  ctx.lineTo(...at(1));
  ctx.stroke();
  if (sunk) return;
  ctx.lineWidth = 5 * s;
  ctx.strokeStyle = tip;
  ctx.beginPath();
  ctx.moveTo(...at(0));
  ctx.lineTo(...at(0.22));
  ctx.stroke();
}

// `layer`: 'ground' piantate, 'air' in volo, 'left' ciò che resta alla fine (`age` 0..1)
export function arrowField(ctx, o, passed, look, { a, reduced, layer, age = 0 }) {
  const { cell, cycle, height, size = 1 } = look;
  const land = 0.17;
  const reach = Math.ceil(o.radius / cell);
  const [cx, cy] = [Math.round(o.x / cell), Math.round(o.y / cell)];
  for (let gy = cy - reach; gy <= cy + reach; gy++) {
    for (let gx = cx - reach; gx <= cx + reach; gx++) {
      if (reduced && (gx + gy) % 2) continue;
      const seed = hash(gx, gy, 3);
      const x = (gx + (noise(seed, 1) - 0.5) * 0.8) * cell;
      const y = (gy + (noise(seed, 2) - 0.5) * 0.8) * cell;
      if (Math.hypot(x - o.x, y - o.y) > o.radius * 0.95) continue;
      const s = size * (0.85 + noise(seed, 4) * 0.3);
      if (layer === 'left') {
        ctx.globalAlpha = a * clamp((1 - age) * 5 - noise(seed, 6) * 2.5);
        arrow(ctx, x, y, s, look, true);
        continue;
      }
      // Ondate oblique: caselle vicine cadono una dopo l'altra
      const turn = passed / cycle - frac((gx * 0.31 + gy * 0.17) + noise(seed, 5) * 0.16);
      if (turn < 0) continue;
      const k = frac(turn);
      if (layer === 'air' && k < land) {
        const h = height * (1 - k / land);
        ctx.globalAlpha = a * 0.95;
        arrow(ctx, x - look.slant * h, y - h, s, look, false);
        if (!reduced) {
          ctx.globalAlpha = a * 0.35;
          ctx.lineWidth = 2.5 * s;
          ctx.strokeStyle = look.tip;
          ctx.beginPath();
          ctx.moveTo(x - look.slant * (h + 34), y - h - 34);
          ctx.lineTo(x - look.slant * (h + 84), y - h - 84);
          ctx.stroke();
        }
      } else if (layer === 'ground') {
        const old = (k - land) / (1 - land);
        // Prima di ricadere, la freccia del giro precedente sta ancora svanendo
        if (old < 0) continue;
        look.splash?.(ctx, x, y, old, a, reduced);
        ctx.globalAlpha = a * clamp((1 - old) * 5);
        arrow(ctx, x + Math.sin(old * 60) * 2 * clamp(1 - old * 7), y, s, look, true);
      }
    }
  }
}

function rain(color, look, floor) {
  const passed = (o) => (o.duration || 3) - (o.time ?? 1.5);
  return {
    field: true,
    ground(ctx, o, t, view) {
      const open = easeOut(passed(o) / 0.25);
      ctx.fillStyle = floor;
      ctx.globalAlpha = view.a * 0.2 * open;
      disc(ctx, o.x, o.y, o.radius * open);
      ctx.fill();
      ringRim(ctx, o.x, o.y, o.radius * open, 2.5, color, view.a * 0.9);
      arrowField(ctx, o, passed(o), look, { ...view, layer: 'ground' });
    },
    air: (ctx, o, t, view) => arrowField(ctx, o, passed(o), look, { ...view, layer: 'air' }),
  };
}

// Pioggia di Frecce: punte accese, una fiammata dove cadono
export const rainFire = rain('#fb923c', {
  cell: 40, cycle: 1, slant: 0.25, height: 170, shaft: 23, wood: '#78350f', tip: '#fde047', fletch: '#fb923c',
  splash(ctx, x, y, old, a, reduced) {
    if (old > 0.6) return;
    const k = clamp(1 - old / 0.6);
    for (const [r, color] of [[9, '#ea580c'], [5, '#fde047']]) {
      ctx.globalAlpha = a * k;
      ctx.fillStyle = color;
      disc(ctx, x, y - (reduced ? 2 : 3 + (1 - k) * 9), r * (0.5 + k * 0.6));
      ctx.fill();
    }
  },
}, '#7c2d12');

// Pioggia Incessante: verticale e fitta, ogni punta apre un cerchio nel fango che rallenta
export const rainMire = rain('#5eead4', {
  cell: 38, cycle: 1.5, slant: 0.06, height: 190, shaft: 19, wood: '#334155', tip: '#99f6e4', fletch: '#5eead4', size: 0.95,
  splash(ctx, x, y, old, a) {
    if (old > 0.5) return;
    const k = old * 2;
    ctx.globalAlpha = a * (1 - k) * 0.9;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#99f6e4';
    disc(ctx, x, y, 4 + k * 15, 0.6);
    ctx.stroke();
  },
}, '#134e4a');
