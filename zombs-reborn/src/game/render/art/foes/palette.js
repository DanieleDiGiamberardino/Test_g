// Tavolozza e membra comuni ai nemici. Griglia 64×64, sguardo a destra, piedi a y = 56
import { shade } from '../bible.js';
import { tone, STEEL, IRON, RUST, GOLD, VOID_STEEL } from '../mobKit.js';
import { LEATHER, DARK_LEATHER, WOOD, BONE } from '../heroes/materials.js';

export { LEATHER, DARK_LEATHER, WOOD, BONE };
export const HIDE = ['#a8764c', '#6a432a', '#2f1b10'];
export const SKIN = ['#eec39a', '#b47c55', '#653c27'];
export const NIGHT = ['#3a3348', '#1c1726', '#0a0810'];

// `m`: tinta del nemico, `d` la sua fodera scura, `a` l'accento, `light` ciò che brilla
export const palette = (color, accent, isVoid) => ({
  m: tone(color), d: tone(shade(color, -0.42), 0.3), a: tone(accent), light: accent, isVoid,
  steel: isVoid ? VOID_STEEL : STEEL, iron: isVoid ? VOID_STEEL : IRON, rust: isVoid ? VOID_STEEL : RUST, gold: GOLD,
});

export const join = (list) => list.flat(9).filter(Boolean).join('');
const n = (v) => +v.toFixed(2);

// Segmento affusolato con le punte tonde: raggio `a` in partenza, `b` in arrivo
export function taper(x1, y1, x2, y2, a, b) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
  return `M${n(x1 - uy * a)} ${n(y1 + ux * a)}Q${n(x1 - ux * a * 1.6)} ${n(y1 - uy * a * 1.6)} ${n(x1 + uy * a)} ${n(y1 - ux * a)}L${n(x2 + uy * b)} ${n(y2 - ux * b)}Q${n(x2 + ux * b * 1.6)} ${n(y2 + uy * b * 1.6)} ${n(x2 - uy * b)} ${n(y2 + ux * b)}Z`;
}
export const poly = (points) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;

// Braccio piegato: spalla, gomito, mano
export const arm = (k, [s, e, h], sleeve, glove, w = 3) => [
  k.solid(taper(...s, ...e, w * 1.15, w), sleeve), k.solid(taper(...e, ...h, w, w * 0.78), glove),
];
export const hand = (k, [x, y], mat, r = 2.7) => k.solid(taper(x - 0.4, y - 0.4, x + 0.4, y + 0.4, r, r), mat);

// Gambe corte del bipede: anca (8, 4), ginocchio 8,5 più in basso, suola a 12,5
export const THIGH = 8.5;
export const legs = (trousers, boot, extra) => ({
  thigh: (k) => k.solid('M3.8 3.6Q8 0.8 12.2 3.6L11 12.6Q8 14.6 5 12.6Z', trousers),
  shin: (k) => join([
    k.solid('M4.6 3Q8 1.4 11.4 3L10.8 9.5H5Z', trousers),
    k.solid('M4.4 5.4Q8 6.8 11.5 5.4L11.4 8.8Q15.2 9.4 15.4 12.5H4.2Q3.8 8.8 4.4 5.4Z', boot),
    k.line('M4.4 11.2H15', boot[2], 1, 0.8),
    extra?.(k),
  ]),
});
export const BIPED = { cape: [30, 25], armB: [24, 28], thighB: [28, 39], thighF: [36, 39], torso: [32, 37], head: [33, 24], armF: [40, 28], pads: [32, 37] };
