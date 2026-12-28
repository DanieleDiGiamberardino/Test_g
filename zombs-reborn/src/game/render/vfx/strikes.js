// Colpi ad arco (`slash`: x, y, angle, radius, arc): lama a mezzaluna e colpo di scudo. Sola lettura
import { TAU, INK, clamp, easeOut, ink, rim, poly, cracks, seedOf, noise } from './brush.js';
import { blade } from './kit/blade.js';
import { reach } from './kit/ground.js';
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

// Schianto: uno scudo di luce spinto in avanti, con la terra che si crepa solo davanti
export const slam = {
  ground(ctx, o, t, { a }) {
    cracks(ctx, o, { count: 6, from: 0.25, to: easeOut(t / 0.25), color: '#cbd5e1', width: 3, alpha: a * clamp((1 - t) * 1.8), start: o.angle - o.arc / 2, spread: o.arc });
  },
  air(ctx, o, t, { a }) {
    const push = easeOut(t / 0.3);
    ctx.translate(o.x + Math.cos(o.angle) * o.radius * (0.25 + push * 0.5), o.y + Math.sin(o.angle) * o.radius * (0.25 + push * 0.5));
    ctx.rotate(o.angle);
    const s = 0.75 + push * 0.45;
    const fade = a * clamp((1 - t) * 2);
    for (let i = 0; i < 3; i++) {
      rim(ctx, () => { ctx.beginPath(); ctx.arc(-14, 0, 42 + i * 13 + push * 16, -0.75, 0.75); }, 5 - i, '#e2e8f0', fade * (0.8 - i * 0.22));
    }
    ctx.globalAlpha = fade * 0.95;
    ctx.lineJoin = 'round';
    poly(ctx, [[-10 * s, -31 * s], [13 * s, -27 * s], [24 * s, 0], [13 * s, 27 * s], [-10 * s, 31 * s], [-2 * s, 0]]);
    ink(ctx, '#94a3b8', 4);
    poly(ctx, [[-3 * s, -25 * s], [10 * s, -21 * s], [18 * s, 0], [4 * s, 0]]);
    ink(ctx, '#f1f5f9', 0);
  },
};

// Rintocco della parata riuscita e segno proprio di ogni skill, sul lato da cui è arrivato il colpo
const CLANG = {
  riposte: ['#fb7185', '#ffe4e6', 'blades'], steelguard: ['#94a3b8', '#f8fafc', 'tower'], tacticalparry: ['#60a5fa', '#dbeafe', 'clock'],
  crystalbarrier: ['#38bdf8', '#e0f2fe', 'shards'], shadowstep: ['#7c3aed', '#ddd6fe', 'shade'], reactivedodge: ['#22c55e', '#dcfce7', 'leaf'],
  avengingshield: ['#f59e0b', '#fef3c7', 'rays'], divineaegis: ['#fde68a', '#ffffff', 'wings'],
};

const MARKS = {
  // Due lame incrociate
  blades(ctx, k, c) {
    for (const turn of [-0.7, 0.7]) {
      ctx.save();
      ctx.rotate(turn);
      poly(ctx, [[-44 * k, -4], [44 * k, -4], [54 * k, 0], [44 * k, 4], [-44 * k, 4]]);
      ink(ctx, c[1], 3);
      ctx.restore();
    }
  },
  tower(ctx, k, c) {
    poly(ctx, [[-24, -34], [24, -34], [24, 12], [0, 36], [-24, 12]].map(([x, y]) => [x * k, y * k]));
    ink(ctx, c[0], 4);
    poly(ctx, [[-17, -27], [-3, -27], [-3, 22], [-17, 9]].map(([x, y]) => [x * k, y * k]));
    ink(ctx, c[1], 0);
  },
  // Le lancette tornano indietro: ricariche ridotte
  clock(ctx, k, c) {
    const alpha = ctx.globalAlpha ?? 1;
    rim(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 32 * k, 0, TAU); }, 5, c[1], alpha);
    rim(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-k * 6) * 24, Math.sin(-k * 6) * 24); ctx.moveTo(0, 0); ctx.lineTo(0, -15); }, 5, c[0], alpha);
  },
  shards(ctx, k, c) {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * TAU);
      poly(ctx, [[16 * k, 0], [30 * k, -7], [56 * k, 0], [30 * k, 7]]);
      ink(ctx, c[i % 2], 2.5);
      ctx.restore();
    }
  },
  // Copie d'ombra che si aprono ai lati
  shade(ctx, k, c) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 36 * k, -10, 11, 27, side * 0.25, 0, TAU);
      ink(ctx, c[0], 3);
      ctx.fillStyle = c[1];
      ctx.fillRect(side * 36 * k - 6, -22, 4, 4);
      ctx.fillRect(side * 36 * k + 2, -22, 4, 4);
    }
  },
  leaf(ctx, k, c) {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * TAU + k * 2.2);
      ctx.beginPath();
      ctx.moveTo(18 * k, 0);
      ctx.quadraticCurveTo(34 * k, -17, 52 * k, 0);
      ctx.quadraticCurveTo(34 * k, 7, 18 * k, 0);
      ink(ctx, c[i % 2], 2.5);
      ctx.restore();
    }
  },
  rays(ctx, k, c) {
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * TAU);
      poly(ctx, [[20, -4], [(i % 2 ? 48 : 72) * k + 6, 0], [20, 4]]);
      ink(ctx, c[i % 2], 2);
      ctx.restore();
    }
  },
  wings(ctx, k, c) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(side * (24 + i * 5) * k, -8 - i * 9 * k, 22, 7, side * (-0.5 - i * 0.16), 0, TAU);
        ink(ctx, c[i % 2], 2.5);
      }
    }
  },
};

const clang = (colors, mark) => ({
  air(ctx, o, t, { a, reduced }) {
    ctx.translate(o.x, o.y - 6);
    const k = easeOut(t / 0.3);
    ctx.globalAlpha = a * clamp(1 - t * 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 40 * (1 - t), 0, TAU);
    ctx.fill();
    rim(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, o.radius * (0.5 + k * 0.75), 0, TAU); }, 6 * (1 - t) + 1.5, colors[1], a * clamp((1 - t) * 1.6));
    ctx.globalAlpha = a * clamp((1 - t) * 2);
    ctx.lineJoin = 'round';
    MARKS[mark](ctx, 0.5 + k * 0.5, colors);
    if (reduced) return;
    ctx.fillStyle = colors[1];
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * TAU + noise(i, 2);
      const r = 26 + k * (34 + noise(i, 7) * 26);
      ctx.globalAlpha = a * clamp((1 - t) * 1.5);
      ctx.fillRect(Math.cos(angle) * r - 2, Math.sin(angle) * r - 2, 4, 4);
    }
  },
});

export const PARRIES = Object.fromEntries(Object.entries(CLANG).map(([id, [main, light, mark]]) => [id, clang([main, light], mark)]));
