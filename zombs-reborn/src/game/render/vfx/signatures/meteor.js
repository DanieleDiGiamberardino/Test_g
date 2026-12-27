// Meteora: ombra e cerchio runico → caduta in diagonale → flash e doppio anello → cratere che si raffredda.
// Oro e arancio, mai il rosso pieno: quello resta ai preavvisi nemici. Sola lettura, nessuna casualità
import { FALL_TIME } from '../windup.js';
import {
  TAU, INK, FLAT, clamp, easeOut, seedOf, disc, ink, ringRim, chunk, flash, cracks, debris, smoke, blend, polar, hash, noise, jagged,
} from '../brush.js';

// Da dove arriva la roccia, rispetto al punto d'impatto
const FROM = { x: -250, y: -560 };
const DIST = Math.hypot(FROM.x, FROM.y);
const BACK = { x: FROM.x / DIST, y: FROM.y / DIST };
const SIDE = { x: -BACK.y, y: BACK.x };
// Si spegne presto verso il bruno e la pietra: l'arancio non deve restare vicino al rosso di un pericolo
const LAVA = [[0, [255, 243, 176]], [0.06, [251, 146, 60]], [0.17, [180, 74, 28]], [0.34, [92, 48, 34]], [0.6, [72, 64, 60]], [1, [68, 64, 60]]];
export const lavaColor = (age) => blend(LAVA, age);

// Segni delle rune, in unità: linee spezzate
const RUNES = [
  [[-1, 1], [0, -1], [1, 1]], [[-1, -1], [1, 0], [-1, 1]], [[0, 1], [0, -1], [1, 0]],
  [[-1, 1], [-1, -1], [1, 1], [1, -1]], [[-1, 0], [0, -1], [1, 0], [0, 1], [-1, 0]],
  [[0, 1], [0, -1], [-1, 0], [1, 0]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, 1], [0, 0], [-1, -1], [1, -1], [1, 1]],
];

export function runeCircle(ctx, o, r, turn, size, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * TAU;
    // Passo coprimo: due segni vicini non sono mai uguali
    const glyph = RUNES[(seedOf(o) + i * 3) % RUNES.length];
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    ctx.beginPath();
    glyph.forEach(([u, v], n) => {
      const out = r - v * size;
      ctx[n ? 'lineTo' : 'moveTo'](o.x + cos * out - sin * u * size * 0.7, o.y + sin * out + cos * u * size * 0.7);
    });
    ctx.stroke();
  }
}

// Punto lungo la scia: `d` indietro sulla traiettoria, `s` di lato
const along = (x, y, d, s) => [x + BACK.x * d + SIDE.x * s, y + BACK.y * d + SIDE.y * s];

// Lingua di fuoco: profilo ondulato e frastagliato, che si assottiglia e serpeggia verso la coda
function flame(ctx, x, y, width, length, seed, beat) {
  const steps = 11;
  const edge = (sign) => Array.from({ length: steps }, (_, i) => {
    const k = i / steps;
    const wave = Math.sin(k * 11 - beat * 1.7 + sign) * 0.16 + (noise(seed, i + beat * 13 + (sign > 0 ? 0 : 500)) - 0.5) * 0.42;
    const sway = Math.sin(k * 5 - beat * 0.9) * width * 0.3 * k;
    return along(x, y, length * k, sign * width * ((1 - k) ** 0.72) * (1 + wave * Math.min(1, k * 4)) + sway);
  });
  const tip = along(x, y, length, Math.sin(5 - beat * 0.9) * width * 0.3);
  const points = [...edge(1), tip, ...edge(-1).reverse()];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length - 1; i++) ctx.quadraticCurveTo(...points[i], ...mid(points[i], points[i + 1]));
  ctx.lineTo(...points.at(-1));
  ctx.quadraticCurveTo(...along(x, y, -width * 1.5, 0), ...points[0]);
  ctx.fill();
}

function rock(ctx, x, y, r, seed, spin) {
  ctx.lineJoin = 'round';
  chunk(ctx, x, y, r, seed, spin);
  ink(ctx, '#4a2a20', 5);
  // Luce da sinistra, come tutti gli sprite
  chunk(ctx, x - r * 0.18, y - r * 0.2, r * 0.66, hash(seed, 3), spin);
  ink(ctx, '#7a4a33', 0);
  for (let i = 0; i < 4; i++) {
    const a = spin + (i / 4) * TAU + noise(seed, i + 30);
    ctx.lineWidth = 4;
    ctx.strokeStyle = i % 2 ? '#fde68a' : '#fb923c';
    jagged(ctx, x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, hash(seed, i, 5), r * 0.14, 4);
  }
}

// Coda della scia: quattro sbuffi scuri e scintille staccate
function trail(ctx, x, y, r, seed, beat, a) {
  for (let i = 0; i < 4; i++) {
    const [px, py] = along(x, y, r * (3 + i * 1.15), (noise(seed, i + 50) - 0.5) * r * 1.5 + Math.sin(beat * 0.6 + i * 2) * 5);
    const size = r * (0.42 + i * 0.13);
    ctx.globalAlpha = a * (0.62 - i * 0.11);
    ctx.fillStyle = i % 2 ? '#44403c' : '#292524';
    for (const [dx, dy, k] of [[0, 0, 1], [0.7, -0.3, 0.7], [-0.6, -0.4, 0.62]]) {
      disc(ctx, px + dx * size, py + dy * size, size * k);
      ctx.fill();
    }
  }
  for (let i = 0; i < 14; i++) {
    const far = noise(seed, i + 70);
    const [px, py] = along(x, y, r * (1.2 + far * 6.4), (noise(seed, i + 90) - 0.5) * r * (2 + far * 1.6));
    const s = 2.5 + noise(seed, i + 110) * 3.5;
    ctx.globalAlpha = a * (0.55 + noise(seed, i + beat) * 0.45);
    ctx.fillStyle = i % 3 ? '#fde047' : '#fb923c';
    disc(ctx, px, py, s);
    ctx.fill();
  }
}

export const meteor = {
  // A terra, per tutto il wind-up: l'ombra cresce e il cerchio si stringe sul punto
  wait(ctx, o, left, { a, now, reduced }) {
    const k = 1 - clamp(left / o.windup);
    ctx.fillStyle = INK;
    for (const [size, alpha] of [[1, 0.22], [0.72, 0.3]]) {
      ctx.globalAlpha = a * alpha * (0.35 + k * 0.65);
      disc(ctx, o.x, o.y, o.radius * size * (0.22 + k * 0.4), FLAT);
      ctx.fill();
    }
    ctx.fillStyle = '#f97316';
    ctx.globalAlpha = a * 0.16 * k * k;
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    // Bordo dell'area colpita, fermo
    ringRim(ctx, o.x, o.y, o.radius, 2.5, '#fbbf24', a * 0.95 * Math.min(1, k * 6));
    const r = o.radius * (0.92 - k * k * 0.62);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fdba74';
    ctx.globalAlpha = a * (0.45 + k * 0.5);
    ctx.lineWidth = 2;
    for (const edge of [r, r - 32]) {
      disc(ctx, o.x, o.y, edge);
      ctx.stroke();
    }
    for (const [width, color] of [[6, INK], [3, '#fef3c7']]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      runeCircle(ctx, o, r - 16, reduced ? 0 : now * 0.7, 9);
    }
  },

  // In aria, solo negli ultimi istanti: `left` = secondi al contatto
  fall(ctx, o, left, { a, reduced }) {
    if (left >= FALL_TIME) return;
    const seed = seedOf(o);
    // Discesa quasi costante: al 95% è già a ridosso del centro e il contatto non fa salti
    const away = (left / FALL_TIME) ** 1.12 * DIST;
    const r = o.radius * 0.2 + 12;
    // Il fondo della roccia tocca il punto, non il suo centro
    const [x, y] = along(o.x, o.y, away + r * 0.6, 0);
    const beat = reduced ? 0 : Math.floor(left * 40);
    if (!reduced) trail(ctx, x, y, r, seed, beat, a);
    for (const [color, width, length] of [['#c2410c', 1.24, 5], ['#fb923c', 1, 3.7], ['#fde68a', 0.7, 2.4]]) {
      ctx.globalAlpha = a * 0.94;
      ctx.fillStyle = color;
      flame(ctx, x, y, r * width, r * length * (0.92 + noise(seed, beat) * 0.16), hash(seed, width * 100), beat);
    }
    ctx.globalAlpha = a;
    // Nucleo rovente: avvolge il fronte della roccia, che gli sta davanti
    for (const [color, size, ahead] of [['#fde047', 0.96, 0.17], ['#fffbeb', 0.84, 0.2]]) {
      ctx.fillStyle = color;
      disc(ctx, x - BACK.x * r * ahead, y - BACK.y * r * ahead, r * size);
      ctx.fill();
    }
    rock(ctx, x, y, r * 0.84, seed, left * 9);
  },

  // Doppio anello: il primo arriva al bordo del danno, il secondo lo insegue
  ground(ctx, o, t, { a }) {
    const hot = clamp(1 - t * 2.2);
    ctx.fillStyle = '#fb923c';
    ctx.globalAlpha = a * 0.6 * hot * hot;
    disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.3));
    ctx.fill();
    for (const [from, len, width, color] of [[0, 0.3, 20, '#fef3c7'], [0.03, 0.62, 18, '#f97316']]) {
      if (t < from) continue;
      const grow = easeOut((t - from) / len);
      ringRim(ctx, o.x, o.y, o.radius * grow, width * (1.25 - grow) + 2, color, a * clamp((1 - t) * 1.7) * (1 - grow * 0.45));
    }
  },

  // Lampo, poi sassi e fumo sopra i nemici
  air(ctx, o, t, { a, reduced }) {
    flash(ctx, o, clamp(1 - t / 0.24), a * (reduced ? 0.45 : 0.9), ['#f97316', '#fde047', '#ffffff'], seedOf(o));
    if (reduced) return;
    smoke(ctx, o, t, { count: 9, alpha: a * 0.55, rise: 70, delay: 0.14 });
    debris(ctx, o, t, { alpha: a, count: 14, colors: ['#f97316', '#4a2a20', '#4a2a20'], size: 10, lift: 95 });
  },

  // Residuo: `age` 0..1 sulla vita dell'impatto. Finisce grigio, così non sembra un pericolo
  mark(ctx, o, age, { a, reduced }) {
    const seed = seedOf(o);
    const fade = a * clamp((1 - age) * 4);
    // Con gli effetti ridotti il cratere è fermo: già spento, senza bagliore
    const heat = reduced ? 0.8 : age;
    const r = o.radius * 0.4;
    cracks(ctx, o, { color: lavaColor(heat + 0.05), width: 4 * (1 - heat * 0.5), alpha: fade, seed });
    ctx.globalAlpha = fade * 0.95;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale(1, FLAT);
    for (const [size, color] of [[1.12, INK], [1.04, '#5b4a41'], [0.84, '#231a18'], [0.6, lavaColor(heat + 0.06)], [0.34, lavaColor(heat - 0.05)]]) {
      chunk(ctx, 0, 0, r * size, seed, 0, 14, 0.16);
      ink(ctx, color, 0);
    }
    ctx.restore();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 8; i++) {
      const [x, y] = polar(o, (i / 8) * TAU + noise(seed, i + 70), r * 1.08, FLAT);
      chunk(ctx, x, y, 6 + noise(seed, i + 44) * 8, hash(seed, i, 2), i, 6, 0.35);
      ink(ctx, '#6b5a50');
    }
  },
};
