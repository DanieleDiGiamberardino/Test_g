// Lanci di potenziamento: un segno a terra e uno attorno al corpo, diverso per famiglia. Mai bianchi: non
// colpiscono nessuno. Tempi in secondi dal lancio. Sola lettura
import { INK, TAU, FLAT, clamp, easeOut, ink, poly, polar, noise } from './brush.js';
import { blade } from './kit/blade.js';
import { fissures, front, reach } from './kit/ground.js';
import { glow, shade } from './kit/light.js';
import { streak, tongue } from './kit/trail.js';
import { lightCross } from './rites.js';

// Tutto ciò che sta attorno ai piedi: schiacciato a terra, mai cerchi interi
const flat = (ctx, o, y, draw) => {
  ctx.save();
  ctx.translate(o.x, y);
  ctx.scale(1, 0.45);
  draw();
  ctx.restore();
};
const secondsOf = (o, t) => t * (o.maxLife || 0.8);

// Sigillo comune: bagliore, onda strappata e tratti ai piedi. `marks` incide il segno della famiglia
function seal(ctx, o, t, { a, reduced, own = true }, [dark, main, light], marks) {
  const s = secondsOf(o, t);
  const grow = easeOut(s / 0.26);
  const wave = clamp(1 - s / 0.34);
  if (!reduced) glow(ctx, o.x, o.y + 8, o.radius * 0.95, main, a * 0.42 * clamp(1 - s / 0.55), { own, squash: FLAT });
  flat(ctx, o, o.y + 8, () => {
    const at = { x: 0, y: 0 };
    const r = o.radius * 0.8 * grow;
    front(ctx, at, r, 20 * wave + 3, dark, a * wave * 0.8, 21);
    if (own) front(ctx, at, r * 0.98, 9 * wave + 2, light, a * wave * 0.8, 23);
    reach(ctx, at, r, light, a * 0.7 * clamp((1 - t) * 1.6), 22, { width: 2.8, pieces: 7 });
    if (!marks) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    marks(ctx, at, r);
    for (const [w, color, k] of [[6, INK, 0.35], [2.6, main, 0.85]]) {
      ctx.globalAlpha = a * k * clamp((1 - t) * 1.7);
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  });
}

// Rune ad angolo lungo il giro
const chevrons = (count, inner = 0.6) => (ctx, o, r) => {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + 0.3;
    ctx.moveTo(...polar(o, angle - 0.16, r * inner));
    ctx.lineTo(...polar(o, angle, r * (inner + 0.22)));
    ctx.lineTo(...polar(o, angle + 0.16, r * inner));
  }
};

// Grido di Guerra: tre spade d'oro si levano dietro l'eroe tra lingue di fuoco basse
const sword = (ctx, x, y, h, color) => {
  poly(ctx, [[x, y - h], [x + 4.4, y - h + 9], [x + 3.4, y - 11], [x + 11, y - 10], [x + 11, y - 6], [x + 2.4, y - 6], [x + 2.4, y + 4], [x - 2.4, y + 4], [x - 2.4, y - 6], [x - 11, y - 6], [x - 11, y - 10], [x - 3.4, y - 11], [x - 4.4, y - h + 9]]);
  ink(ctx, color, 2.2);
};
const auraWar = {
  ground(ctx, o, t, view) {
    seal(ctx, o, t, view, ['#b45309', '#f59e0b', '#fcd34d'], chevrons(6));
    const s = secondsOf(o, t);
    const alpha = view.a * clamp((1 - t) * 2.6) * clamp(s * 14);
    const rise = easeOut(s / 0.2);
    ctx.lineJoin = 'round';
    for (const [dx, h, lean] of [[-33, 50, -0.3], [33, 50, 0.3], [0, 66, 0]]) {
      ctx.save();
      ctx.translate(o.x + dx, o.y - 12 - rise * 16);
      ctx.rotate(lean);
      ctx.globalAlpha = alpha;
      sword(ctx, 0, 0, h * (0.5 + rise * 0.5), '#f59e0b');
      ctx.fillStyle = '#fde68a';
      poly(ctx, [[0, -h * (0.5 + rise * 0.5) + 3], [2.6, -h * 0.4], [0, -12]]);
      ctx.fill();
      ctx.restore();
    }
  },
  air(ctx, o, t, { a, reduced }) {
    const s = secondsOf(o, t);
    const life = clamp(s / 0.6);
    if (life >= 1) return;
    const count = reduced ? 5 : 11;
    for (const [size, color] of reduced ? [[1, '#f59e0b']] : [[1, '#d97706'], [0.5, '#fcd34d']]) {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        // Aperto davanti: il volto dell'eroe resta libero
        const angle = Math.PI * 0.08 + (i / (count - 1)) * Math.PI * 0.84;
        const [x, y] = polar({ x: o.x, y: o.y + 8 }, angle, 38 + life * 14, 0.45);
        ctx.globalAlpha = a * 0.85 * clamp((1 - life) * 2);
        tongue(ctx, x, y, 5.5 * size, (13 + noise(i, 4) * 13) * size * Math.sin(clamp(life + 0.12) * Math.PI), Math.cos(angle) * 9);
      }
    }
  },
};

// Muro di Ferro: quattro lastre si chiudono attorno all'eroe, due dietro e due davanti
function plate(ctx, o, t, i, { a, own = true }) {
  const s = secondsOf(o, t);
  const close = easeOut(s / 0.2);
  const side = i % 2 ? 1 : -1;
  const back = i < 2;
  const x = o.x + side * (92 - close * (back ? 66 : 54));
  const y = o.y + (back ? -20 - (1 - close) * 22 : 14 + (1 - close) * 22);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.lineJoin = 'round';
  ctx.globalAlpha = a * clamp(s * 12) * clamp((1 - t) * 2.4);
  // Lastra a spalla inclinata, con costa centrale e borchie
  poly(ctx, [[-13, -22], [6, -27], [15, -18], [14, 9], [0, 24], [-12, 12]]);
  ink(ctx, back ? '#475569' : '#64748b', 3);
  poly(ctx, [[-9, -17], [4, -21], [2, 16], [-8, 8]]);
  ink(ctx, back ? '#7c8ba1' : '#a9b7c9', 0);
  poly(ctx, [[4, -21], [7, -20], [4, 14], [2, 16]]);
  ink(ctx, '#dbe4ef', 0);
  if (own) {
    ctx.fillStyle = '#334155';
    for (const [bx, by] of [[-6, -13], [-5, 5], [10, -14], [9, 6]]) ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
  }
  ctx.restore();
}
const auraIron = {
  ground(ctx, o, t, view) {
    seal(ctx, o, t, view, ['#475569', '#94a3b8', '#cbd5e1'], (c, at, r) => fissures(c, at, r, 9, { count: 7, from: 0.35, to: 0.9 }));
    for (const i of [0, 1]) plate(ctx, o, t, i, view);
  },
  air(ctx, o, t, view) {
    for (const i of [2, 3]) plate(ctx, o, t, i, view);
    const { a, reduced, own = true } = view;
    const s = secondsOf(o, t);
    // Le lastre si serrano: scintille d'acciaio, senza lampo
    const k = clamp((s - 0.16) / 0.24);
    if (reduced || !own || !k || k >= 1) return;
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * TAU + noise(i, 6);
      const d = 40 + k * (22 + noise(i, 7) * 18);
      ctx.globalAlpha = a * (1 - k);
      streak(ctx, ...polar(o, angle, d, 0.8), ...polar(o, angle, d - 14, 0.8), 3.6);
    }
  },
};

// Scudo Arcano e Sovraccarico: cristalli runici che girano attorno al corpo e si stringono
const auraArcane = {
  ground: (ctx, o, t, view) => seal(ctx, o, t, view, ['#5b21b6', '#8b5cf6', '#c4b5fd'], (c, at, r) => {
    // Esagono spezzato dentro il giro
    for (let i = 0; i < 6; i++) {
      const [p, q] = [polar(at, (i / 6) * TAU, r * 0.78), polar(at, ((i + 1) / 6) * TAU, r * 0.78)];
      c.moveTo(p[0] + (q[0] - p[0]) * 0.1, p[1] + (q[1] - p[1]) * 0.1);
      c.lineTo(p[0] + (q[0] - p[0]) * 0.82, p[1] + (q[1] - p[1]) * 0.82);
    }
  }),
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t);
    const count = reduced ? 3 : 6;
    const close = easeOut(s / 0.5, 2);
    const alpha = a * clamp(s * 10) * clamp((1 - t) * 2.4);
    if (!reduced) glow(ctx, o.x, o.y - 6, 64, '#8b5cf6', a * 0.55 * clamp(1 - s / 0.5), { own });
    ctx.lineJoin = 'round';
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + s * 3.4;
      const at = (turn) => polar({ x: o.x, y: o.y - 8 - close * 8 }, angle - turn, 58 - close * 18, 0.5);
      const [x, y] = at(0);
      if (!reduced && own) {
        ctx.fillStyle = '#8b5cf6';
        ctx.globalAlpha = alpha * 0.6;
        streak(ctx, x, y, ...at(0.55), 7);
      }
      ctx.globalAlpha = alpha;
      poly(ctx, [[x, y - 17], [x + 6.5, y - 3], [x, y + 11], [x - 6.5, y - 3]]);
      ink(ctx, '#6d28d9', 2.2);
      poly(ctx, [[x, y - 14], [x, y + 8], [x - 4.5, y - 3]]);
      ink(ctx, '#c4b5fd', 0);
    }
  },
};

// Scudo di Brace: qui il cerchio colpisce davvero, quindi la portata è quella vera; le fiamme fanno corona
const auraFire = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t);
    const grow = easeOut(s / 0.2);
    const wave = clamp(1 - s / 0.34);
    shade(ctx, o.x, o.y, o.radius * grow, '#1a0a05', a * 0.5 * clamp((1 - t) * 1.6));
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.25, '#f97316', a * 0.4 * clamp(1 - s / 0.5), { own });
    reach(ctx, o, o.radius * grow, '#fdba74', a * 0.8 * clamp(1.6 - t * 1.8), 31, { width: 2.4 });
    front(ctx, o, o.radius * grow, 26 * wave + 4, '#ea580c', a * wave * 0.85, 32);
    if (own) front(ctx, o, o.radius * grow * 0.985, 11 * wave + 2, '#fcd34d', a * wave * 0.9, 32);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = secondsOf(o, t);
    const life = clamp(s / 0.75);
    if (life >= 1) return;
    const count = reduced ? 6 : own ? 14 : 7;
    const fade = a * clamp((1 - life) * 2.2);
    for (const [size, color] of own ? [[1, '#ea580c'], [0.52, '#fcd34d']] : [[1, '#ea580c']]) {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * TAU + s * 1.6;
        const [x, y] = polar({ x: o.x, y: o.y + 6 }, angle, 46, 0.5);
        // Dietro l'eroe alte, davanti basse
        const h = (24 + noise(i, 8) * 16) * (Math.sin(angle) > 0.2 ? 0.55 : 1) * easeOut(s / 0.12) * (1 - life * 0.4);
        ctx.globalAlpha = fade * 0.92;
        tongue(ctx, x, y, 7 * size, h * size, Math.cos(angle) * 5 + (reduced ? 0 : Math.sin(s * 22 + i * 2) * 5));
      }
    }
  },
};

// Frenesia e balzi: il vento si avvita ai piedi e risale il corpo
const auraHaste = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.7);
    const wave = clamp(1 - s / 0.34);
    if (!reduced) glow(ctx, o.x, o.y + 8, o.radius * 0.95, '#22c55e', a * 0.45 * clamp(1 - s / 0.5), { own, squash: FLAT });
    flat(ctx, o, o.y + 8, () => {
      const at = { x: 0, y: 0 };
      front(ctx, at, o.radius * 0.8 * easeOut(s / 0.28), 20 * wave + 3, '#16a34a', a * wave * 0.8, 21);
      reach(ctx, at, o.radius * 0.8 * easeOut(s / 0.28), '#86efac', a * 0.6 * clamp((1 - t) * 1.6), 22, { width: 2.5, pieces: 7 });
    });
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const count = reduced ? 3 : own ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const k = clamp((t - i * 0.07) / 0.6);
      if (!k || k >= 1) continue;
      const r = 40 - k * 12 + (i % 3) * 5;
      const head = i * 2.3 + k * 7;
      flat(ctx, o, o.y + 12 - k * 66, () => {
        blade(ctx, r + 1.5, head - 1.9, head, 10 * (1 - k * 0.5), i + 40, INK, a * 0.35 * clamp((1 - k) * 2));
        blade(ctx, r, head - 1.9, head, 8 * (1 - k * 0.5), i + 40, i % 2 ? '#bbf7d0' : '#22c55e', a * clamp((1 - k) * 2));
      });
    }
    if (reduced || !own) return;
    ctx.fillStyle = '#bbf7d0';
    for (let i = 0; i < 7; i++) {
      const k = clamp((t - noise(i, 5) * 0.3) / 0.5);
      if (!k || k >= 1) continue;
      const x = o.x + (noise(i, 8) - 0.5) * 62;
      const y = o.y + 14 - k * 62;
      ctx.globalAlpha = a * 0.8 * Math.sin(k * Math.PI);
      streak(ctx, x, y - 13, x, y + 13, 3.2);
    }
  },
};

// Benedizione e Inno: un'aureola scende sull'eroe tra lame di luce e croci che salgono
const auraHoly = {
  ground: (ctx, o, t, view) => seal(ctx, o, t, view, ['#b7791f', '#fbbf24', '#fde68a'], (c, at, r) => {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU + 0.2;
      c.moveTo(...polar(at, angle, r * 0.5));
      c.lineTo(...polar(at, angle, r * (i % 2 ? 0.68 : 0.86)));
    }
  }),
  air(ctx, o, t, { a, reduced }) {
    const s = t * (o.maxLife || 0.9);
    const show = clamp(s * 9) * clamp((1 - t) * 2.2);
    if (!reduced) glow(ctx, o.x, o.y - 22, 70, '#ffcf70', a * 0.5 * clamp(1 - s / 0.6));
    // Lame di luce ai lati, mai davanti al corpo
    for (let i = 0; i < (reduced ? 4 : 8); i++) {
      const side = i % 2 ? 1 : -1;
      const x = o.x + side * (24 + noise(i, 3) * 26);
      const y = o.y + 16 - noise(i, 4) * 14;
      const h = (44 + noise(i, 5) * 36) * easeOut((s - i * 0.02) / 0.22);
      ctx.fillStyle = i % 3 ? '#fcd34d' : '#fde68a';
      ctx.globalAlpha = a * show * 0.55;
      poly(ctx, [[x - 3.4, y], [x + side * 3, y - h], [x + 3.4, y], [x, y + 3]]);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(o.x, o.y - 66 + easeOut(s / 0.35) * 26);
    ctx.scale(1, 0.36);
    for (let i = 0; i < 3; i++) {
      const from = (i / 3) * TAU + s * 1.5;
      blade(ctx, 25, from, from + 1.75, 7.5, i + 60, INK, a * show * 0.35);
      blade(ctx, 24, from, from + 1.75, 5.5, i + 60, '#fde68a', a * show * 0.95);
    }
    ctx.restore();
    ctx.lineJoin = 'round';
    for (let i = 0; i < (reduced ? 2 : 5); i++) {
      const k = clamp((t - i * 0.07) / 0.65);
      if (!k || k >= 1) continue;
      const side = i % 2 ? 1 : -1;
      ctx.globalAlpha = a * clamp(k * 6) * clamp((1 - k) * 2);
      lightCross(ctx, o.x + side * (32 + noise(i, 9) * 22), o.y + 4 - k * 58, 9, i % 3 ? '#fde68a' : '#fbbf24');
    }
  },
};

export const AURAS = { auraWar, auraIron, auraArcane, auraFire, auraHaste, auraHoly };
