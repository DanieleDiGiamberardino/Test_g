// Cerchio Consacrato: un sigillo inciso, non due cerchi. L'area si riconosce dallo `style`, che arriva anche
// dalla rete. Può seguire l'eroe: il seme non usa mai la posizione. Sola lettura
import { TAU, clamp, easeOut, hash, noise, polar, poly, rim } from './brush.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow, hot } from './kit/light.js';

const GOLD = '#fbbf24';
const PALE = '#fde68a';
const BEAT = 0.5;
const RUNES = 8;
// Glifi spigolosi su una griglia -1..1: ogni coppia di punti è un tratto
const GLYPHS = [
  [[0, -1, 0, 1], [0, -0.6, 0.7, 0], [0.7, 0, 0, 0.5]], [[-0.6, -1, -0.6, 1], [-0.6, -0.2, 0.6, -1], [-0.6, 0.1, 0.6, 1]],
  [[0, -1, 0, 1], [-0.7, -0.4, 0.7, -0.4], [-0.4, 0.4, 0.4, 0.4]], [[-0.6, 1, 0, -1], [0, -1, 0.6, 1], [-0.3, 0.2, 0.3, 0.2]],
];

const passedOf = (o) => (o.duration || 6) - (o.time ?? 3);
const strength = (o) => clamp(passedOf(o) * 5) * clamp((o.time ?? 3) * 2.5);

function glyph(ctx, o, i, r, size) {
  const angle = (i / RUNES) * TAU + 0.2;
  const [cx, cy] = polar(o, angle, r);
  const [c, s] = [Math.cos(angle + Math.PI / 2) * size, Math.sin(angle + Math.PI / 2) * size];
  for (const [x1, y1, x2, y2] of GLYPHS[i % GLYPHS.length]) {
    ctx.moveTo(cx + x1 * c - y1 * s, cy + x1 * s + y1 * c);
    ctx.lineTo(cx + x2 * c - y2 * s, cy + x2 * s + y2 * c);
  }
}

// Due quadrati intrecciati coi lati interrotti
function star(ctx, o, r, seed) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const from = polar(o, (i / 8) * TAU + 0.2, r);
    const to = polar(o, ((i + 2) / 8) * TAU + 0.2, r);
    const at = (k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
    const gap = 0.3 + noise(seed, i + 50) * 0.3;
    ctx.moveTo(...at(0.03));
    ctx.lineTo(...at(gap));
    ctx.moveTo(...at(gap + 0.1));
    ctx.lineTo(...at(0.97));
  }
}

export const consecrate = {
  field: true,
  ground(ctx, o, t, { a, reduced, own = true }) {
    const passed = passedOf(o);
    const open = easeOut(passed / 0.28);
    const alpha = a * strength(o);
    const r = o.radius * open;
    const seed = hash(o.radius, 11);
    // Battito del danno: la luce corre nelle incisioni e si spegne
    const beat = reduced ? 0.35 : clamp(1 - (passed % BEAT) / BEAT) ** 1.6;
    blot(ctx, o, r * 0.93, '#92600a', alpha * (own ? 0.16 : 0.08), seed, { wild: 0.1, squash: 1 });
    glow(ctx, o.x, o.y, r * 1.1, '#f0a92e', alpha * (0.2 + beat * 0.08), { own });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    reach(ctx, o, r, own ? PALE : GOLD, alpha * 0.95, seed, { width: own ? 4 : 2.5, pieces: 11 });
    if (!own) {
      rim(ctx, () => { ctx.beginPath(); for (let i = 0; i < RUNES; i += 2) glyph(ctx, o, i, r * 0.85, 9); }, 2, GOLD, alpha * 0.8, 2);
      return;
    }
    reach(ctx, o, r * 0.73, GOLD, alpha * 0.7, seed + 1, { width: 2, pieces: 7 });
    rim(ctx, () => star(ctx, o, r * 0.7, seed), 2, GOLD, alpha * 0.55, 3);
    rim(ctx, () => { ctx.beginPath(); for (let i = 0; i < RUNES; i++) glyph(ctx, o, i, r * 0.865, 11); }, 2.6, hot(beat > 0.55, PALE), alpha * (0.75 + beat * 0.25), 4);
    fissures(ctx, o, r, seed, { count: 7, from: 0.14, to: 0.62 });
    for (const [w, color, k] of [[6, '#3a2508', 0.45], [2.6, GOLD, 0.65 + beat * 0.3]]) {
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    if (!reduced) front(ctx, o, r * (0.35 + 0.63 * easeOut((passed % BEAT) / BEAT, 2)), 16, PALE, alpha * beat * 0.26, seed);
  },
  // Lame di luce che salgono dalle fessure; ferme e poche per i compagni
  air(ctx, o, t, { a, reduced, own = true }) {
    const passed = passedOf(o);
    const alpha = a * strength(o);
    const flash = clamp(1 - passed / 0.24);
    if (flash && !reduced) glow(ctx, o.x, o.y, o.radius * 1.05, PALE, alpha * flash * 0.8, { own, core: 0.9 });
    if (reduced || !own) return;
    const seed = hash(o.radius, 12);
    for (let i = 0; i < 12; i++) {
      const turn = passed * 0.75 + noise(seed, i);
      const k = turn % 1;
      // A ogni giro rinasce altrove
      const at = hash(seed, i, Math.floor(turn));
      const [x, y] = polar(o, noise(at, 1) * TAU, o.radius * (0.2 + noise(at, 2) * 0.68));
      const h = 26 + noise(at, 3) * 34;
      const lift = k * 26;
      ctx.globalAlpha = alpha * Math.sin(k * Math.PI) * 0.75;
      ctx.fillStyle = i % 3 ? PALE : hot(true);
      poly(ctx, [[x - 2.6, y - lift], [x, y - lift - h], [x + 2.6, y - lift], [x, y - lift + 6]]);
      ctx.fill();
    }
  },
};

// L'anello generico che accompagna il lancio: stesso raggio, area appena nata. Il sigillo si apre già da solo
export const isConsecrateRing = (ring, areas = []) => !ring.vfx && areas.some((o) => o.style === 'consecrate'
  && Math.abs(o.radius - ring.radius) <= 1 && passedOf(o) < 0.7 && Math.hypot(o.x - ring.x, o.y - ring.y) < 160);
