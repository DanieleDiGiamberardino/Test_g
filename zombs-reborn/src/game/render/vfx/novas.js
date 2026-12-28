// Scoppi attorno a un punto (anelli): gelo, sangue e fuoco. Tempi in secondi dal colpo, così la durata del
// segno a terra non cambia lo scoppio. Sola lettura
import { TAU, INK, clamp, easeOut, seedOf, ink, poly, debris, smoke, polar, noise } from './brush.js';
import { force, novaHoly, volt } from './bursts.js';
import { brand, novaHeal, novaShout } from './rites.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow, hot, shade } from './kit/light.js';
import { streak, tongue } from './kit/trail.js';

const WHITE_TIME = 0.14;

// Cristallo piantato in (x, y): una faccia in ombra e una in luce, piegato di `lean`
function crystal(ctx, x, y, w, h, lean, light) {
  const tip = [x + lean, y - h];
  poly(ctx, [[x - w, y], [x - w * 0.7 + lean * 0.6, y - h * 0.62], tip, [x + w * 0.7 + lean * 0.6, y - h * 0.55], [x + w, y], [x, y + w * 0.5]]);
  ink(ctx, '#2f86b8', 2);
  poly(ctx, [[x - w * 0.75, y - 1], [x - w * 0.5 + lean * 0.6, y - h * 0.6], tip, [x + lean * 0.4, y - h * 0.3], [x, y + w * 0.2]]);
  ctx.fillStyle = light;
  ctx.fill();
}

// Gelo: la terra si fa ghiaccio e una corona di cristalli spunta verso fuori, uno dietro l'altro
const novaFrost = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.6);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.22);
    const wave = clamp(1 - s / 0.34);
    const fade = clamp((1 - t) * 1.8);
    shade(ctx, o.x, o.y, o.radius * 1.02 * grow, '#0a1d33', a * 0.5 * fade);
    blot(ctx, o, o.radius * 0.93 * grow, '#7dd3fc', a * (own ? 0.2 : 0.12) * fade, seed, { wild: 0.14, squash: 1 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.4, '#5cc4f5', a * 0.45 * clamp(1 - s / 0.42), { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own && !reduced ? 9 : 5, from: 0.12, to: 0.92 });
    for (const [w, color, k] of [[5, INK, 0.4], [2, '#bae6fd', 0.9]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * grow, '#bae6fd', a * 0.85 * clamp(1.6 - t * 1.8), seed, { width: 2.2 });
    front(ctx, o, o.radius * grow, o.radius * 0.2 * wave + 4, '#38bdf8', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.09 * wave + 2, '#e0f2fe', a * wave * 0.95, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.6);
    const seed = seedOf(o);
    if (!reduced) glow(ctx, o.x, o.y - 6, o.radius * 0.8, '#5cc4f5', a * 0.5 * clamp(1 - s / 0.24), { own, core: clamp(1 - s / WHITE_TIME) });
    ctx.lineJoin = 'round';
    const count = reduced ? 8 : own ? 17 : 9;
    // Prima quelli dietro, così i vicini stanno sopra
    const spots = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * TAU + noise(seed, i) * 0.3;
      const far = 0.52 + noise(seed, i + 20) * 0.38;
      return { i, angle, far, at: polar(o, angle, o.radius * far) };
    }).sort((p, q) => p.at[1] - q.at[1]);
    for (const { i, angle, far, at: [x, y] } of spots) {
      const age = s - far * 0.13;
      if (age <= 0) continue;
      const size = 0.7 + noise(seed, i + 40) * 0.6;
      const h = 44 * size * easeOut(age / 0.09) * clamp((1 - t) * 3.2);
      ctx.globalAlpha = a * clamp((1 - t) * 3);
      crystal(ctx, x, y, 7 * size, h, Math.cos(angle) * h * 0.42, age < 0.07 && s < WHITE_TIME ? hot(own, '#bae6fd') : '#bae6fd');
    }
    if (reduced || !own) return;
    // Brina che resta sospesa
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < 12; i++) {
      const [x, y] = polar(o, noise(seed, i + 60) * TAU, o.radius * grownDust(s) * (0.3 + noise(seed, i + 70) * 0.6));
      ctx.globalAlpha = a * 0.8 * Math.sin(clamp(s / 0.55) * Math.PI);
      const r = 2 + noise(seed, i + 80) * 2.4;
      poly(ctx, [[x - r, y - 12 - s * 30], [x, y - 12 - s * 30 - r * 1.7], [x + r, y - 12 - s * 30], [x, y - 12 - s * 30 + r * 1.7]]);
      ctx.fill();
    }
  },
};
const grownDust = (s) => 0.5 + easeOut(s / 0.4) * 0.5;

// Sangue: lo squarcio si apre, poi i rivoli tornano all'eroe avvitandosi, perché il colpo cura
const novaBlood = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.65);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.18);
    const wave = clamp(1 - s / 0.3);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius * grow, '#24040d', a * 0.62 * fade);
    blot(ctx, o, o.radius * 0.6 * grow, '#4c0519', a * 0.2 * fade, seed, { wild: 0.45 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.35, '#be123c', a * 0.45 * clamp(1 - s / 0.4), { own });
    // Schizzi a raggiera, fermi a terra
    ctx.fillStyle = '#9f1239';
    for (let i = 0; i < (reduced ? 5 : own ? 11 : 6); i++) {
      const angle = (i / 11) * TAU + noise(seed, i) * 0.7;
      const far = o.radius * (0.62 + noise(seed, i + 10) * 0.32) * grow;
      ctx.globalAlpha = a * 0.7 * fade;
      streak(ctx, ...polar(o, angle, far), ...polar(o, angle, far * 0.42), 7 + noise(seed, i + 30) * 7);
    }
    reach(ctx, o, o.radius * grow, '#fb7185', a * 0.8 * clamp(1.6 - t * 1.8), seed, { width: 2.2 });
    front(ctx, o, o.radius * grow, o.radius * 0.26 * wave + 4, '#be123c', a * wave * 0.9, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, o.radius * 0.1 * wave + 2, '#fda4af', a * wave * 0.9, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.65);
    const seed = seedOf(o);
    if (!reduced) glow(ctx, o.x, o.y - 6, o.radius * 0.7, '#e11d48', a * 0.8 * clamp(1 - s / 0.22), { own, core: 0.8 * clamp(1 - s / WHITE_TIME) });
    const count = reduced ? 5 : own ? 11 : 6;
    for (let i = 0; i < count; i++) {
      const back = clamp((s - 0.06 - noise(seed, i + 50) * 0.1) / 0.42);
      const out = o.radius * (0.7 + noise(seed, i + 5) * 0.25);
      const at = (k) => polar({ x: o.x, y: o.y - 8 * k }, (i / count) * TAU + noise(seed, i) * 0.4 + k * k * 1.9, out * easeOut(s / 0.09) * (1 - k ** 1.6));
      const alpha = a * clamp((1 - back) * 5);
      if (!alpha) continue;
      const w = 6 + noise(seed, i + 30) * 4;
      // Rivolo: tre tratti che si assottigliano lungo la curva già percorsa
      for (const [size, color] of own && !reduced ? [[1.5, '#4c0519'], [1, '#e11d48']] : [[1, '#e11d48']]) {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha * (size > 1 ? 0.55 : 0.95);
        const path = [0, 0.09, 0.18, 0.28].map((d) => at(Math.max(0, back - d)));
        const [hx, hy] = path[0];
        const [tx, ty] = path[3];
        const [mx, my] = path[1];
        const turn = Math.atan2(hy - ty, hx - tx) + Math.PI / 2;
        const [nx, ny] = [Math.cos(turn) * w * size * 0.5, Math.sin(turn) * w * size * 0.5];
        ctx.beginPath();
        ctx.moveTo(hx + nx, hy + ny);
        ctx.quadraticCurveTo(mx + nx, my + ny, tx, ty);
        ctx.quadraticCurveTo(mx - nx, my - ny, hx - nx, hy - ny);
        ctx.quadraticCurveTo(hx + ny * 1.6, hy - nx * 1.6, hx + nx, hy + ny);
        ctx.fill();
      }
    }
    // Il sangue arriva: l'eroe si riaccende
    const drink = clamp((s - 0.22) / 0.12) * clamp(1 - (s - 0.34) / 0.28);
    if (!reduced && drink) glow(ctx, o.x, o.y - 8, 58, '#fb7185', a * drink * 0.7, { own });
  },
};

// Fuoco: una palla che si gonfia e si strappa in lingue sparse; a terra resta la bruciatura.
// I tempi sono in secondi: il segno dura più dello scoppio
export const novaFire = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.9);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.24);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius * 1.05 * grow, '#160b07', a * 0.72 * fade);
    blot(ctx, o, o.radius * 0.6 * grow, '#0d0705', a * 0.16 * fade, seed, { wild: 0.5 });
    blot(ctx, o, o.radius * 0.36 * grow, '#0d0705', a * 0.2 * fade, seed + 1, { wild: 0.5 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.45, '#ff8a2e', a * 0.55 * clamp(1 - s / 0.5), { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own ? 8 : 5, from: 0.1, to: 0.86 });
    for (const [w, color, k] of [[6, INK, 0.5], [2.6, '#ff9d3a', clamp(1.15 - t * 1.25)]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * grow, '#fdba74', a * 0.75 * clamp(1.5 - t * 2), seed, { width: 2 });
    const wave = clamp(1 - s / 0.34);
    front(ctx, o, o.radius * grow, 30 * wave + 4, '#f97316', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, 13 * wave + 2, '#fde68a', a * wave, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.9);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.26);
    // Corpo dello scoppio: tre masse irregolari una dentro l'altra, svuotate in un quarto di secondo
    const ball = clamp(1 - s / 0.26);
    const mass = own ? [[0.66, '#ea580c', 0.85], [0.47, '#fb923c', 0.95], [0.28, '#fef3c7', 1]] : [[0.6, '#ea580c', 0.6]];
    for (const [size, color, k] of mass) blot(ctx, { x: o.x, y: o.y - s * 60 }, o.radius * size * (0.45 + grow * 0.55) * ball ** 0.4, color, a * k * ball, seed + Math.round(size * 90), { wild: 0.7 });
    const life = clamp(s / 0.55);
    if (life < 1) {
      const count = reduced ? 6 : own ? 15 : 8;
      for (const [size, color] of own ? [[1, '#ea580c'], [0.58, '#fcd34d']] : [[1, '#ea580c']]) {
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * TAU + noise(seed, i) * 0.7;
          const [x, y] = polar(o, angle, o.radius * grow * (0.3 + noise(seed, i + 20) * 0.6));
          const h = (30 + noise(seed, i + 40) * 46) * size * Math.sin(clamp(life * 1.05 + 0.1) * Math.PI);
          ctx.globalAlpha = a * clamp((1 - life) * 2.2) * 0.95;
          tongue(ctx, x, y, (8 + noise(seed, i + 60) * 7) * size, Math.max(0, h), Math.cos(angle) * 12 + (reduced ? 0 : Math.sin(s * 26 + i) * 5));
        }
      }
    }
    if (reduced) return;
    glow(ctx, o.x, o.y - 8, o.radius * 1.15, '#ff8a2e', a * 0.9 * clamp(1 - s / 0.3), { own, core: clamp(1 - s / 0.15) });
    if (!own) return;
    smoke(ctx, o, t, { count: 6, alpha: a * 0.26, delay: 0.16, rise: 54, reach: 0.5 });
    debris(ctx, o, clamp(s / 0.6), { count: 9, colors: ['#292524', '#f97316', '#fbbf24'], size: 6, alpha: a });
  },
};

export const NOVAS = { novaFrost, novaBlood, novaFire, novaHoly, novaHeal, novaShout, force, volt, brand };
