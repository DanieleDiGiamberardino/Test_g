// Bastoni del Mago e archi dell'Arciere: una sagoma per rarità. Coordinate attorno a y = 0 nell'impugnatura
import { RARITY_ORDER } from '../../../../data/items.js';
import { metal, gemOf, ornaments } from './weaponParts.js';

const centered = (h, parts) => `<g transform="translate(0 ${h / 2})">${parts.join('')}</g>`;
export const STAFF_SIZES = [[48, 20], [50, 24], [52, 26], [54, 28], [56, 32]];
export const BOW_SIZES = [[24, 48], [28, 52], [30, 52], [30, 56], [30, 60]];
const tierOf = (o) => Math.max(0, RARITY_ORDER.indexOf(o.weapon));

const pole = (k, to = 35) => [
  k.path(`M2 -2H${to}V2H2Z`, k.mat('wood'), 2),
  k.path('M11 -2.8H18V2.8H11Z', k.mat('leather'), 1.6),
];
const orb = (k, c, x, r) => [k.cel(`M${x - r} 0A${r} ${r} 0 1 1 ${x - r} 0.1Z`, c, { drop: 2.5 }), k.disc(x - 1.5, -2, 1.5, '#fff', 0)];

const STAVES = [
  // Bastone ad artiglio con sfera
  (k, c) => [...pole(k), k.path('M31 0C32 -7 40 -10 46 -7C39 -6 37 -3 37 0C37 3 39 6 46 7C40 10 32 7 31 0Z', k.mat('gold'), 2), ...orb(k, c, 42, 5.5)],
  // Bastone con gemma a punta
  (k, c) => [...pole(k, 36), k.path('M32 -4L38 -9L40 -3ZM32 4L38 9L40 3Z', k.mat('steel'), 1.6),
    k.cel('M37 0L43 -8L50 0L43 8Z', c, { drop: 2.5 }), k.disc(41.5, -2, 1.4, '#fff', 0)],
  // Bastone runico ad anello
  (k, c) => [...pole(k, 34), `<circle cx="42" cy="0" r="9.5" stroke="#14141c" stroke-width="6"/>`,
    `<circle cx="42" cy="0" r="9.5" stroke="${k.mat('bronze')}" stroke-width="3.5"/>`, ...orb(k, c, 42, 5), k.spark(50, -9, 3, '#8fe3ff')],
  // Scettro del drago
  (k, c) => [...pole(k, 36), k.path('M31 0L36 -6L34 -11L41 -9L50 -12L46 -6L53 -4L44 -3Z', k.mat('gold'), 1.6),
    k.path('M31 0L36 6L34 11L41 9L50 12L46 6L53 4L44 3Z', k.mat('gold'), 1.6), ...orb(k, c, 43, 5), k.disc(38, -7, 1.2, '#ff8a1f', 0)],
  // Verga stellare
  (k, c) => [...pole(k, 36), k.halo(42, 0, 14, c[0]),
    k.cel('M42 -15L45.5 -4.5L55 -3L47.5 3L50 14L42 7.5L34 14L36.5 3L29 -3L38.5 -4.5Z', c, { drop: 2.5 }),
    k.disc(42, 0, 3.4, k.mat('holy'), 1.4), k.spark(53, -11, 3, '#fff')],
];
const STAFF_RUNES = [[[22, 0], [28, 0]], [[22, 0], [30, 0]], [[22, 0], [28, 0]], [[23, 0], [29, 0]], [[23, 0], [29, 0]]];

export const staff = (k, o) => {
  const t = tierOf(o);
  const c = gemOf(o, ['#d9b072', '#86602e']);
  return centered(STAFF_SIZES[t][1], [...STAVES[t](k, c), ...ornaments(k, o, { guard: [28, 0], runes: STAFF_RUNES[t], pommel: [2.5, 0] })]);
};

const string = (k, x, y) => [k.line(`M${x} ${-y}L${x} ${y}`, '#14141c', 2.6), k.line(`M${x} ${-y}L${x} ${y}`, '#eee8d6', 1)];
const limbs = (k, d, c) => k.cel(d, c, { w: 2.2, drop: 2 });
const hold = (k) => k.path('M12.5 -4.5H20.5V4.5H12.5Z', k.mat('leather'), 1.8);

// x: impugnatura in 15, ventre verso +x
const BOWS = [
  (k, c) => [...string(k, 7, 20), limbs(k, 'M5 -22Q24 -14 20 0Q24 14 5 22L4 18Q15 10 13 0Q15 -10 4 -18Z', c), hold(k)],
  // Da caccia, con puntali d'osso
  (k, c) => [...string(k, 7, 22), limbs(k, 'M5 -24Q25 -15 21 0Q25 15 5 24L4 20Q16 11 13 0Q16 -11 4 -20Z', c), hold(k),
    k.path('M3 -25L9 -22L4 -19ZM3 25L9 22L4 19Z', k.mat('bone'), 1.4), k.line('M16 -13L20 -11M16 13L20 11', '#14141c', 2)],
  // Ricurvo runico
  (k, c) => [...string(k, 8, 21), limbs(k, 'M2 -20Q9 -28 12 -20Q27 -12 20 0Q27 12 12 20Q9 28 2 20Q8 21 9 17Q18 9 13 0Q18 -9 9 -17Q8 -21 2 -20Z', c),
    hold(k), k.line('M19 -10L17 -5M19 10L17 5', '#8fe3ff', 1.8)],
  // Del drago, a punte
  (k, c) => [...string(k, 6, 24), limbs(k, 'M3 -27L13 -22L18 -23L17 -16L24 -12L18 -9Q22 -4 20 0Q22 4 18 9L24 12L17 16L18 23L13 22L3 27L5 21Q15 11 12 0Q15 -11 5 -21Z', c),
    hold(k), k.disc(16.5, 0, 2.6, k.mat('blood'), 1.2)],
  // Delle stelle
  (k, c) => [...string(k, 7, 26), k.halo(5, -26, 7, c[0]), k.halo(5, 26, 7, c[0]),
    limbs(k, 'M5 -28Q27 -18 22 0Q27 18 5 28L5 23Q17 13 13 0Q17 -13 5 -23Z', c), hold(k),
    k.spark(5, -26, 5, '#fff6c8'), k.spark(5, 26, 5, '#fff6c8'), k.spark(22, 0, 3.5, '#fff')],
];
const BOW_RUNES = [[[17, -11], [17, 11]], [[17, -12], [17, 12]], [[17, -13], [17, 13]], [[17, -15], [17, 15]], [[18, -16], [18, 16]]];

export const bow = (k, o) => {
  const t = tierOf(o);
  const c = metal(o, ['#c98f52', '#7a4a20']);
  return centered(BOW_SIZES[t][1], [...BOWS[t](k, c), ...ornaments(k, o, { guard: [16.5, 0], runes: BOW_RUNES[t], pommel: [16.5, 0] })]);
};
