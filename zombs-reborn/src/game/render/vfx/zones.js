// Zone persistenti con un disegno proprio: Bufera, Fonte di Luce, Barriera d'Aura, trappola esplosiva. Sola lettura.
// Il seme non usa mai la posizione: una zona può seguire l'eroe
import { TAU, INK, FLAT, clamp, easeOut, disc, ink, rim, ringRim, poly, flash, debris, smoke, polar, noise, seedOf } from './brush.js';

const opening = (o) => easeOut(((o.duration || 6) - (o.time ?? 3)) / 0.3);
const frac = (v) => v - Math.floor(v);

// Bufera: vento di traverso, fiocchi e cumuli di neve; niente spirale, quella è del Turbine
const blizzard = {
  field: true,
  ground(ctx, o, t, { a }) {
    const open = opening(o);
    ctx.fillStyle = '#e0f2fe';
    ctx.globalAlpha = a * 0.34 * open;
    disc(ctx, o.x, o.y, o.radius * open);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * open, 3, '#bae6fd', a * 0.9);
    for (let i = 0; i < 9; i++) {
      const [x, y] = polar(o, noise(i, 2) * TAU, o.radius * Math.sqrt(noise(i, 3)) * 0.8 * open);
      ctx.globalAlpha = a * 0.75;
      disc(ctx, x, y, 14 + noise(i, 4) * 11, 0.45);
      ink(ctx, '#f8fafc', 0);
    }
  },
  air(ctx, o, t, { a, now, reduced }) {
    const open = opening(o);
    ctx.save();
    disc(ctx, o.x, o.y, o.radius * open);
    ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < (reduced ? 7 : 15); i++) {
      const k = frac(now * (0.7 + noise(i, 5) * 0.5) + noise(i, 6));
      const x = o.x + (1 - k * 2) * (o.radius + 60);
      const y = o.y + (noise(i, 7) * 2 - 1) * o.radius + k * 46 + Math.sin(k * 9 + i) * 7;
      const len = 34 + noise(i, 8) * 46;
      ctx.globalAlpha = a * 0.7 * Math.sin(k * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = i % 2 ? '#ffffff' : '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(x + len, y - len * 0.3);
      ctx.quadraticCurveTo(x + len * 0.4, y - len * 0.02, x, y);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    for (let i = 0; i < (reduced ? 8 : 20); i++) {
      const k = frac(now * 0.55 + noise(i, 11));
      const x = o.x + (noise(i, 12) * 2 - 0.4 - k * 1.2) * o.radius;
      const y = o.y - o.radius + frac(noise(i, 13) + k) * o.radius * 2;
      const s = 3.5 + noise(i, 14) * 3.5;
      ctx.globalAlpha = a * Math.sin(k * Math.PI);
      ctx.beginPath();
      for (let j = 0; j < 3; j++) {
        const angle = (j / 3) * Math.PI + now + i;
        ctx.moveTo(x - Math.cos(angle) * s, y - Math.sin(angle) * s);
        ctx.lineTo(x + Math.cos(angle) * s, y + Math.sin(angle) * s);
      }
      ctx.stroke();
    }
    ctx.restore();
  },
};

// Fonte di Luce: una vasca di pietra che zampilla
const well = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    const open = opening(o);
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * 0.16 * open;
    disc(ctx, o.x, o.y, o.radius * open);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * open, 2.5, '#fde68a', a * 0.85);
    const wave = reduced ? 0.6 : frac(now * 0.6);
    ringRim(ctx, o.x, o.y, o.radius * (0.25 + wave * 0.7) * open, 2.5, '#86efac', a * (1 - wave) * 0.8);
  },
  air(ctx, o, t, { a, now, reduced }) {
    const open = opening(o);
    ctx.globalAlpha = a * open;
    for (const [r, y, color] of [[36, 6, '#a8a29e'], [28, 0, '#e7e5e4'], [22, -1, '#fde68a'], [12, -2, '#ffffff']]) {
      disc(ctx, o.x, o.y + y, r * open, 0.5);
      ink(ctx, color, r > 25 ? 3 : 0);
    }
    for (let i = 0; i < (reduced ? 4 : 11); i++) {
      const k = frac(now * 0.85 + i / 11);
      const x = o.x + (noise(i, 21) - 0.5) * 2 * (6 + k * 42);
      const y = o.y - 4 - Math.sin(k * Math.PI) * (52 + noise(i, 22) * 36);
      ctx.globalAlpha = a * open * clamp((1 - k) * 2.5);
      disc(ctx, x, y, 3.5 + noise(i, 23) * 2.5);
      ink(ctx, i % 3 ? '#fef3c7' : '#86efac', 1.5);
    }
  },
};

// Barriera d'Aura: cupola di pannelli attorno alla squadra
const ward = {
  field: true,
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = '#7dd3fc';
    ctx.globalAlpha = a * 0.13;
    disc(ctx, o.x, o.y, o.radius * opening(o));
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * opening(o), 3, '#bae6fd', a * 0.9);
  },
  air(ctx, o, t, { a, now, reduced }) {
    const r = o.radius * opening(o);
    const spin = reduced ? 0 : now * 0.35;
    ctx.lineJoin = 'round';
    for (let i = 0; i < 10; i++) {
      const from = spin + (i / 10) * TAU;
      const to = from + (TAU / 10) * 0.86;
      const shine = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now * 2.4 + i * 1.9);
      const wall = (angle, h) => { const [x, y] = polar(o, angle, r); return [x, y - h]; };
      poly(ctx, [wall(from, 0), wall(to, 0), wall(to, 26), wall((from + to) / 2, 34), wall(from, 26)]);
      ctx.globalAlpha = a * (0.16 + shine * 0.2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fill();
      ctx.globalAlpha = a * (0.4 + shine * 0.45);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#f0f9ff';
      ctx.stroke();
    }
  },
};

// Trappola: ganasce di ferro con miccia; allo scatto (anello) esplode
const mine = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    if (t !== null) {
      ctx.fillStyle = '#f97316';
      ctx.globalAlpha = a * 0.5 * clamp(1 - t * 2);
      disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.3));
      ctx.fill();
      ringRim(ctx, o.x, o.y, o.radius * easeOut(t / 0.4), 12 * (1 - t) + 2, '#fde047', a * clamp((1 - t) * 1.6));
      return;
    }
    ctx.setLineDash([9, 9]);
    rim(ctx, () => disc(ctx, o.x, o.y, o.radius), 2, o.color, a * 0.6, 3);
    ctx.setLineDash([]);
    ctx.globalAlpha = a;
    disc(ctx, o.x, o.y, 23, FLAT);
    ink(ctx, '#57534e', 3.5);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU;
      poly(ctx, [polar(o, angle - 0.17, 22, FLAT), polar(o, angle, 33, FLAT), polar(o, angle + 0.17, 22, FLAT)]);
      ink(ctx, '#d6d3d1', 2);
    }
    disc(ctx, o.x, o.y - 3, 9);
    ink(ctx, reduced || Math.sin(now * 6) > 0 ? '#f97316' : '#7c2d12', 3);
  },
  air(ctx, o, t, { a, reduced }) {
    if (t === null) return;
    flash(ctx, o, clamp(1 - t / 0.25), a * (reduced ? 0.4 : 0.85), ['#ea580c', '#fde047', '#ffffff'], seedOf(o), 10);
    if (reduced) return;
    smoke(ctx, o, t, { count: 8, alpha: a * 0.5, delay: 0.12 });
    debris(ctx, o, t, { count: 12, colors: ['#78716c', '#d6d3d1', INK], size: 7, sides: 4, alpha: a });
  },
};

export const ZONES_ART = { blizzard, well, ward, mine };
