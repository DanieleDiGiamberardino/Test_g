// Turbine e Fulmine Globulare: ciò che gira attorno a un punto che può muoversi. Il seme non usa mai la posizione.
// Le zone non hanno una fine visiva (`t` = null), gli anelli di un colpo sì (`t` 0..1)
import { INK, TAU, clamp, disc, hash, noise, polar } from './brush.js';
import { blade } from './kit/blade.js';
import { bolt } from './kit/bolt.js';
import { blot, reach } from './kit/ground.js';
import { glow, hot, shade } from './kit/light.js';
import { streak } from './kit/trail.js';

const life = (t) => (t === null ? 1 : clamp((1 - t) * 2.5));
const WHITE_TIME = 0.14;

// Un anello a ogni giro di spada: le lame leggono l'orologio, così tra un giro e l'altro non si vede stacco
export const vortex = {
  ground(ctx, o, t, { a, now, reduced, own = true }) {
    const seed = hash(o.radius, 3);
    const alpha = a * life(t) * clamp((t ?? 1) * 10 + 0.3);
    shade(ctx, o.x, o.y, o.radius * 0.95, '#0c1a26', alpha * 0.34);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.15, o.color, alpha * 0.22, { own });
    reach(ctx, o, o.radius, o.color, alpha * 0.8, seed, { width: 2.2, pieces: 10, from: reduced ? 0 : now * 0.9 });
    if (reduced || !own) return;
    // Polvere tirata nel giro
    ctx.fillStyle = '#c9d6df';
    for (let i = 0; i < 12; i++) {
      const angle = now * (4 + noise(seed, i) * 3) + i * 2.4;
      const r = o.radius * (0.45 + noise(seed, i + 20) * 0.5);
      const [x, y] = polar(o, angle, r);
      ctx.globalAlpha = alpha * 0.5;
      streak(ctx, x, y, x + Math.sin(angle) * 20 - Math.cos(angle) * 4, y - Math.cos(angle) * 20 - Math.sin(angle) * 4, 3.4);
    }
  },
  air(ctx, o, t, { a, now, reduced, own = true }) {
    const s = (t ?? 1) * (o.maxLife || 0.5);
    const seed = hash(o.radius, 4);
    const alpha = a * life(t) * clamp((t ?? 1) * 10 + 0.3);
    const spin = now * 13;
    ctx.save();
    ctx.translate(o.x, o.y);
    const arms = reduced ? 2 : own ? 3 : 2;
    for (let i = 0; i < arms; i++) {
      const head = spin + (i * TAU) / arms;
      const r = o.radius * (0.97 - (i % 3) * 0.13);
      const span = 1.75 - (i % 3) * 0.2;
      const thick = o.radius * (0.2 - (i % 3) * 0.02);
      if (!reduced && own) blade(ctx, r + 1.5, head - span, head, thick * 1.2, seed + i, INK, alpha * 0.4);
      blade(ctx, r, head - span, head, thick, seed + i, o.color, alpha * 0.85);
      if (own) blade(ctx, r, head - span * 0.6, head, thick * 0.42, seed + i + 9, s < WHITE_TIME ? hot(true) : '#dff3fb', alpha * 0.95, { rough: 0.7 });
    }
    // Vento interno, più lento delle lame
    if (!reduced) for (let i = 0; i < (own ? 3 : 2); i++) blade(ctx, o.radius * 0.5, spin * 0.6 + i * 2.1 - 1.3, spin * 0.6 + i * 2.1, o.radius * 0.08, seed + i + 20, '#a9d8ee', alpha * 0.5);
    ctx.restore();
    if (!reduced) glow(ctx, ...polar(o, spin, o.radius * 0.85), o.radius * 0.42, o.color, alpha * 0.6, { own, core: clamp(1 - s / WHITE_TIME) });
  },
};

// Sfera di tempesta: resta sospesa e frusta il terreno. È una zona che dura: niente bianco, solo lilla chiaro
export const storm = {
  ground(ctx, o, t, { a, now, reduced, own = true }) {
    const seed = hash(o.radius, 5);
    const alpha = a * life(t);
    shade(ctx, o.x, o.y, o.radius * 1.02, '#0b0d24', alpha * 0.42);
    blot(ctx, o, o.radius * 0.9, '#312e81', alpha * (own ? 0.13 : 0.07), seed, { wild: 0.16, squash: 1 });
    glow(ctx, o.x, o.y, o.radius * 1.05, o.color, alpha * 0.2, { own });
    reach(ctx, o, o.radius, o.color, alpha * 0.85, seed, { width: own ? 3 : 2.2, pieces: 9 });
    if (reduced || !own) return;
    // Bruciature che restano dove la sfera ha frustato poco fa
    const step = Math.floor(now * 7);
    for (let i = 1; i < 5; i++) {
      const at = hash(o.radius, step - i, 0);
      const [x, y] = polar(o, noise(at, 1) * TAU, o.radius * (0.35 + noise(at, 2) * 0.55), 0.9);
      ctx.globalAlpha = alpha * (0.5 - i * 0.1);
      ctx.fillStyle = '#a5b4fc';
      disc(ctx, x, y, 7 - i, 0.55);
      ctx.fill();
    }
  },
  air(ctx, o, t, { a, now, reduced, own = true }) {
    const alpha = a * life(t);
    const y = o.y - 34;
    const step = Math.floor(now * (reduced ? 2 : 7));
    const arcs = reduced ? 2 : own ? 3 : 2;
    for (let i = 0; i < arcs; i++) {
      const at = hash(o.radius, step, i);
      const [x2, y2] = polar(o, noise(at, 1) * TAU, o.radius * (0.35 + noise(at, 2) * 0.55), 0.9);
      // `own: false` toglie il bianco: la zona resta accesa a lungo
      bolt(ctx, o.x, y, x2, y2, at, { color: i % 2 ? '#c7d2fe' : '#a5b4fc', width: own ? 8 : 6, branches: own ? 2 : 1, alpha: alpha * 0.95, own: false, reduced });
    }
    const breath = reduced ? 1 : 1 + Math.sin(now * 9) * 0.06;
    const orb = { x: o.x, y };
    const wild = reduced ? 0 : step;
    if (!reduced) glow(ctx, o.x, y, 74 * breath, o.color, alpha * 0.85, { own });
    for (const [r, color, k, rough] of [[25, '#1e1b4b', 0.75, 0.3], [21, o.color, 0.9, 0.34], [13, '#a5b4fc', 0.95, 0.3], [6.5, own ? '#e0e7ff' : '#a5b4fc', 1, 0.2]]) {
      blot(ctx, orb, r * breath, color, alpha * k, hash(wild, r), { wild: rough, squash: 1 });
    }
    if (reduced || !own) return;
    for (let i = 0; i < 3; i++) {
      const angle = now * 5 + (i * TAU) / 3;
      const [x2, y2] = [o.x + Math.cos(angle) * 38, y + Math.sin(angle) * 24];
      bolt(ctx, o.x + Math.cos(angle) * 14, y + Math.sin(angle) * 12, x2, y2, hash(step, i, 31), { color: '#a5b4fc', width: 4, branches: 0, alpha: alpha * 0.8, own: false, reduced: true });
    }
  },
};
