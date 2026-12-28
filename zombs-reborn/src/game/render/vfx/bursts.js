// Scoppi che nascono anche dai proiettili: forza arcana, scarica di partenza e luce sacra.
// I tempi sono in secondi dal colpo, così la durata del segno non cambia lo scoppio
import { INK, TAU, clamp, chunk, easeOut, hash, ink, noise, polar, poly, seedOf } from './brush.js';
import { bolt } from './kit/bolt.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow, hot, shade } from './kit/light.js';
import { streak } from './kit/trail.js';

const secondsOf = (o, t, life) => t * (o.maxLife || life);
const WHITE_TIME = 0.14;

// Forza arcana: l'aria si gonfia e si strappa, la terra resta intera
export const force = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.55);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.24);
    const wave = clamp(1 - s / 0.38);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius * grow, '#150a2b', a * 0.5 * fade);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.4, '#8b5cf6', a * 0.5 * clamp(1 - s / 0.4), { own });
    reach(ctx, o, o.radius * grow, '#c4b5fd', a * 0.8 * clamp(1.6 - t * 1.8), seed, { width: 2.2 });
    front(ctx, o, o.radius * grow, o.radius * 0.3 * wave + 4, '#7c3aed', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.12 * wave + 2, '#ddd6fe', a * wave * 0.95, seed);
    if (!reduced) front(ctx, o, o.radius * easeOut((s - 0.07) / 0.3) * 0.78, o.radius * 0.14 * wave + 2, '#a78bfa', a * wave * 0.6, seed + 4);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.55);
    const seed = seedOf(o);
    const ball = clamp(1 - s / 0.22);
    for (const [size, color, k] of own ? [[0.5, '#6d28d9', 0.75], [0.33, '#a78bfa', 0.9], [0.18, '#ede9fe', 1]] : [[0.44, '#6d28d9', 0.6]]) {
      blot(ctx, o, o.radius * size * (0.5 + easeOut(s / 0.2) * 0.5) * ball ** 0.4, color, a * k * ball, seed + Math.round(size * 90), { wild: 0.5 });
    }
    if (!reduced) glow(ctx, o.x, o.y, o.radius, '#8b5cf6', a * 0.85 * clamp(1 - s / 0.26), { own, core: clamp(1 - s / WHITE_TIME) });
    // Schegge di magia: rombi strappati via, ognuno con la sua scia
    const fly = clamp(s / 0.45);
    if (fly >= 1) return;
    for (let i = 0; i < (reduced ? 5 : own ? 11 : 6); i++) {
      const angle = (i / 11) * TAU * (reduced ? 2.2 : 1) + noise(seed, i) * 0.5;
      const d = o.radius * (0.25 + easeOut(fly) * (0.45 + noise(seed, i + 20) * 0.25));
      const [x, y] = polar(o, angle, d);
      ctx.globalAlpha = a * clamp((1 - fly) * 2.2);
      if (!reduced && own) {
        ctx.fillStyle = '#a78bfa';
        streak(ctx, x, y, ...polar(o, angle, d * 0.62), 5);
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const size = 0.7 + noise(seed, i + 40) * 0.6;
      poly(ctx, [[11 * size, 0], [0, -4.5 * size], [-7 * size, 0], [0, 4.5 * size]]);
      ink(ctx, i % 2 ? '#c4b5fd' : '#8b5cf6', 1.6);
      ctx.restore();
    }
  },
};

// Passo Voltaico: il corpo è già altrove, dove stava resta la scarica
export const volt = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.5);
    const seed = seedOf(o);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius, '#0f0a24', a * 0.55 * fade);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.35, '#7c5cff', a * 0.5 * clamp(1 - s / 0.32), { own });
    reach(ctx, o, o.radius * easeOut(s / 0.14), '#c4b5fd', a * 0.8 * clamp(1.6 - t * 1.8), seed, { width: 2.2 });
    const grow = easeOut(s / 0.12);
    const arms = reduced ? 4 : own ? 7 : 4;
    // Due scatti di forma e poi basta: la scarica si spegne sul posto
    const beat = reduced ? 0 : Math.min(2, Math.floor(s / 0.07));
    for (let i = 0; i < arms; i++) {
      const angle = (i / arms) * TAU + noise(seed, i) * 0.6;
      bolt(ctx, o.x, o.y, ...polar(o, angle, o.radius * (0.74 + noise(seed, i + 9) * 0.24) * grow), hash(seed, i, beat), {
        color: '#8b5cf6', width: 9 * clamp(1.15 - t), branches: 2, alpha: a * fade, own: own && s < 0.06, reduced: reduced || !own || i % 2 === 1,
      });
    }
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.5);
    const seed = seedOf(o);
    const k = clamp(1 - s / 0.3);
    if (!k) return;
    // Il fulmine che si è portato via il Mago
    bolt(ctx, o.x + (noise(seed, 90) - 0.5) * 50, o.y - 170, o.x, o.y, hash(seed, 77), { color: '#8b5cf6', width: 15 * k, branches: 3, alpha: a * k, own: own && s < WHITE_TIME, reduced: reduced || !own });
    if (!reduced) glow(ctx, o.x, o.y - 14, o.radius * 0.75, '#8b7bff', a * k * 0.9, { own, core: clamp(1 - s / WHITE_TIME) });
    ctx.fillStyle = '#c4b5fd';
    for (let i = 0; i < (reduced ? 3 : own ? 7 : 4); i++) {
      const x = o.x + (noise(seed, i + 50) - 0.5) * 34;
      const y = o.y + 8 - noise(seed, i + 60) * 26 - s * 130;
      ctx.globalAlpha = a * k * 0.85;
      streak(ctx, x, y - 26, x, y + 12, 4.5);
    }
  },
};

// Luce sacra: lame di luce che escono dalla terra ferita. Oro ai bordi, bianco solo nell'attimo del colpo
export const novaHoly = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.6);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.22);
    const wave = clamp(1 - s / 0.34);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius * grow, '#2a1a06', a * 0.42 * fade);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.4, '#ffc45c', a * 0.5 * clamp(1 - s / 0.42), { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own && !reduced ? 8 : 5, from: 0.1, to: 0.9 });
    for (const [w, color, k] of [[5.5, INK, 0.45], [2.6, '#fcd34d', clamp(1.15 - t * 1.2)]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * grow, '#fde68a', a * 0.8 * clamp(1.6 - t * 1.9), seed, { width: 2.2 });
    front(ctx, o, o.radius * grow, o.radius * 0.24 * wave + 4, '#f0a92e', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.1 * wave + 2, '#fef3c7', a * wave * 0.95, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t, 0.6);
    const seed = seedOf(o);
    const rise = easeOut(s / 0.12) * clamp(1 - (s - 0.12) / 0.34);
    if (!reduced) glow(ctx, o.x, o.y - 6, o.radius * 1.05, '#ffcf70', a * 0.9 * clamp(1 - s / 0.28), { own, core: clamp(1 - s / WHITE_TIME) });
    if (rise > 0) {
      const count = reduced ? 6 : own ? 13 : 7;
      for (const [size, color] of own ? [[1, '#f0a92e'], [0.5, s < WHITE_TIME ? hot(true) : '#fde68a']] : [[1, '#f0a92e']]) {
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * TAU + noise(seed, i) * 0.5;
          const [x, y] = polar(o, angle, o.radius * (0.22 + noise(seed, i + 10) * 0.58));
          const h = o.radius * (0.42 + noise(seed, i + 30) * 0.5) * rise * (0.6 + size * 0.4);
          const w = (5 + noise(seed, i + 50) * 4) * size;
          // Le lame si aprono a raggiera, come una corona
          const lean = Math.cos(angle) * h * 0.22;
          ctx.globalAlpha = a * 0.9 * clamp(rise * 2);
          poly(ctx, [[x - w, y], [x + lean, y - h], [x + w, y], [x, y + w * 0.8]]);
          ctx.fill();
        }
      }
    }
    if (reduced || !own) return;
    // Scaglie di luce che restano sospese
    const drift = clamp(s / 0.55);
    for (let i = 0; i < 9; i++) {
      const [x, y] = polar(o, noise(seed, i + 70) * TAU, o.radius * (0.2 + noise(seed, i + 80) * 0.65));
      ctx.globalAlpha = a * Math.sin(drift * Math.PI) * 0.9;
      ctx.fillStyle = i % 2 ? '#fde68a' : '#fbbf24';
      chunk(ctx, x, y - 14 - drift * 40, 3.4, seed + i, s * 5 + i, 4, 0.3);
      ctx.fill();
    }
  },
};
