// Firme del Mago oltre alla Meteora: Frantumazione Glaciale e Tempesta Ionica. Sola lettura
import {
  TAU, INK, FLAT, clamp, easeOut, seedOf, disc, ink, ringRim, poly, chunk, flash, cracks, polar, hash, noise, jagged,
} from '../brush.js';

const ICE = '#7dd3fc';
const RIME = '#e0f2fe';

// Scheggia di ghiaccio che spunta da terra e pende verso fuori: due facce
function shard(ctx, x, y, lean, w, h) {
  if (h < 2) return;
  poly(ctx, [[x - w, y], [x + lean, y - h], [x + w, y], [x, y + w * 0.45]]);
  ink(ctx, ICE, 3);
  poly(ctx, [[x - w * 0.75, y], [x + lean * 0.92, y - h * 0.9], [x - w * 0.05, y + w * 0.2]]);
  ink(ctx, '#f8fafc', 0);
}

// Schegge in due corone, dal fondo verso chi guarda
function crown(o, seed) {
  return [[0.52, 9, 0.9], [0.86, 14, 1.15]].flatMap(([at, count, size]) => Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * TAU + noise(seed, i + count) * 0.4;
    const [x, y] = polar(o, angle, o.radius * at, 0.86);
    return { x, y, lean: Math.cos(angle) * 20 * size, w: 9 * size, h: (42 + noise(seed, i + count * 3) * 34) * size, wait: at * 0.1 };
  })).sort((p, q) => p.y - q.y);
}

export const glacial = {
  ground(ctx, o, t, { a }) {
    const grow = easeOut(t / 0.14);
    const fade = a * clamp((1 - t) * 1.8);
    ctx.fillStyle = RIME;
    ctx.globalAlpha = fade * 0.42;
    disc(ctx, o.x, o.y, o.radius * grow);
    ctx.fill();
    // Brina che corre verso fuori, poi vene chiare nel ghiaccio
    cracks(ctx, o, { count: 13, from: 0.08, to: 1.05 * grow, color: '#f0f9ff', width: 3, alpha: fade });
    ringRim(ctx, o.x, o.y, o.radius * grow, 14 * (1.1 - grow) + 3, '#f0f9ff', fade);
    if (t > 0.05) ringRim(ctx, o.x, o.y, o.radius * easeOut((t - 0.05) / 0.4), 5, ICE, a * clamp(1 - t * 1.6));
  },
  air(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    flash(ctx, o, clamp(1 - t / 0.12), a * (reduced ? 0.35 : 0.7), ['#38bdf8', '#e0f2fe', '#ffffff'], seed, 13);
    // La corona spunta, resta un istante e va in pezzi
    const broke = clamp((t - 0.42) / 0.16);
    ctx.lineJoin = 'round';
    for (const s of crown(o, seed)) {
      if (reduced && s.h > 62) continue;
      ctx.globalAlpha = a * (1 - broke);
      shard(ctx, s.x, s.y, s.lean, s.w, s.h * easeOut((t - s.wait) / 0.12) * (1 + broke * 0.2));
    }
    if (reduced || t < 0.42) return;
    // Ogni scheggia si spezza dov'era
    const s = (t - 0.42) / 0.58;
    crown(o, seed).forEach((p, i) => {
      for (let n = 0; n < 2; n++) {
        const angle = Math.atan2(p.y - o.y, p.x - o.x) + (noise(seed, i * 2 + n) - 0.5) * 1.6;
        const out = easeOut(s, 2) * (26 + noise(seed, i * 3 + n) * 46);
        const y = p.y - p.h * (n ? 0.7 : 0.35) * (1 - s) - Math.sin(s * Math.PI) * 26;
        ctx.globalAlpha = a * clamp((1 - s) * 2.5);
        chunk(ctx, p.x + Math.cos(angle) * out, y + Math.sin(angle) * out * FLAT, p.w * (n ? 0.75 : 1), hash(seed, i, n), s * 8 + i, 4, 0.4);
        ink(ctx, [RIME, ICE, '#f8fafc'][(i + n) % 3], 2);
      }
    });
  },
  mark(ctx, o, age, { a }) {
    const seed = seedOf(o);
    // Le lastre restano quando la corona è andata in pezzi
    const fade = a * clamp((1 - age) * 3) * clamp((age - 0.13) * 9);
    if (!fade) return;
    ctx.fillStyle = RIME;
    ctx.globalAlpha = fade * 0.22;
    disc(ctx, o.x, o.y, o.radius * 0.95);
    ctx.fill();
    for (let i = 0; i < 13; i++) {
      const [x, y] = polar(o, (i / 13) * TAU + noise(seed, i + 5), o.radius * (0.25 + noise(seed, i + 25) * 0.62), 0.86);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, FLAT);
      ctx.globalAlpha = fade * 0.85;
      chunk(ctx, 0, 0, (13 + noise(seed, i + 45) * 15) * (1 - age * 0.35), hash(seed, i, 9), i, 6, 0.3);
      ink(ctx, i % 2 ? '#bae6fd' : RIME, 2);
      ctx.restore();
    }
  },
};

const TICK = 0.4;

// Saetta dal cielo: alone, colore e nucleo
function bolt(ctx, x, y, height, seed, width, a, color, from = x + (noise(seed, 3) - 0.5) * 80) {
  ctx.lineJoin = 'round';
  for (const [w, c, k] of [[width * 3.2, color, 0.35], [width * 1.6, '#c7d2fe', 0.9], [width * 0.7, '#ffffff', 1]]) {
    ctx.globalAlpha = a * k;
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    jagged(ctx, from, y - height, x, y, seed, 22, 8);
  }
}

// Zona che segue il Mago: `time` = secondi rimasti. I fulmini cadono al ritmo dei colpi
export const ionstorm = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    const passed = (o.duration || 6) - (o.time ?? 3);
    const open = easeOut(passed / 0.35);
    const beat = 1 - (passed % TICK) / TICK;
    ctx.fillStyle = '#1e1b4b';
    ctx.globalAlpha = a * 0.3 * open;
    disc(ctx, o.x, o.y, o.radius * open);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * open, 2.5 + beat * 2, '#a5b4fc', a * 0.9);
    // Archi che corrono sul bordo
    ctx.lineCap = 'round';
    const spin = reduced ? 0 : now * 1.6;
    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = a * open * (0.35 + beat * 0.6);
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.radius * 0.88, spin + (i * TAU) / 4, spin + (i * TAU) / 4 + 0.7);
      ctx.stroke();
    }
    const step = Math.floor(passed / TICK);
    ctx.lineWidth = 2;
    for (let i = 0; i < (reduced ? 2 : 5); i++) {
      const angle = noise(hash(step, i), 1) * TAU;
      ctx.globalAlpha = a * beat * 0.8;
      jagged(ctx, ...polar(o, angle, 24), ...polar(o, angle, o.radius * (0.45 + noise(hash(step, i), 2) * 0.5)), hash(step, i), 13);
    }
  },
  air(ctx, o, t, { a, now, reduced }) {
    const passed = (o.duration || 6) - (o.time ?? 3);
    const left = o.time ?? 3;
    const open = easeOut(passed / 0.35);
    const step = Math.floor(passed / TICK);
    const beat = clamp(1 - (passed % TICK) / (TICK * 0.75));
    const high = 168;
    for (let i = 0; i < (reduced ? 1 : 3) && beat > 0; i++) {
      const seed = hash(step, i, 17);
      const [x, y] = polar(o, noise(seed, 1) * TAU, o.radius * open * Math.sqrt(noise(seed, 2)) * 0.92, 0.86);
      // Parte dalla corona di nubi
      bolt(ctx, x, y, high + y - o.y, seed, 3.4, a * beat, o.color, o.x + (x - o.x) * 0.6);
      flash(ctx, { x, y: y + 6, radius: 30 }, beat, a * 0.9, ['#818cf8', '#ffffff'], seed, 6);
    }
    // Corona di nubi, più chiare quando scaricano
    const puffs = reduced ? 7 : 11;
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < puffs; i++) {
        const angle = (i / puffs) * TAU + (reduced ? 0 : now * 0.35) + layer * 0.3;
        const [x, y] = polar(o, angle, o.radius * 0.62 * open, 0.3);
        ctx.globalAlpha = a * open * (layer ? 0.62 : 0.5);
        ctx.fillStyle = layer ? (beat > 0.6 && (i + step) % 3 === 0 ? '#818cf8' : '#3f3f66') : INK;
        disc(ctx, x, y - high + (layer ? -4 : 3), 30 + noise(i, 4) * 13 + (layer ? 0 : 4), 0.7);
        ctx.fill();
      }
    }
    // Gran finale: un fulmine solo, enorme, sull'ultimo colpo
    if (left > 0.3) return;
    const k = 1 - left / 0.3;
    bolt(ctx, o.x, o.y, high + 160, hash(9, Math.floor(k * 4)), 5 + k * 10, a, o.color);
    flash(ctx, { ...o, radius: o.radius * 0.7 }, k, a * (reduced ? 0.4 : 0.8), ['#818cf8', '#e0e7ff', '#ffffff'], 77, 12);
  },
  // Terra bruciata con archi residui
  mark(ctx, o, age, { a, now, reduced }) {
    const seed = seedOf(o);
    const fade = a * clamp((1 - age) * 3);
    ctx.save();
    ctx.translate(o.x, o.y);
    for (const [size, alpha] of [[0.72, 0.28], [0.5, 0.4], [0.24, 0.5]]) {
      ctx.globalAlpha = fade * alpha;
      chunk(ctx, 0, 0, o.radius * size, seed, 0, 15, 0.22);
      ink(ctx, '#1c1917', 0);
    }
    ctx.restore();
    cracks(ctx, o, { count: 7, from: 0.1, to: 0.75, color: '#4338ca', width: 2.5, alpha: fade * clamp(1.4 - age * 2), seed });
    if (reduced || age > 0.5) return;
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 2;
    const step = Math.floor(now * 9);
    for (let i = 0; i < 3; i++) {
      const angle = noise(hash(step, i), 1) * TAU;
      ctx.globalAlpha = fade * (1 - age * 2);
      jagged(ctx, ...polar(o, angle, o.radius * 0.2), ...polar(o, angle + 0.5, o.radius * 0.55), hash(step, i), 11);
    }
  },
};
