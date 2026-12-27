// Colpi ad arco (`slash`: x, y, angle, radius, arc): lama a mezzaluna e colpo di scudo. Sola lettura
import { TAU, INK, clamp, easeOut, ink, rim, poly, crescent, cracks, seedOf, noise } from './brush.js';

export const slash = {
  air(ctx, o, t, { a, reduced }) {
    const full = o.arc > 5;
    const half = o.arc / 2;
    const swing = easeOut(t / 0.55);
    ctx.save();
    ctx.translate(o.x, o.y);
    // La lama entra da un lato e scorre fino all'altro; a 360° fa un giro intero
    ctx.rotate(o.angle + (full ? swing * 3.6 - 1.8 : (swing - 0.65) * half * 0.9));
    const width = full ? 1.9 : half * (0.35 + swing * 0.6);
    const thick = o.radius * 0.36 * (1 - t * 0.75);
    for (const [r, k, color, alpha] of [[1.02, 1.2, INK, 0.5], [0.98, 1, o.color, 0.95], [0.97, 0.45, '#ffffff', 0.95]]) {
      ctx.globalAlpha = a * alpha * clamp((1 - t) * 2.4);
      ctx.fillStyle = color;
      for (const turn of full ? [0, Math.PI] : [0]) {
        ctx.save();
        ctx.rotate(turn);
        crescent(ctx, o.radius * r, width, thick * k);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
    if (reduced) return;
    // Scintille sul filo
    const seed = seedOf(o);
    ctx.fillStyle = '#fffbeb';
    for (let i = 0; i < 7; i++) {
      const angle = o.angle + (noise(seed, i) - 0.5) * o.arc;
      const r = o.radius * (0.85 + t * 0.4 * noise(seed, i + 9));
      ctx.globalAlpha = a * clamp((1 - t) * 1.6);
      ctx.fillRect(o.x + Math.cos(angle) * r - 2, o.y + Math.sin(angle) * r - 2, 4, 4);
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
