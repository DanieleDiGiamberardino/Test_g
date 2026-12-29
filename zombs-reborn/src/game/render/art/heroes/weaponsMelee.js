// Lame e asce del Guerriero. La rarità dà il tipo d'arma (come il nome dell'oggetto), la fascia la struttura: profilo
// della lama, guardia, pomo. Impugnatura in (8, 0), punta verso +x
import { weaponOf, LEATHER, DARK_LEATHER, BONE, WOOD, join } from './materials.js';

export const centered = (h, parts) => `<g transform="translate(0 ${h / 2})">${join(parts)}</g>`;
// Lo stesso pezzo sopra e sotto l'asta
export const twin = (k, d, mat, opts) => k.solid(d, mat, opts) + k.solid(d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${-y}`), mat, opts);
export const SWORD_SIZES = [[40, 22], [44, 24], [48, 26], [57, 32], [52, 42]];

const at = (list) => list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
// Mezza sagoma della lama lungo l'asse (0..1) e in larghezza (1 = piena): scheggiata, diritta, a foglia, seghettata, a fiamma
const EDGES = [
  [[0, 0.8], [0.4, 0.95], [0.46, 0.55], [0.54, 0.95], [0.86, 0.8], [1, 0]],
  [[0, 0.9], [0.8, 0.72], [1, 0]],
  [[0, 0.62], [0.18, 0.55], [0.62, 1.12], [0.8, 0.85], [1, 0]],
  [[0, 1], [0.16, 1], [0.21, 0.55], [0.3, 1.15], [0.42, 1], [0.47, 0.55], [0.56, 1.1], [0.7, 0.95], [0.74, 0.5], [0.83, 0.95], [1, 0]],
  [[0, 0.8], [0.14, 0.62], [0.24, 1.35], [0.34, 0.7], [0.5, 1.05], [0.58, 1.6], [0.64, 0.8], [0.84, 0.95], [1, 0]],
];
// Sotto, le fasce alte hanno un taglio diverso dal dorso
const BELLY = [EDGES[0].filter((_, i) => i !== 2), EDGES[1], EDGES[2], EDGES[3], [[0, 0.8], [0.3, 1], [0.6, 0.65], [0.85, 0.8], [1, 0]]];

function blade(k, f, from, to, w) {
  const point = (s) => ([t, y]) => [from + (to - from) * t, s * y * w];
  const top = EDGES[f.b].map(point(-1));
  const low = BELLY[f.b].map(point(1));
  const tip = f.b === 3 ? [[to - 5, 0]] : [];
  return [
    k.solid(`M${at([...top, ...tip, ...low.reverse().slice(1)])}Z`, f.metal),
    k.flat(`M${from} 0L${to} 0L${at(low.slice(0))}Z`, f.metal[2], 0.42),
    k.line(`M${at(top)}`, f.metal[0], 0.8, 0.9),
    f.b === 1 && k.line(`M${from + 3} 0H${to - 9}`, f.metal[2], 1.5, 0.7),
    f.b === 2 && k.line(`M${from + 4} -0.7H${to - 6}`, '#ffffff', 1.1, 0.9),
    f.b === 3 && k.rune(`M${from + 3} 0L${from + 5.5} -1.5L${from + 8} 1.5L${from + 10.5} -1.5L${from + 13} 1.5L${to - 7} 0`, f.light, 1.1),
    f.b === 4 && k.rune(`M${from + 2} 0H${to - 4}`, f.light, 1.3),
  ];
}

// Guardie per fascia: legno, croce, corna rovesciate, cristalli, ali di drago
const GUARDS = [
  (k, f, h) => k.solid(`M12.5 ${-h * 0.7}H15.5V${h * 0.7}H12.5Z`, WOOD, { w: 1 }),
  (k, f, h) => k.solid(`M12.6 ${-h}L15.8 ${-h}L15.2 -1.5V1.5L15.8 ${h}L12.6 ${h}L13 1.5V-1.5Z`, f.metal, { w: 1 }),
  (k, f, h) => k.solid(`M11.5 -2Q13 ${-h * 0.7} 18.5 ${-h}Q17.5 -4 16.5 0Q17.5 4 18.5 ${h}Q13 ${h * 0.7} 11.5 2Z`, f.r >= 1 ? f.trim : f.metal, { w: 1 }),
  (k, f, h) => [twin(k, `M11.5 -1.5L13 ${-h * 0.6}L16 ${-h}L17 ${-h * 0.5}L16.5 -1.5Z`, f.metal, { w: 1 }), k.rune(`M14.5 ${-h * 0.65}V${h * 0.65}`, f.light)],
  (k, f, h) => [twin(k, `M12 -1L9.5 ${-h * 0.8}L13 ${-h * 0.65}L15 ${-h * 1.1}L17 ${-h * 0.55}L20 ${-h * 0.7}L16.5 -1Z`, BONE, { w: 1 })],
];
const POMMELS = [
  (k) => k.ball(4, 0, 1.8, WOOD), (k, f) => k.ball(3.8, 0, 2.2, f.metal), (k, f) => k.ring(3.6, 0, 2.2, 2.2, f.metal, 1.2),
  (k, f) => k.solid('M0.8 0L4 -3L6 0L4 3Z', f.metal, { w: 0.9 }), (k) => k.solid('M6 -2L1 -4L3 0L1 4L6 2Z', BONE, { w: 0.9 }),
];
const hilt = (k, f, h) => [
  k.solid('M4.5 -1.7H13V1.7H4.5Z', f.b >= 2 ? DARK_LEATHER : LEATHER, { w: 0.9, rim: 0 }), k.line('M7 -1.5L8 1.5M9.5 -1.5L10.5 1.5', DARK_LEATHER[2], 0.7),
  POMMELS[f.b](k, f), GUARDS[f.b](k, f, h),
];
export const stone = (k, f, x, y = 0, s = 1) => (f.r >= 1 || f.accent) && [f.accent && k.glow(x, y, 6, f.glow, 0.5), k.gem(x, y, [1.3, 1.4, 1.7, 2.1, 2.5][f.r] * s, f.gem)];

// Asta del grande inastato leggendario: cinque teste, dall'accetta all'alabarda di drago
const AXES = [
  (k, f) => k.solid('M32 -1.5L33.5 -13Q41 -12 43.5 -5L42 2L32 1.5Z', f.metal),
  (k, f) => [k.solid('M31 -1.5L34 -8L33 -15Q43.5 -14 47 -4Q46.5 4 41 9.5Q41 3.5 36 1.5Z', f.metal), k.solid('M31 1.5L28 8L36 3Z', f.metal, { w: 0.9 })],
  (k, f) => twin(k, 'M32 -1.5Q32 -9 27.5 -14Q38 -21 47.5 -12Q41 -9.5 41 -1.5Z', f.metal),
  (k, f) => [k.solid('M31 -3L30 -11L36 -19L46.5 -15L42.5 -11L49 -8L42 -3Z', f.metal), k.solid('M31 3L33.5 9L30 15L41 17.5L45 10L41.5 8L42 3Z', f.metal), k.rune('M34 -5L36.5 -11L42 -14M35 5L38 9L38 14', f.light, 1.2), k.solid('M43 -2L51.5 0L43 2Z', f.light ? [f.light, f.metal[1], f.metal[2]] : f.metal, { w: 0.9 })],
  (k, f) => [k.solid('M29 -2L27.5 -10L31 -8L32 -19L36 -13.5L41.5 -20Q41 -13 47.5 -11.5Q41.5 -8 42 -2Z', f.metal), k.line('M31 -4L32.5 -16M34.5 -4L40 -16.5M38 -4L45 -11', f.metal[2], 1), k.solid('M30 2Q31 11 24.5 16.5Q38 18.5 40 2Z', BONE), k.solid('M41 -3.5L51.5 0L41 3.5Z', BONE, { w: 0.9 }), k.rune('M36 -5L39 -11', f.light, 1.3)],
];

const SWORDS = [
  (k, f) => [blade(k, f, 15, 32 + f.b, 3.4), hilt(k, f, 5.5)],
  (k, f) => [blade(k, f, 15, 39 + f.b, 4), hilt(k, f, 7.5)],
  // Lama runica: denti alla base e anello di guardia
  (k, f) => [twin(k, 'M17 -2.5L19 -7.5L22.5 -5L24 -2.5Z', f.metal, { w: 1 }), blade(k, f, 16, 43 + f.b, 5), hilt(k, f, 8.5), k.trim('M20.5 -4.5V4.5', f.trim, 1.3)],
  // Spadone: doppia guardia e tallone largo
  (k, f) => [twin(k, 'M17.5 -4L20 -10L23.5 -5Z', f.metal, { w: 1 }), blade(k, f, 16, 51 + f.b, 6.6), k.solid('M16 -2.6L23 -3.6L26 0L23 3.6L16 2.6Z', f.trim, { w: 0.9 }), hilt(k, f, 11)],
  (k, f) => [k.solid('M4 -1.6H43V1.6H4Z', f.wood, { w: 0.9 }), k.solid('M6 -2.2H13.5V2.2H6Z', LEATHER, { w: 0.9, rim: 0 }), POMMELS[f.b](k, f), k.trim('M18 -1.5L20 1.5M23 -1.5L25 1.5', f.trim, 0.9), AXES[f.b](k, f), k.solid('M31.5 -4H39V4H31.5L30 0Z', f.trim, { w: 1 })],
];
const STONES = [14, 14.2, 14.5, 21, 35.3];

export const sword = (k, o) => {
  const f = weaponOf(o, 'warrior');
  return centered(SWORD_SIZES[f.r][1], [o.solo && f.r >= 3 && k.glow(STONES[f.r] + (f.r === 4 ? 4 : 12), 0, 15, f.glow, 0.28), SWORDS[f.r](k, f), stone(k, f, STONES[f.r])]);
};
