// Lanci di potenziamento: un sigillo a terra e un segno che sale, diverso per famiglia. Sola lettura
import { TAU, FLAT, clamp, easeOut, disc, ink, rim, ringRim, poly, polar, noise } from './brush.js';

function aura(color, light, glyph, count = 7) {
  return {
    ground(ctx, o, t, { a }) {
      const at = { x: o.x, y: o.y + 6 };
      ctx.fillStyle = color;
      ctx.globalAlpha = a * 0.3 * clamp(1 - t * 1.3);
      disc(ctx, at.x, at.y, o.radius * easeOut(t / 0.35) * 0.8, FLAT);
      ctx.fill();
      ringRim(ctx, at.x, at.y, o.radius * easeOut(t / 0.4) * 0.8, 6 * (1 - t) + 1.5, light, a * clamp((1 - t) * 1.6), FLAT);
    },
    air(ctx, o, t, view) {
      const n = view.reduced ? Math.ceil(count / 2) : count;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) glyph(ctx, o, t, i, n, { ...view, color, light });
    },
  };
}

// Segni che salgono tutt'intorno; `draw` li traccia attorno a (0, 0)
const rising = (draw) => (ctx, o, t, i, n, { a, color, light }) => {
  const k = clamp((t - noise(i, 3) * 0.25) / 0.75);
  if (!k || k >= 1) return;
  const [x, y] = polar(o, (i / n) * TAU + 0.4, 36 + noise(i, 5) * 14, 0.45);
  ctx.save();
  ctx.translate(x, y - k * 74);
  ctx.globalAlpha = a * clamp(k * 6) * clamp((1 - k) * 2);
  draw(ctx, i, k);
  ink(ctx, i % 2 ? light : color);
  ctx.restore();
};

const chevron = (ctx) => poly(ctx, [[-10, 6], [0, -6], [10, 6], [10, 12], [0, 1], [-10, 12]]);
const cross = (ctx) => poly(ctx, [[-2.5, -11], [2.5, -11], [2.5, -5], [8, -5], [8, 0], [2.5, 0], [2.5, 11], [-2.5, 11], [-2.5, 0], [-8, 0], [-8, -5], [-2.5, -5]]);
const hexagon = (ctx, i, k) => poly(ctx, Array.from({ length: 6 }, (_, j) => [Math.cos((j / 6) * TAU + k * 2) * 9, Math.sin((j / 6) * TAU + k * 2) * 9]));
const ember = (ctx, i, k) => {
  const s = 1.25 - k * 0.6;
  ctx.beginPath();
  ctx.moveTo(-7 * s, 4 * s);
  ctx.quadraticCurveTo(-7 * s, -5 * s, Math.sin(k * 9 + i) * 4, -17 * s);
  ctx.quadraticCurveTo(8 * s, -5 * s, 7 * s, 4 * s);
  ctx.quadraticCurveTo(0, 10 * s, -7 * s, 4 * s);
};

// Muro di Ferro: quattro piastre che si chiudono attorno all'eroe
function plates(ctx, o, t, i, n, { a, color, light }) {
  if (i > 3) return;
  const close = easeOut(t / 0.28);
  const angle = (i / 4) * TAU + Math.PI / 4;
  const [x, y] = polar(o, angle, 88 - close * 48, 0.8);
  ctx.save();
  ctx.translate(x, y - 10);
  ctx.globalAlpha = a * clamp(t * 8) * clamp((1 - t) * 2.2);
  poly(ctx, [[-17, -22], [17, -22], [17, 6], [0, 24], [-17, 6]]);
  ink(ctx, color, 3.5);
  poly(ctx, [[-13, -18], [-3, -18], [-3, 14], [-13, 5]]);
  ink(ctx, light, 0);
  ctx.restore();
}

// Frenesia e balzi: strisce di velocità che risalgono il corpo
function streaks(ctx, o, t, i, n, { a, color, light }) {
  const k = clamp((t - i * 0.05) / 0.55);
  if (!k || k >= 1) return;
  const r = 30 + (i % 3) * 9;
  const from = (i / n) * TAU + k * 4;
  rim(ctx, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y + 8 - k * 58, r, r * 0.42, 0, from, from + 1.5); }, 5 * (1 - k) + 1.5, i % 2 ? light : color, a * clamp((1 - k) * 2));
}

export const AURAS = {
  auraWar: aura('#f59e0b', '#fef3c7', rising(chevron)),
  auraIron: aura('#94a3b8', '#f1f5f9', plates, 4),
  auraArcane: aura('#8b5cf6', '#ddd6fe', rising(hexagon)),
  auraFire: aura('#ea580c', '#fde047', rising(ember), 9),
  auraHaste: aura('#22c55e', '#dcfce7', streaks, 8),
  auraHoly: aura('#fbbf24', '#fffbeb', rising(cross)),
};
