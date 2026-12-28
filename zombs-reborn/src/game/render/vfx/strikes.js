// Colpi ad arco (`slash`: x, y, angle, radius, arc): lama a mezzaluna e colpo di scudo. Sola lettura
import { INK, clamp, easeOut, ink, poly, seedOf, noise } from './brush.js';
import { blade } from './kit/blade.js';
import { fissures, front, reach } from './kit/ground.js';
import { glow, hot } from './kit/light.js';
import { streak } from './kit/trail.js';

// Secondi dal colpo: la lama tiene i suoi tempi anche se il segno a terra dura di più
const agedOf = (o, t) => t * (o.maxLife || 0.55);
// Testa e coda della lama corrono da un capo all'altro dell'arco; a 360° è un giro intero
const headAt = (s) => easeOut(s / 0.17, 2);
const tailAt = (s) => easeOut((s - 0.06) / 0.24, 2);

export const slash = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = agedOf(o, t);
    const seed = seedOf(o);
    const start = o.angle - o.arc / 2;
    const head = headAt(s);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.5, o.color, a * 0.34 * clamp(1 - s / 0.3), { own });
    reach(ctx, o, o.radius, o.color, a * 0.7 * clamp(1.6 - t * 1.7), seed, { width: 2, pieces: Math.max(3, Math.round(o.arc * 1.4)), from: start, spread: o.arc * head });
    // Solchi lasciati dal filo: si accendono al passaggio e si raffreddano
    const cuts = Math.max(3, Math.round(o.arc * (own && !reduced ? 1.5 : 0.8)));
    ctx.translate(o.x, o.y);
    for (let i = 0; i < cuts; i++) {
      const k = (i + 0.5) / cuts;
      if (head < k) continue;
      const from = start + o.arc * (k + (noise(seed, i) - 0.5) * 0.1);
      const span = 0.24 + noise(seed, i + 9) * 0.26;
      const r = o.radius * (0.72 + noise(seed, i + 18) * 0.2);
      const fade = a * clamp((1 - t) * 1.8);
      blade(ctx, r, from, from + span, 8, seed + i, INK, fade * 0.75);
      blade(ctx, r - 1.5, from + 0.03, from + span * 0.9, 3.4, seed + i, o.color, fade * clamp(1 - s / 0.42) * 0.9);
    }
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = agedOf(o, t);
    const [head, tail] = [headAt(s), tailAt(s)];
    if (tail >= 1) return;
    const seed = seedOf(o);
    const start = o.angle - o.arc / 2;
    const [from, to] = [start + o.arc * tail, start + o.arc * head];
    const thick = o.radius * 0.42 * (1 - tail * 0.55);
    const r = o.radius * 0.97;
    ctx.save();
    ctx.translate(o.x, o.y);
    // Scia secondaria: più interna, in ritardo
    if (!reduced && own) blade(ctx, r * 0.74, start + o.arc * tailAt(s + 0.03), start + o.arc * headAt(s - 0.03), thick * 0.45, seed + 3, o.color, a * 0.4);
    blade(ctx, r + 2, from, to, thick * 1.16, seed, INK, a * (own ? 0.5 : 0.25));
    blade(ctx, r, from, to, thick, seed, o.color, a * 0.92);
    if (own) blade(ctx, r + 1, from + (to - from) * 0.3, to, thick * 0.48, seed + 1, hot(true), a * 0.96, { rough: 0.7 });
    const [hx, hy] = [Math.cos(to) * r * 0.9, Math.sin(to) * r * 0.9];
    if (!reduced) glow(ctx, hx, hy, o.radius * 0.62, o.color, a * 0.85 * (1 - tail), { own, core: clamp(1 - s / 0.15) });
    ctx.restore();
    if (reduced || !own) return;
    // Schegge strappate dal filo, tangenti al colpo
    ctx.fillStyle = hot(true);
    for (let i = 0; i < 9; i++) {
      const k = noise(seed, i + 40);
      if (head < k) continue;
      const angle = start + o.arc * k;
      const fly = clamp((s - k * 0.12) / 0.22);
      const d = o.radius * (0.9 + fly * (0.2 + noise(seed, i + 50) * 0.35));
      const lead = angle + fly * 0.22;
      const [x, y] = [o.x + Math.cos(lead) * d, o.y + Math.sin(lead) * d];
      ctx.globalAlpha = a * clamp((1 - fly) * 1.6);
      streak(ctx, x, y, x - Math.cos(lead + 1.1) * 15, y - Math.sin(lead + 1.1) * 15, 4);
    }
  },
};

// Schianto: uno scudo di luce spinto in avanti e l'aria compressa che gli corre davanti. Tutto dentro l'arco
export const slam = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = agedOf(o, t);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.16);
    const cone = { from: o.angle - o.arc / 2, spread: o.arc };
    const fade = a * clamp((1 - t) * 1.8);
    if (!reduced) glow(ctx, o.x + Math.cos(o.angle) * o.radius * 0.5, o.y + Math.sin(o.angle) * o.radius * 0.5, o.radius, '#cbd5e1', a * 0.4 * clamp(1 - s / 0.25), { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own && !reduced ? 6 : 4, from: 0.3, to: 0.95, start: cone.from + o.arc * 0.14, spread: o.arc * 0.72 });
    for (const [w, color, k] of [[7, INK, 0.6], [2.4, '#cbd5e1', clamp(1.1 - t * 1.3)]]) {
      ctx.globalAlpha = fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius, '#e2e8f0', a * 0.7 * clamp(1.5 - t * 1.8), seed, { width: 2, pieces: Math.max(3, Math.round(o.arc * 2)), ...cone });
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = agedOf(o, t);
    const seed = seedOf(o);
    const push = easeOut(s / 0.18);
    const wave = clamp(1 - s / 0.36);
    const cone = { from: o.angle - o.arc / 2, spread: o.arc };
    const edge = o.radius * (0.45 + push * 0.55);
    // Aria compressa: tre creste una dietro l'altra, la prima sulla portata vera
    front(ctx, o, edge, o.radius * 0.5 * wave + 4, '#7c8ba1', a * wave * 0.7, seed, cone);
    if (own) front(ctx, o, edge * 0.99, o.radius * 0.24 * wave + 3, '#e2e8f0', a * wave * 0.95, seed + 1, cone);
    if (!reduced && own) front(ctx, o, edge * 0.62, o.radius * 0.2 * wave + 2, '#cbd5e1', a * wave * 0.6, seed + 2, { from: cone.from + o.arc * 0.12, spread: o.arc * 0.76 });
    // Lo scudo, visto di fronte: resta quanto basta a riconoscerlo
    const k = clamp(1 - (s - 0.16) / 0.16);
    if (!k) return;
    const size = 0.7 + push * 0.35;
    const d = o.radius * (0.36 + push * 0.36);
    ctx.translate(o.x + Math.cos(o.angle) * d, o.y + Math.sin(o.angle) * d - 4);
    if (!reduced) glow(ctx, 0, 0, o.radius * 0.62, '#dbe6f5', a * k * 0.75, { own, core: clamp(1 - s / 0.1) });
    // Si inclina verso il colpo senza mai capovolgersi
    ctx.rotate(Math.sin(o.angle) * 0.25 * (Math.cos(o.angle) < 0 ? -1 : 1));
    ctx.scale(size, size);
    ctx.lineJoin = 'round';
    ctx.globalAlpha = a * k * 0.92;
    const heater = (w) => poly(ctx, [[-w, -w * 1.05], [0, -w * 1.25], [w, -w * 1.05], [w * 0.92, w * 0.25], [0, w * 1.4], [-w * 0.92, w * 0.25]]);
    heater(23);
    ink(ctx, '#64748b', 3.5);
    heater(17);
    ink(ctx, '#b6c4d6', 0);
    ctx.fillStyle = own && s < 0.13 ? hot(true) : '#e2e8f0';
    poly(ctx, [[-3.4, -18], [3.4, -18], [3.4, -4], [12, -4], [12, 3], [3.4, 3], [3.4, 17], [-3.4, 17], [-3.4, 3], [-12, 3], [-12, -4], [-3.4, -4]]);
    ctx.fill();
  },
};
