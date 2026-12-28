// Frecce che piovono e si piantano. Le caselle sono fisse nel mondo: la zona può seguire l'eroe, le frecce no.
// Tre piogge, tre disegni: di fuoco, che rallenta, e il Diluvio (signatures/archer.js)
import { INK, clamp, easeOut, disc, ringRim, noise, hash } from './brush.js';
import { blot, reach } from './kit/ground.js';
import { glow } from './kit/light.js';
import { streak, tongue } from './kit/trail.js';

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
export function arrowField(ctx, o, passed, look, { a, reduced, layer, age = 0, own = true }) {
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
        if (!reduced && look.trace) look.trace(ctx, x - look.slant * h, y - h, s, { a, own });
        else if (!reduced) {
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
        look.splash?.(ctx, x, y, old, a, reduced, own);
        ctx.globalAlpha = a * clamp((1 - old) * 5);
        arrow(ctx, x + Math.sin(old * 60) * 2 * clamp(1 - old * 7), y, s, look, true);
      }
    }
  }
}

const passedOf = (o) => (o.duration || 3) - (o.time ?? 1.5);

function rain(color, look, floor) {
  return {
    field: true,
    ground(ctx, o, t, view) {
      const open = easeOut(passedOf(o) / 0.25);
      ctx.fillStyle = floor;
      ctx.globalAlpha = view.a * 0.2 * open;
      disc(ctx, o.x, o.y, o.radius * open);
      ctx.fill();
      ringRim(ctx, o.x, o.y, o.radius * open, 2.5, color, view.a * 0.9);
      arrowField(ctx, o, passedOf(o), look, { ...view, layer: 'ground' });
    },
    air: (ctx, o, t, view) => arrowField(ctx, o, passedOf(o), look, { ...view, layer: 'air' }),
  };
}

// Pioggia di Frecce: punte accese con la loro traccia, una fiammata e un'ombra di bruciato dove cadono.
// Zona lunga con tanti colpi piccoli: bagliore basso, nessun lampo
const EMBER = '#fb923c';
const fireLook = {
  cell: 40, cycle: 1, slant: 0.25, height: 170, shaft: 23, wood: '#78350f', tip: '#fde047', fletch: EMBER,
  trace(ctx, x, y, s, { a, own }) {
    ctx.fillStyle = EMBER;
    ctx.globalAlpha = a * 0.5;
    streak(ctx, x, y, x - 0.25 * 105 * s, y - 105 * s, 6 * s);
    if (!own) return;
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * 0.8;
    streak(ctx, x, y, x - 0.25 * 58 * s, y - 58 * s, 3 * s);
    glow(ctx, x, y, 17, EMBER, a * 0.8, { own, core: 0.5 });
  },
  splash(ctx, x, y, old, a, reduced, own) {
    const seed = hash(x, y);
    blot(ctx, { x, y: y + 1 }, 13, '#1c100b', a * 0.4 * clamp((1 - old) * 2), seed, { squash: 0.6 });
    if (old > 0.55) return;
    const k = clamp(1 - old / 0.55);
    const lean = reduced ? 0 : Math.sin(old * 40 + (seed % 6)) * 4;
    for (const [size, color] of own ? [[1, '#ea580c'], [0.55, '#fde047']] : [[1, EMBER]]) {
      ctx.globalAlpha = a * clamp(k * 1.6);
      ctx.fillStyle = color;
      tongue(ctx, x, y + 2, 6.5 * size * (0.5 + k * 0.5), (12 + k * 17) * size, lean);
    }
    if (reduced || !own || old > 0.16) return;
    // Schegge del contatto
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * (1 - old / 0.16);
    for (const side of [-1, 1]) streak(ctx, x + side * (6 + old * 90), y - 5 - old * 40, x + side * 3, y, 3.5);
  },
};
export const rainFire = {
  field: true,
  ground(ctx, o, t, { own = true, ...view }) {
    const { a } = view;
    const passed = passedOf(o);
    const open = easeOut(passed / 0.25);
    const fade = a * clamp((o.time ?? 1.5) * 4);
    const seed = hash(o.radius, 21);
    blot(ctx, o, o.radius * 0.95 * open, '#431407', fade * (own ? 0.24 : 0.1), seed, { wild: 0.14, squash: 1 });
    glow(ctx, o.x, o.y, o.radius * 1.15 * open, '#f97316', fade * 0.2, { own });
    reach(ctx, o, o.radius * open, EMBER, fade * 0.95, seed, { width: own ? 3 : 2, pieces: 13 });
    arrowField(ctx, o, passed, fireLook, { ...view, own, layer: 'ground' });
  },
  air: (ctx, o, t, view) => arrowField(ctx, o, passedOf(o), fireLook, { ...view, layer: 'air' }),
};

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
