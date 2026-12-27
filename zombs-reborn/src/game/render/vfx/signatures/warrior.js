// Firme del Guerriero: Carneficina, Bastione Infrangibile, Ordine di Carica. Sola lettura
import { SKILL_BY_ID } from '../../../../data/config.js';
import { KNIGHT_LANE } from '../shots.js';
import {
  TAU, INK, FLAT, clamp, easeOut, seedOf, disc, ink, rim, ringRim, poly, chunk, flash, cracks, debris, smoke, polar, crescent, hash, noise,
} from '../brush.js';

const BLOOD = '#9f1239';
const STEEL = '#cbd5e1';

// Lama allungata: due punte e pancia al centro
function blade(ctx, length, width) {
  ctx.beginPath();
  ctx.moveTo(-length / 2, 0);
  ctx.quadraticCurveTo(0, -width, length / 2, 0);
  ctx.quadraticCurveTo(0, width * 0.35, -length / 2, 0);
  ctx.closePath();
}

// I due tagli della X: inclinazione e ritardo (quota della durata)
const CUTS = [{ tilt: 0.85, from: 0 }, { tilt: -0.85, from: 0.07 }];

// Fendente (`slash`): x, y, angle, radius. Il danno è immediato, quindi l'alone rosso dura un battito
export const carnage = {
  ground(ctx, o, t, { a }) {
    ctx.translate(...polar(o, o.angle, o.radius * 0.62));
    ctx.rotate(o.angle);
    const fade = a * clamp((1 - t) * 1.8);
    for (const { tilt, from } of CUTS) {
      const grow = easeOut((t - from) / 0.1);
      if (!grow) continue;
      ctx.save();
      ctx.rotate(tilt);
      for (const [w, color, k] of [[15, INK, 0.75], [8, '#4c0519', 1], [3.5, t < 0.35 ? '#fb7185' : BLOOD, 1]]) {
        ctx.globalAlpha = fade * k;
        ctx.fillStyle = color;
        blade(ctx, o.radius * 1.5 * grow, w);
        ctx.fill();
      }
      ctx.restore();
    }
  },
  air(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angle);
    // Falciata larga di richiamo dietro alla X: dice dove arriva il colpo
    ctx.globalAlpha = a * 0.55 * clamp(1 - t / 0.16);
    crescent(ctx, o.radius * (0.86 + t), o.arc / 2, 34);
    ctx.fillStyle = BLOOD;
    ctx.fill();
    ctx.translate(o.radius * 0.62, 0);
    for (const { tilt, from } of CUTS) {
      const k = (t - from) / 0.16;
      if (k <= 0 || k >= 1) continue;
      ctx.save();
      ctx.rotate(tilt);
      const length = o.radius * 1.9 * easeOut(k * 1.6);
      for (const [w, color] of [[42, INK], [34, '#e11d48'], [17, '#ffe4e6']]) {
        ctx.globalAlpha = a * clamp((1 - k) * 2);
        ctx.fillStyle = color;
        blade(ctx, length, w * (1.1 - k * 0.7));
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    const [x, y] = polar(o, o.angle, o.radius * 0.62);
    flash(ctx, { x, y, radius: o.radius * 0.62 }, clamp(1 - Math.abs(t - 0.1) / 0.1) * (t < 0.2 ? 1 : 0), a * (reduced ? 0.4 : 0.85), ['#e11d48', '#ffffff'], seed, 8);
    if (reduced) return;
    // Schizzi in avanti, dentro l'arco
    const s = clamp(t / 0.45);
    if (s >= 1) return;
    for (let i = 0; i < 16; i++) {
      const angle = o.angle + (noise(seed, i) - 0.5) * o.arc * 0.8;
      const [px, py] = polar(o, angle, o.radius * (0.4 + easeOut(s) * (0.4 + noise(seed, i + 20) * 0.8)));
      const size = (4 + noise(seed, i + 40) * 6) * (1 - s * 0.6);
      ctx.save();
      ctx.translate(px, py - Math.sin(s * Math.PI) * 26);
      ctx.rotate(angle);
      ctx.globalAlpha = a * clamp((1 - s) * 2.5);
      poly(ctx, [[size * 1.4, 0], [0, -size * 0.6], [-size * 2.4, 0], [0, size * 0.6]]);
      ink(ctx, i % 3 ? BLOOD : '#fb7185', 1.5);
      ctx.restore();
    }
  },
};

const BLOCKS = 12;

// Un merlo del Bastione, in piedi: faccia, luce a sinistra e crepe di luce con la carica
function merlon(ctx, x, y, w, h, glow, seed) {
  if (h < 2) return;
  poly(ctx, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]]);
  ink(ctx, '#64748b', 3);
  ctx.fillStyle = STEEL;
  ctx.fillRect(x - w / 2 + 2, y - h + 2, w - 4, 5);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x - w / 2 + 2, y - h + 7, 5, h - 9);
  if (glow <= 0) return;
  ctx.lineWidth = 1.5 + glow * 2.5;
  ctx.strokeStyle = glow > 0.75 ? '#fffbeb' : '#fbbf24';
  const lean = (noise(seed, 1) - 0.5) * w * 0.6;
  poly(ctx, [[x + lean, y - h + 4], [x - lean * 0.6, y - h * 0.6], [x + lean * 0.5, y - h * 0.35], [x - lean, y - 3]], false);
  const { globalAlpha } = ctx;
  ctx.globalAlpha = (globalAlpha ?? 1) * Math.min(1, glow * 1.5);
  ctx.stroke();
  ctx.globalAlpha = globalAlpha;
}

// Mura attorno all'eroe: metà dietro (a terra) e metà davanti (in aria)
function walls(ctx, o, left, front, { a, now, reduced }) {
  const passed = o.windup - left;
  const k = clamp(passed / o.windup);
  const rise = easeOut(passed / 0.3);
  const tremble = reduced || left > 0.45 ? 0 : Math.sin(now * 90) * 2.2;
  for (let i = 0; i < BLOCKS; i++) {
    const angle = (i / BLOCKS) * TAU + 0.13;
    if (Math.sin(angle) > 0 !== front) continue;
    const [x, y] = polar(o, angle, 66 - k * 6, FLAT);
    ctx.globalAlpha = a;
    merlon(ctx, x + tremble, y + 14, 25, 40 * rise, k * 1.15 - 0.15, hash(i, 5));
  }
}

export const bastion = {
  wait(ctx, o, left, view) {
    const { a, now, reduced } = view;
    const k = 1 - clamp(left / o.windup);
    ctx.fillStyle = '#fbbf24';
    ctx.globalAlpha = a * (0.06 + k * 0.14);
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    ctx.setLineDash([16, 10]);
    ringRim(ctx, o.x, o.y, o.radius, 2.5, '#fbbf24', a * (0.5 + k * 0.45));
    ctx.setLineDash([]);
    // Luce che si comprime verso le mura, sempre più in fretta
    const beat = reduced ? 0.5 : (now * (0.8 + k * 1.6)) % 1;
    ringRim(ctx, o.x, o.y, 70 + (o.radius - 70) * (1 - beat), 2 + k * 3, '#fde68a', a * beat * (0.3 + k * 0.6));
    walls(ctx, o, left, false, view);
  },
  fall(ctx, o, left, view) {
    walls(ctx, o, left, true, view);
  },
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = '#fbbf24';
    ctx.globalAlpha = a * 0.5 * clamp(1 - t * 2.4);
    disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.25));
    ctx.fill();
    for (const [from, len, width, color] of [[0, 0.3, 22, '#fffbeb'], [0.06, 0.6, 14, '#f59e0b']]) {
      if (t < from) continue;
      const grow = easeOut((t - from) / len);
      ringRim(ctx, o.x, o.y, o.radius * (0.35 + grow * 0.65), width * (1.2 - grow) + 2, color, a * clamp((1 - t) * 1.8));
    }
  },
  air(ctx, o, t, { a, reduced }) {
    flash(ctx, o, clamp(1 - t / 0.2), a * (reduced ? 0.4 : 0.8), ['#f59e0b', '#fde68a', '#ffffff'], seedOf(o), 12);
    if (reduced) return;
    // I merli volano verso fuori
    for (let i = 0; i < BLOCKS; i++) {
      const [x, y] = polar(o, (i / BLOCKS) * TAU + 0.13, 60 + easeOut(t, 2) * o.radius * 0.85, FLAT);
      ctx.save();
      ctx.globalAlpha = a * clamp((1 - t) * 3);
      ctx.translate(x, y - Math.sin(clamp(t * 1.2) * Math.PI) * 78);
      ctx.rotate(t * (i % 2 ? 8 : -7));
      merlon(ctx, 0, 15, 24, 30, 0, i);
      ctx.restore();
    }
    smoke(ctx, o, t, { count: 10, colors: ['#78716c', '#a8a29e'], alpha: a * 0.5, delay: 0.12, reach: 0.6 });
    debris(ctx, o, t, { count: 12, colors: ['#94a3b8', '#64748b'], size: 8, alpha: a });
  },
  mark(ctx, o, age, { a }) {
    const seed = seedOf(o);
    const fade = a * clamp((1 - age) * 4);
    cracks(ctx, o, { count: 10, from: 0.2, to: 0.9, color: '#57534e', width: 3, alpha: fade, seed });
    for (let i = 0; i < 16; i++) {
      const [x, y] = polar(o, (i / 16) * TAU + noise(seed, i), o.radius * (0.45 + noise(seed, i + 30) * 0.45), 0.85);
      ctx.globalAlpha = fade;
      chunk(ctx, x, y, 7 + noise(seed, i + 60) * 9, hash(seed, i), i, 5, 0.3);
      ink(ctx, i % 2 ? '#64748b' : '#94a3b8');
    }
  },
};

// Ordine di Carica: `slash` in linea, `radius` = corsa dei cavalieri. Corno e vessillo, poi polvere e impronte
export const cavalry = {
  ground(ctx, o, t, { a, reduced }) {
    const { speed, count } = SKILL_BY_ID.chargeorder;
    const reach = Math.min(o.radius, t * o.maxLife * speed);
    const seed = seedOf(o);
    const fade = clamp((1 - t) * 2.2);
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angle);
    for (let l = 0; l < count; l++) {
      const side = (l - (count - 1) / 2) * KNIGHT_LANE;
      for (let d = 24, i = 0; d < reach; d += 26, i++) {
        const y = side + (i % 2 ? 7 : -7);
        ctx.globalAlpha = a * fade * 0.75;
        // Impronta a ferro di cavallo
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.beginPath();
        ctx.arc(d, y, 4.5, 0.7, TAU - 0.7);
        ctx.stroke();
        if (reduced || i % 2) continue;
        const old = clamp((reach - d) / 260);
        ctx.globalAlpha = a * fade * 0.42 * (1 - old * 0.7);
        ctx.fillStyle = '#d6cfc4';
        disc(ctx, d + (noise(seed, i + l * 20) - 0.5) * 16, side - 6 - old * 16, 9 + old * 15);
        ctx.fill();
      }
    }
  },
  air(ctx, o, t, { a, now, reduced }) {
    const s = t * o.maxLife;
    // Onde del corno, in avanti
    ctx.save();
    ctx.translate(o.x, o.y - 14);
    ctx.rotate(o.angle);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const k = (s - i * 0.09) / 0.45;
      if (k <= 0 || k >= 1) continue;
      rim(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 26 + k * 78, -0.55, 0.55); }, 5 - k * 3, '#bfdbfe', a * (1 - k));
    }
    ctx.restore();
    // Vessillo che cala, sta e svanisce
    const drop = easeOut(s / 0.18);
    const top = o.y - 104 - (1 - drop) * 70;
    ctx.globalAlpha = a * drop * clamp((1 - t) * 3);
    ctx.fillStyle = INK;
    ctx.fillRect(o.x - 33, top, 8, 104);
    ctx.fillStyle = STEEL;
    ctx.fillRect(o.x - 31, top + 2, 4, 100);
    const wave = (k) => (reduced ? 0 : Math.sin(now * 7 - k * 3) * 6 * k);
    const edge = [0, 0.33, 0.66, 1];
    poly(ctx, [...edge.map((k) => [o.x - 26 + 52 * k, top + 5 + wave(k)]), [o.x + 12, top + 22 + wave(0.7)], ...[...edge].reverse().map((k) => [o.x - 26 + 52 * k, top + 40 + wave(k)])]);
    ink(ctx, '#2563eb');
    disc(ctx, o.x - 6, top + 22 + wave(0.4), 7);
    ink(ctx, '#dbeafe', 2);
  },
};
