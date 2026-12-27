// Spade del Guerriero e mazze del Chierico: una sagoma per rarità. Coordinate attorno a y = 0 nell'impugnatura
import { RARITY_ORDER } from '../../../../data/items.js';
import { metal, gemOf, ornaments } from './weaponParts.js';

const centered = (h, parts) => `<g transform="translate(0 ${h / 2})">${parts.join('')}</g>`;
export const SWORD_SIZES = [[40, 20], [42, 20], [46, 22], [52, 26], [48, 36]];
export const MACE_SIZES = [[44, 28], [44, 28], [46, 28], [50, 32], [50, 32]];
const tierOf = (o) => Math.max(0, RARITY_ORDER.indexOf(o.weapon));

const grip = (k) => [k.path('M5 -2.2H13V2.2H5Z', k.mat('leather'), 2), k.disc(4, 0, 2.8, k.mat('gold'), 2)];

const SWORDS = [
  // Spada corta
  (k, c) => [...grip(k), k.cel('M15 -4.5H33L39 0L33 4.5H15Z', c, { drop: 2.5 }), k.line('M17 0H32', '#14141c', 1, 0.45),
    k.path('M12.5 -8H16.5V8H12.5Z', k.mat('gold'), 2)],
  // Spada d'acciaio a guardia curva
  (k, c) => [...grip(k), k.cel('M16 -4H36L42 0L36 4H16Z', c, { drop: 2.5 }), k.line('M18 0H35', '#14141c', 1.4, 0.5),
    k.path('M12 -9Q19 -5 17 0Q19 5 12 9Q14 0 12 -9Z', k.mat('steel'), 1.8)],
  // Lama runica seghettata
  (k, c) => [...grip(k), k.cel('M16 -5.5L27 -5.5L30 -3L33 -5.5H40L46 0L40 5.5H33L30 3L27 5.5H16Z', c, { drop: 2.5 }),
    k.line('M19 0H40', '#8fe3ff', 1.8), k.path('M11 -10L17 -7V7L11 10L13 0Z', k.mat('bronze'), 1.8)],
  // Spadone
  (k, c) => [...grip(k), k.cel('M16 -8H42L52 0L42 8H16L19 0Z', c, { drop: 3 }), k.line('M22 0H45', '#14141c', 2.4, 0.5),
    k.path('M10 -12H18L15 -5V5L18 12H10L13 0Z', k.mat('gold'), 2)],
  // Ascia-falce
  (k, c) => [k.path('M3 -2H40V2H3Z', k.mat('wood'), 2), k.disc(3.5, 0, 2.8, k.mat('gold'), 2),
    k.cel('M31 -2C32 -15 44 -19 48 -13C41 -14 39 -8 40 -2Z', c, { drop: 2.5 }),
    k.cel('M30 2H40C47 5 47 14 38 17C41 11 36 9 30 10Z', c, { drop: 2.5 }),
    k.path('M39 -2L47 0L39 2Z', k.mat('steel'), 1.4), k.disc(35, 0, 3.4, k.mat('gold'), 1.6)],
];

const GUARDS = [[14.5, 0], [14.5, 0], [14.5, 0], [14.5, 0], [35, 0]];
const RUNES = [[[22, 0], [29, 0]], [[23, 0], [31, 0]], [[24, 0], [36, 0]], [[27, 0], [37, 0]], [[42, -13], [38, 12]]];

export const sword = (k, o) => {
  const t = tierOf(o);
  const c = metal(o, ['#eef3fa', '#8d9ab1']);
  return centered(SWORD_SIZES[t][1], [...SWORDS[t](k, c), ...ornaments(k, o, { guard: GUARDS[t], runes: RUNES[t], pommel: [4, 0] })]);
};

const shaft = (k, to = 30) => [
  k.path(`M3 -2.2H${to}V2.2H3Z`, k.mat('wood'), 2),
  k.path('M6 -3H14V3H6Z', k.mat('leather'), 1.6),
  k.disc(3.5, 0, 2.6, k.mat('gold'), 1.8),
];

const MACES = [
  // Mazza di legno
  (k, c) => [...shaft(k), k.cel('M27 -10H39Q42 -9 42 -6V6Q42 9 39 10H27Z', c), k.path('M31 -11H35.5V11H31Z', k.mat('steel'), 1.8),
    k.disc(33.2, 0, 2.6, k.mat('ice'), 1.4)],
  // Mazza ferrata
  (k, c) => [...shaft(k), k.path('M28 -7L22 -12L30 -10L33 -14L37 -10L44 -12L40 -6L44 0L40 6L44 12L37 10L33 14L30 10L22 12L28 7Z', k.mat('steel'), 1.6),
    k.cel('M26 0A8 8 0 1 1 26 0.1Z', c, { drop: 2 })],
  // Scettro benedetto a croce
  (k, c) => [...shaft(k, 34), k.cel('M29 -4H34V-12H40V-4H45V4H40V12H34V4H29Z', c), k.disc(37, 0, 3.4, k.mat('gold'), 1.4)],
  // Scettro del drago
  (k, c) => [...shaft(k, 34), k.cel('M30 -6C34 -16 46 -15 49 -8L42 -7L47 -2L40 -1V1L47 2L42 7L49 8C46 15 34 16 30 6Z', c, { drop: 2.5 }),
    k.disc(36, 0, 4.2, k.mat('blood'), 1.6)],
  // Aspersorio incensiere
  (k, c) => [...shaft(k, 28), k.line('M28 0Q33 -9 38 -2', '#c9d3e2', 2), k.line('M28 0Q33 9 38 2', '#c9d3e2', 2),
    k.halo(40, 0, 11, '#ffdf6b'), k.cel('M33 0A8 9 0 1 1 33 0.1Z', c, { drop: 2.5 }), k.line('M36 -5V5M41 -8V8M45 -5V5', '#14141c', 1.4, 0.7),
    k.spark(48, -10, 3, '#fff3b0'), k.path('M38 -11H44L41 -15Z', k.mat('gold'), 1.2)],
];

const HEADS = [[[33, -6], [39, 6]], [[30, -4], [36, 4]], [[37, -8], [37, 8]], [[36, -10], [36, 10]], [[38, -3], [44, 3]]];

export const mace = (k, o) => {
  const t = tierOf(o);
  const c = gemOf({ ...o, accent: null }, ['#ffe89a', '#b8821c']);
  return centered(MACE_SIZES[t][1], [...MACES[t](k, c), ...ornaments(k, o, { guard: [23, 0], runes: HEADS[t], pommel: [15, 0] })]);
};
