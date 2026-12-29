// Armi del Chierico: contundenti e cerimoniali, mai un bastone. Mazza, mazza flangiata, martello sacro, mazzafrusto
// incensiere, grande martello reliquiario alato. La fascia cambia testa e flange. Impugnatura in (9, 0), testa verso +x
import { weaponOf, LEATHER, BONE, PAPER, WOOD, join } from './materials.js';
import { cross, placed } from './forms.js';
import { centered, stone, twin } from './weaponsMelee.js';

export const MACE_SIZES = [[44, 26], [46, 28], [48, 32], [60, 38], [54, 44]];

const shaft = (k, f, to) => [
  k.solid(`M4 -1.8H${to}V1.8H4Z`, f.wood, { w: 0.9 }), k.solid('M5.5 -2.4H13.5V2.4H5.5Z', LEATHER, { w: 0.9, rim: 0 }), k.line('M7.5 -2L8.5 2M10.5 -2L11.5 2', LEATHER[2], 0.8),
  f.b >= 3 ? k.solid('M0.8 0L4 -3.2L6 0L4 3.2Z', f.metal, { w: 0.9 }) : k.ball(3.6, 0, 2.1, f.b ? f.metal : WOOD),
  f.r >= 1 && k.trim('M16.5 -2V2', f.trim, 1.3),
];
const window = (k, f, x, y, s = 1) => [k.ball(x, y, 3.4 * s, f.r >= 1 ? f.trim : f.metal, 0.9), stone(k, f, x, y, s)];

const CLUBS = [
  // Clava nodosa
  (k) => [k.solid('M24 -3Q27 -7.5 32 -6.5L34 -8.5L36.5 -6.8Q42 -6 42 0Q42 5.5 37 6.8L34 8L32 6.2Q27 6.8 24 3Z', WOOD), k.ring(33, -1, 2, 2.6, WOOD, 0.8), k.line('M38 2Q39.5 0 38.5 -3', WOOD[2], 0.9)],
  (k, f) => [k.solid('M25 -3Q27 -8 33 -8H39Q42.5 -6.5 42.5 0Q42.5 6.5 39 8H33Q27 8 25 3Z', f.wood), k.trim('M30.5 -7V7M38 -7.6V7.6', f.metal, 2.4)],
  (k, f) => [k.solid('M26 -4L29 -8.5H40L43 -5V5L40 8.5H29L26 4Z', f.metal), [[31, -8.5], [36, -8.5], [31, 8.5], [36, 8.5]].map(([x, y]) => k.solid(`M${x - 1.8} ${y * 0.9}L${x + 1.8} ${y * 0.9}L${x} ${y * 1.35}Z`, f.metal, { w: 0.8 })), k.line('M29 -3H40M29 3H40', f.metal[2], 1)],
  (k, f) => [twin(k, 'M26 -1L29 -9L35 -11L41 -6L43 -1Z', f.metal), k.rune('M28 0H42M32 -7L35 -4L38 -7M32 7L35 4L38 7', f.light, 1.1)],
  (k, f) => [k.solid('M25 -3Q28 -8.5 35 -8.5Q43 -7.5 43 0Q43 7.5 35 8.5Q28 8.5 25 3Z', f.metal), [[28, -7], [33, -8.5], [38.5, -7.5]].map(([x, y]) => twin(k, `M${x - 1.6} ${y}L${x + 0.5} ${y - 4.5}L${x + 2} ${y}Z`, BONE, { w: 0.8, rim: 0, core: 0 })), k.line('M29 -3Q35 -5.5 41 -3M29 3Q35 5.5 41 3', f.metal[2], 1.1)],
];
// Flange: quante e come sono tagliate
const FLANGES = [
  (k, f) => twin(k, 'M27 -2L30 -8H38L41 -2Z', f.metal),
  (k, f) => [twin(k, 'M27 -2L29 -10L33 -6.5L36 -11L39.5 -6L43 -2Z', f.metal)],
  (k, f) => [twin(k, 'M26 -2L27 -9Q29.5 -12 32 -9L32 -2ZM32.5 -2L32.5 -10.5Q35.3 -13.5 38 -10.5L38 -2ZM38.5 -2L38.5 -9Q41.5 -11 44 -7L43 -2Z', f.metal), k.solid('M43 -2.5L47 0L43 2.5Z', f.metal, { w: 0.8 })],
  (k, f) => [twin(k, 'M27 -2L27 -7L30.5 -11L31.5 -2ZM32.5 -2L33 -10L36 -14L38 -10L38 -2ZM39 -2L40 -11L43.5 -7L43.5 -2Z', f.metal), k.rune('M29.5 -5V5M35.5 -8V8M41.3 -5V5', f.light, 1)],
  (k, f) => [twin(k, 'M27 -2Q23 -9 28 -13.5Q28.5 -8.5 33 -7.5Q32.5 -12.5 38 -13Q37 -8 43.5 -7.5L42 -2Z', f.metal), k.solid('M41 -2.5L46 0L41 2.5Z', BONE, { w: 0.8 })],
];
// Martelli: blocco da un lato, contrappeso o becco dall'altro
const HAMMERS = [
  (k, f) => [k.solid('M29.5 -10H40.5V9H29.5Z', f.wood), k.trim('M29.5 -6.5H40.5M29.5 5.5H40.5', f.metal, 1.8)],
  (k, f) => [k.solid('M29.5 -4L28 -13H42L40.5 -4V5L38 7L35 12L32 7L29.5 5Z', f.metal), k.line('M29 -9.5H41', f.metal[2], 1)],
  (k, f) => [k.solid('M28 -14.5H42.5L41 -10.5L42.5 -7L40 -4V4L42.5 7L41 10.5L42.5 14.5H28L29.5 10.5L28 7L30.5 4V-4L28 -7L29.5 -10.5Z', f.metal), k.line('M30 -11H41M30 11H41', f.metal[2], 1.2), k.solid('M40 -3L46.5 0L40 3Z', f.metal, { w: 0.9 })],
  (k, f) => [k.solid('M28 -14L35 -15.5L43 -13L42 -8H29ZM30 -7L41 -7L40 7L43 13L35 15.5L28 13L30.5 7Z', f.metal), k.rune('M30 -10.5H41.5M31.5 10.5H40.5', f.light, 1.2)],
  (k, f) => [k.solid('M29 -4L26 -14.5L31.5 -12L35 -15.5L38.5 -12L44.5 -14.5L41 -4V4Q44 11 38 15.5Q37 9 29 4Z', f.metal), k.solid('M40 -3L47 0L40 3Z', BONE, { w: 0.9 }), k.line('M32 -9L35 -6L38.5 -9', f.metal[2], 1.2)],
];
// Mazzafrusto: gli anelli della catena, poi il turibolo
const chain = (k, f) => [[33.5, -0.5, 2.4, 1.5], [36.6, 0.6, 1.5, 1.9], [39.6, 1.8, 2.4, 1.6]].map(([x, y, rx, ry]) => k.ring(x, y, rx, ry, f.b ? f.metal : ['#ccd1d8', '#838a95', '#3b4049'], 0.9));
const CENSERS = [
  (k, f) => k.ball(43.5, 5, 6.5, f.wood),
  (k, f) => [k.ball(43.5, 5, 7, f.metal), [[43.5, -4.5], [52.5, 5], [43.5, 14.5], [34.5, 5]].map(([x, y]) => k.dot(43.5 + (x - 43.5) * 0.82, 5 + (y - 5) * 0.82, 1.6, f.metal[0]))],
  (k, f) => [k.solid('M43.5 -5.5L46 -1L51 -2.5L49.5 2.5L53 5L49.5 7.5L51 12.5L46 11L43.5 15.5L41 11L36 12.5L37.5 7.5L34 5L37.5 2.5L36 -2.5L41 -1Z', f.metal)],
  (k, f) => [k.glow(43.5, 5, 10, f.light, 0.55), k.solid('M36.5 1Q43.5 -6.5 50.5 1L51.5 10Q43.5 18 35.5 10Z', f.metal), k.flat('M38.5 3.5H41V10H38.5ZM42.3 3.5H44.8V11H42.3ZM46 3.5H48.5V10H46Z', f.light, 0.95)],
  (k, f) => [k.glow(43.5, 5, 10, f.light, 0.5), k.solid('M38 0L36 -5.5L42 -1.5L46 -7L47 -1L53.5 -1.5L50.5 4L53 9.5L47.5 10.5L44.5 16L41 11.5L34.5 13L37 6.5L33 2.5Z', f.metal), k.ball(43.5, 4.8, 4.8, [f.light, '#d9731f', '#5a1a08'], 1)],
];
// Grandi reliquiari: teca centrale, ali d'oro, testa sempre più monumentale
const wings = (k, f, s) => twin(k, `M32 -6L${26 - s} ${-13 - s}L${30 - s} ${-13.5 - s}L${29 - s * 0.5} ${-17 - s}L34 ${-14.5 - s}L36 -7Z`, f.trim, { w: 1 });
const RELICS = [
  (k, f) => [k.solid('M29 -11H43V11H29Z', f.wood), k.trim('M29 -7.5H43M29 7.5H43', f.trim, 1.6)],
  (k, f) => [wings(k, f, 0), k.solid('M29 -12L36 -14.5L43 -12V12L36 14.5L29 12Z', f.metal), k.line('M29.5 -7.5H42.5M29.5 7.5H42.5', f.metal[2], 1.2)],
  (k, f) => [wings(k, f, 1), k.solid('M27.5 -15H45L43 -8.5V8.5L45 15H27.5L30 8.5V-8.5Z', f.metal), k.trim('M29 -11H43.8M29 11H43.8', f.trim, 1.4), k.solid('M43 -4L51 0L43 4Z', f.metal, { w: 1 })],
  (k, f) => [wings(k, f, 2), k.solid('M28 -16L36 -18.5L45 -15L43 -9H30ZM30 -8H43V8H30ZM30 9H43L45 15L36 18.5L28 16Z', f.metal), k.rune('M31 -12.5H42.5M31 12.5H42.5', f.light, 1.3), k.solid('M44 -3.5L52 0L44 3.5Z', PAPER, { w: 0.9 })],
  (k, f) => [twin(k, 'M31 -7Q24.5 -8 23 -15.5Q28 -14.5 30 -12Q30.5 -16 33.5 -17.5Q36 -12 36.5 -7Z', PAPER), k.solid('M29 -8L31 -14.5L35 -12L38 -17.5L41 -12L46.5 -13L44 -7V7L46.5 13L41 12L38 17.5L35 12L31 14.5L29 8Z', f.metal), k.solid('M44 -4L53 0L44 4Z', BONE, { w: 0.9 }), k.line('M32 -8L37 -5.5L42 -8M32 8L37 5.5L42 8', f.light, 1.3)],
];
// Dove poggia la gemma, e quanto è lunga l'asta
const KINDS = [[CLUBS, 26, 34.5, 0.6], [FLANGES, 30, 35, 0.9], [HAMMERS, 31, 35.3, 1], [CENSERS, 30, 48, 1.15], [RELICS, 32, 36.5, 1.35]];

export const mace = (k, o) => {
  const f = weaponOf(o, 'cleric');
  const [heads, to, x, s] = KINDS[f.r];
  const y = f.r === 3 ? 4 : 0;
  return centered(MACE_SIZES[f.r][1], [
    o.solo && f.r >= 3 && k.glow(x, y, 15, f.glow, 0.35), shaft(k, f, to), f.r === 3 && [chain(k, f), k.solid('M27 -3H31.5V3H27Z', f.trim, { w: 0.9 })],
    f.r === 3 ? placed(heads[f.b](k, f), x - 43.5 * 1.2, y - 5 * 1.2, 1.2) : heads[f.b](k, f),
    f.r >= 1 || f.accent ? window(k, f, x, y, s) : '',
    // La croce del martello sacro
    f.r === 2 && k.flat(cross(35.3, -9.8, 2), f.trim[0]),
    f.r === 4 && k.trim('M36.5 -9.5V-6.5M36.5 9.5V6.5M30.5 0H31.5M41.5 0H43', f.trim, 1.4),
  ]);
};
