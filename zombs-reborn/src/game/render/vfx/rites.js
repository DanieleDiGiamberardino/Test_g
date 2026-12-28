// Riti e grida: Onda Curativa, urli e Marchio dell'Eretico. Tempi in secondi dal lancio. Sola lettura
import { TAU, INK, FLAT, clamp, crescent, easeOut, seedOf, disc, ink, poly, polar, noise, rim } from './brush.js';
import { blot, front, reach } from './kit/ground.js';
import { glow, hot, shade } from './kit/light.js';
import { streak, tongue } from './kit/trail.js';

const WHITE_TIME = 0.13;

// Croce di luce a punte: braccia che si assottigliano, il piede più lungo
export function lightCross(ctx, x, y, s, color, squeeze = 1) {
  const w = s * 0.2;
  const arm = s * 0.72 * squeeze;
  poly(ctx, [[x, y - s], [x + w, y - w], [x + arm, y], [x + w, y + w], [x, y + s * 1.25], [x - w, y + w], [x - arm, y], [x - w, y - w]]);
  ink(ctx, color, 1.4);
}

// Cura: un'onda morbida che fiorisce attorno a chi prega. Mai bianca: è un aiuto, non un colpo
export const novaHeal = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.8);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.34);
    const wave = clamp(1 - s / 0.5);
    const fade = clamp((1 - t) * 1.7);
    blot(ctx, o, o.radius * 0.92 * grow, '#22c55e', a * 0.1 * fade, seed, { wild: 0.12, squash: 1 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.3, '#4ade80', a * 0.34 * clamp(1 - s / 0.6), { own });
    // Petali incisi: un fiore che si apre
    const petals = reduced ? 6 : 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals) * TAU + (seed % 6);
      const [tip, half] = [polar(o, angle, o.radius * 0.84 * grow), TAU / petals * 0.42];
      for (const side of [-1, 1]) {
        ctx.moveTo(...polar(o, angle, o.radius * 0.24 * grow));
        ctx.quadraticCurveTo(...polar(o, angle + side * half, o.radius * 0.6 * grow), ...tip);
      }
    }
    for (const [w, color, k] of [[4.5, INK, 0.28], [2, '#86efac', 0.75]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * grow, o.color, a * 0.85 * clamp(1.6 - t * 1.8), seed, { width: 2.4 });
    front(ctx, o, o.radius * grow, o.radius * 0.22 * wave + 4, '#4ade80', a * wave * 0.6, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.09 * wave + 2, '#fde68a', a * wave * 0.8, seed + 2);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.8);
    const seed = seedOf(o);
    if (!reduced) glow(ctx, o.x, o.y - 10, 74, '#a7f3b0', a * 0.6 * clamp(s / 0.08) * clamp(1 - s / 0.55), { own });
    const count = reduced ? 6 : own ? 15 : 7;
    ctx.lineJoin = 'round';
    for (let i = 0; i < count; i++) {
      const k = clamp((t - noise(seed, i + 9) * 0.22) / 0.78);
      if (!k || k >= 1) continue;
      const [x, y] = polar(o, (i / count) * TAU + noise(seed, i), o.radius * (0.25 + noise(seed, i + 20) * 0.6), 0.9);
      const at = y - easeOut(k, 2) * (46 + noise(seed, i + 40) * 40);
      ctx.globalAlpha = a * clamp(k * 6) * clamp((1 - k) * 2.2);
      if (i % 3 === 0) {
        lightCross(ctx, x, at, 9 + noise(seed, i + 60) * 4, i % 2 ? '#bbf7d0' : '#fde68a');
        continue;
      }
      ctx.fillStyle = i % 2 ? '#86efac' : '#fde68a';
      streak(ctx, x, at - 9, x + Math.sin(k * 5 + i) * 3, at + 16, 4);
    }
  },
};

// Urlo: creste di suono strappate, una dietro l'altra, che spingono la polvere davanti a sé
export const novaShout = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.7);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.24, 2);
    shade(ctx, o.x, o.y, o.radius * grow, '#1f1206', a * 0.36 * clamp((1 - t) * 1.6));
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.05, o.color, a * 0.36 * clamp(1 - s / 0.36), { own });
    reach(ctx, o, o.radius * grow, o.color, a * 0.8 * clamp(1.6 - t * 1.7), seed, { width: 2.4, pieces: 12 });
    // Solchi del fiato: corti, a gruppi, sempre dal centro in fuori
    const lines = reduced ? 8 : own ? 20 : 10;
    for (let i = 0; i < lines; i++) {
      const angle = (i / lines) * TAU + (noise(seed, i) - 0.5) * 0.3;
      const far = o.radius * grow * (0.6 + noise(seed, i + 30) * 0.34);
      ctx.globalAlpha = a * 0.5 * clamp((1 - t) * 1.6);
      ctx.fillStyle = i % 3 ? INK : o.color;
      streak(ctx, ...polar(o, angle, far), ...polar(o, angle, far * (0.55 + noise(seed, i + 50) * 0.2)), 5);
    }
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.7);
    const seed = seedOf(o);
    const waves = reduced ? 2 : own ? 4 : 2;
    for (let i = 0; i < waves; i++) {
      const k = clamp((s - i * 0.075) / 0.36);
      if (!k || k >= 1) continue;
      const r = o.radius * (0.14 + easeOut(k, 2) * 0.86);
      const fat = (o.radius * 0.1 + 4) * (1 - k * 0.6);
      // Ogni cresta è rotta in lobi: la voce non è un cerchio
      const lobes = 5;
      for (let j = 0; j < lobes; j++) {
        const half = (Math.PI / lobes) * (0.6 + noise(seed, i * 9 + j + 40) * 0.26);
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate((j / lobes) * TAU + i * 0.63 + noise(seed, i * 9 + j) * 0.3);
        crescent(ctx, r, half, fat);
        ctx.globalAlpha = a * (1 - k) * 0.4;
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.globalAlpha = a * (1 - k) * 0.9;
        ctx.fillStyle = i % 2 ? '#fde68a' : o.color;
        ctx.fill();
        // Eco: una seconda cresta sottile, appena dietro
        if (own && !reduced) {
          crescent(ctx, r - fat * 1.35, half * 0.72, fat * 0.32);
          ctx.globalAlpha = a * (1 - k) * 0.7;
          ctx.fill();
        }
        ctx.restore();
      }
    }
    if (!reduced) glow(ctx, o.x, o.y - 14, 84, o.color, a * 0.85 * clamp(1 - s / 0.22), { own, core: clamp(1 - s / WHITE_TIME) });
    if (reduced || !own) return;
    // Polvere e sassolini alzati dalla prima cresta
    const fly = clamp(s / 0.6);
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * TAU + noise(seed, i + 70) * 0.4;
      const [x, y] = polar(o, angle, o.radius * (0.3 + easeOut(fly) * (0.35 + noise(seed, i + 80) * 0.3)));
      ctx.globalAlpha = a * 0.7 * clamp((1 - fly) * 2);
      ctx.fillStyle = i % 2 ? '#a8865a' : '#57432c';
      const r = 2.4 + noise(seed, i + 90) * 3;
      const lift = Math.sin(fly * Math.PI) * 20;
      poly(ctx, [[x - r, y - lift], [x, y - lift - r], [x + r, y - lift + 1], [x, y - lift + r]]);
      ctx.fill();
    }
  },
};

// Marchio dell'Eretico: un sigillo rovente impresso nella pietra e, sopra, l'occhio di brace che giudica
export const brand = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.8);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.16);
    const wave = clamp(1 - s / 0.3);
    const fade = clamp((1 - t) * 1.6);
    const cool = clamp(1.2 - t * 1.1);
    shade(ctx, o.x, o.y, o.radius * grow, '#1a0a05', a * 0.7 * fade);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.3, '#f97316', a * 0.4 * clamp(1 - s / 0.5), { own });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Sigillo: tre lame incrociate sotto un'iride spezzata
    rim(ctx, () => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * TAU + 0.3;
        ctx.moveTo(...polar(o, angle - 0.16, o.radius * 0.46 * grow));
        ctx.lineTo(...polar(o, angle, o.radius * 0.88 * grow));
        ctx.lineTo(...polar(o, angle + 0.16, o.radius * 0.46 * grow));
        if (reduced || !own) continue;
        ctx.moveTo(...polar(o, angle + TAU / 12, o.radius * 0.56 * grow));
        ctx.lineTo(...polar(o, angle + TAU / 12, o.radius * 0.72 * grow));
      }
    }, 2.6, '#fb923c', a * fade * cool, 4);
    reach(ctx, o, o.radius * 0.4 * grow, '#fdba74', a * fade * 0.75, seed + 3, { width: 2.4, pieces: 6 });
    reach(ctx, o, o.radius * grow, '#fdba74', a * 0.85 * clamp(1.6 - t * 1.8), seed, { width: 2.4 });
    front(ctx, o, o.radius * grow, o.radius * 0.24 * wave + 4, '#ea580c', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.1 * wave + 2, '#fde68a', a * wave * 0.9, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.8);
    const seed = seedOf(o);
    if (!reduced) glow(ctx, o.x, o.y - 10, o.radius * 0.85, '#fb923c', a * 0.8 * clamp(1 - s / 0.26), { own, core: clamp(1 - s / WHITE_TIME) });
    const open = easeOut(s / 0.14);
    const alpha = a * clamp((1 - t) * 2.6);
    const [w, h] = [40, 21 * open];
    const y = o.y - 60;
    const lid = (k) => {
      ctx.beginPath();
      ctx.moveTo(o.x - w * k, y);
      ctx.quadraticCurveTo(o.x - w * 0.1, y - h * 1.9 * k, o.x + w * k, y - 2);
      ctx.quadraticCurveTo(o.x + w * 0.1, y + h * 1.7 * k, o.x - w * k, y);
      ctx.closePath();
    };
    // Ciglia di fiamma
    const lashes = reduced ? 5 : own ? 9 : 5;
    for (const [size, color] of own ? [[1, '#c2410c'], [0.55, '#fbbf24']] : [[1, '#c2410c']]) {
      ctx.fillStyle = color;
      for (let i = 0; i < lashes; i++) {
        const k = (i / (lashes - 1)) * 2 - 1;
        const lift = (1 - k * k) * h * 0.82;
        const sway = reduced ? 0 : Math.sin(s * 18 + i * 1.7) * 3;
        ctx.globalAlpha = alpha * 0.92;
        tongue(ctx, o.x + k * w * 0.86, y - lift + 2, 5.5 * size, (15 + noise(seed, i) * 14) * size * open, k * 13 + sway);
      }
    }
    ctx.globalAlpha = alpha;
    lid(1);
    ink(ctx, '#7c2d12', 3);
    lid(0.82);
    ink(ctx, '#f97316', 0);
    disc(ctx, o.x, y - 1, 12.5 * open);
    ink(ctx, '#fcd34d', 2);
    const slit = 3.6 * (0.6 + clamp(1 - s / 0.3) * 0.8);
    poly(ctx, [[o.x, y - 13 * open], [o.x + slit, y - 1], [o.x, y + 11 * open], [o.x - slit, y - 1]]);
    ink(ctx, s < WHITE_TIME ? hot(own, INK) : INK, 0);
    if (reduced || !own) return;
    ctx.fillStyle = '#fdba74';
    for (let i = 0; i < 8; i++) {
      const k = clamp((s - noise(seed, i + 50) * 0.3) / 0.45);
      if (!k || k >= 1) continue;
      const [x, base] = polar(o, noise(seed, i + 60) * TAU, o.radius * 0.7, FLAT);
      ctx.globalAlpha = a * 0.85 * Math.sin(k * Math.PI);
      streak(ctx, x, base - k * 56, x + Math.sin(k * 6 + i) * 4, base - k * 56 + 11, 3.4);
    }
  },
};
