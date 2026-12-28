// Urto a terra: Carica e Salto Brutale. La roccia cede sotto il colpo e la polvere corre fino alla portata vera.
// `t` = avanzamento 0..1, `a` = opacità di chi ha lanciato
import { INK, clamp, debris, easeOut, noise, seedOf, smoke } from './brush.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow, shade } from './kit/light.js';
import { streak } from './kit/trail.js';

const LIFE = 0.65;

export const crack = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || LIFE);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.18);
    const fade = clamp((1 - t) * 1.8);
    const r = o.radius * grow;
    shade(ctx, o.x, o.y, r * 1.05, '#14100c', a * 0.6 * fade);
    blot(ctx, o, r * 0.42, '#14100c', a * 0.3 * fade, seed, { wild: 0.6 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.3, o.color, a * 0.4 * clamp(1 - s / 0.28), { own });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    fissures(ctx, o, r, seed, { count: own && !reduced ? 9 : 6, from: 0.06, to: 0.98 });
    // La brace nelle crepe si spegne prima che la crepa sparisca
    for (const [w, color, k] of [[8, INK, 0.75], [3, o.color, clamp(1.05 - t * 1.5)]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, r, o.color, a * 0.7 * clamp(1.5 - t * 2), seed, { width: 2 });
    const wave = clamp(1 - s / 0.3);
    front(ctx, o, r, o.radius * 0.26 * wave + 3, '#a08a6c', a * wave * 0.8, seed);
    if (own) front(ctx, o, r * 0.98, o.radius * 0.1 * wave + 2, '#fde9c0', a * wave * 0.9, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || LIFE);
    const seed = seedOf(o);
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 0.9, o.color, a * 0.75 * clamp(1 - s / 0.2), { own, core: clamp(1 - s / 0.12) });
    // Lastre alzate dal colpo: ferme e poche con gli effetti ridotti
    const up = clamp(s / 0.42);
    if (up < 1) debris(ctx, o, reduced ? 0.4 : up, { count: reduced ? 4 : own ? 9 : 5, colors: ['#57534e', '#78716c', '#3f3a36'], size: 5 + o.radius * 0.04, lift: 26 + o.radius * 0.3, reach: 0.95, alpha: a * (reduced ? 1 - up : 1) });
    if (reduced || !own) return;
    smoke(ctx, o, t, { count: 7, colors: ['#8a7a66', '#6b5d4c'], alpha: a * 0.24, rise: 26, reach: 0.72 });
    const fly = clamp(s / 0.22);
    ctx.fillStyle = '#fde9c0';
    for (let i = 0; i < 8 && fly < 1; i++) {
      const angle = noise(seed, i + 70) * Math.PI * 2;
      const d = o.radius * (0.35 + fly * (0.6 + noise(seed, i + 80) * 0.3));
      ctx.globalAlpha = a * (1 - fly);
      streak(ctx, o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d, o.x + Math.cos(angle) * d * 0.72, o.y + Math.sin(angle) * d * 0.72, 4.5);
    }
  },
};
