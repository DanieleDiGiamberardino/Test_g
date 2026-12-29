// Archivista Sepolto (Cripta) e Oracolo dell'Eclissi (Volta): il sapere sottoterra e il sapere nel cielo
import { arm, hand, join, taper, poly, BONE, DARK_LEATHER, LEATHER, WOOD, NIGHT } from '../foes/palette.js';
import { IRON, round, tone } from '../mobKit.js';
import { HALL, fissure } from './bossKit.js';

const PAGE = ['#fffaea', '#dccba0', '#7d6a42'];
const GRAVE = ['#c8d3e6', '#7787a5', '#333e58'];
const writing = (k, lines) => k.line(lines, '#6b5a3a', 0.6, 0.8);

// Scheletrico, altissimo, barba di pergamena, tomo incatenato e lanterna d'anime
export const archivist = (c) => ({
  rig: 'robe', size: HALL, peak: -6, light: c.light, pivots: { cape: [27, 25], armB: [23, 28], torso: [32, 52], head: [33, 24], armF: [41, 29], pads: [32, 38] },
  points: { crest: [33, 2], head: [33, 12], chest: [32, 36], shoulders: [[20, 26], [43, 26]], back: [14, 32], focus: [57, 14] },
  parts: {
    // Rotoli sulla schiena
    cape: (k) => join([
      ...[[24, 34, 6, 9], [22, 38, 2, 18], [26, 32, 13, 4]].map(([x, y, tx, ty]) => join([k.solid(taper(x, y, tx, ty, 3.300, 3.300), PAGE), k.solid(round(tx, ty, 2.500, 2.300), PAGE, { w: 0.8 }), k.line(`M${tx - 1} ${ty}Q${tx} ${ty - 1.200} ${tx + 1} ${ty}`, PAGE[2], 0.7), k.trim(`M${(x + tx) / 2 - 2.800} ${(y + ty) / 2 + 1}L${(x + tx) / 2 + 2.600} ${(y + ty) / 2 + 2.500}`, c.d, 1.200)])),
      k.solid('M27 22Q13 28 10 44L5 55L12 53L15 57.500L22 52L33 40Z', c.d), k.line('M20 31L12 51M26 34L20 49', c.d[2], 1, 0.8),
    ]),
    // Il tomo: aperto, retto dalla mano lontana e chiuso da catene
    armB: (k) => join([
      k.solid('M-3 36L9 33.500L21 37.500L20.500 51L9 47.500L-2.500 50Z', LEATHER), k.solid('M-1 35.500Q5 32.500 9.500 35V47Q4.500 45 -0.500 48Z', PAGE, { w: 0.8 }), k.solid('M9.500 35Q15 33 19.500 36.800L19 49Q14 45.500 9.500 47Z', PAGE, { w: 0.8 }),
      writing(k, 'M1 38Q4 36.500 7.500 37.500M1.200 40.500Q4 39 7.500 40M1.500 43Q4 41.800 7.500 42.500M12 38Q15 37 17.500 39M12 40.700Q15 39.700 17.500 41.700'), k.glow(9, 40, 11, c.light, 0.4), k.rune('M14 42.500L16 45L13 45.500Z', c.light, 0.7),
      k.trim('M-2.500 42.500Q-6 49 -1 54Q4 58 11 53', IRON, 1.100), k.trim('M20.500 44Q24 50 19 54', IRON, 1.100), k.ball(11, 53, 1.500, IRON, 0.7),
      k.solid('M20 26Q28 25 28 32L21 43L14 47.500L11.500 41.500Z', c.m), k.trim('M12 42.500L14.500 47L20.500 43.500', c.a, 0.8), hand(k, [13, 45.500], GRAVE, 2.300), k.line('M11 45L9 46.500M11.500 47L10 49M13.500 48L13 50', GRAVE[1], 1),
    ]),
    torso: (k) => join([
      k.solid('M22 26Q32 20.500 42 26L43 40L49 56.500L42.500 54.500L39 58L33 54L27 58L23 54L15 56.500L21 40Z', c.m), k.line('M24 44L20 54M40 44L43 53.500M36 46L37 54', c.m[2], 1, 0.8), k.line('M22.500 40L17.500 54', c.m[0], 0.7, 0.7), k.trim('M15.500 55.500L23 53L27 57L33 53L39 57L42.500 53.500L48 55.500', c.a, 0.6),
      k.solid('M28 25H37.500L39 52L33 56.500L27 52Z', c.d, { w: 0.9 }), k.trim('M28 27L27.300 51.500M37.300 27L38.700 51.500', c.a, 0.6), k.rune('M33 43V52M30.500 45.500H35.500M31 49.500L33 51.500L35 49.500', c.light, 0.7),
      k.solid('M20.500 37.500Q32 42 43.500 37.500V41Q32 45.500 20.500 41Z', DARK_LEATHER), k.trim('M24 41Q26 48 31 43', IRON, 0.8), ...[[36.500, 43.500], [40, 43]].map(([x, y]) => k.solid(`M${x - 0.8} ${y}H${x + 0.8}V${y + 5.500}H${x + 2.200}V${y + 7}H${x - 0.8}Z`, IRON, { w: 0.6 })),
      k.solid('M21 27Q32 19 43 27L40 32.500L33 30L25 32.500Z', c.m), k.trim('M22 28L25.300 31.800L33 29.300L39.800 31.800L42 28', c.a, 0.8),
    ]),
    head: (k) => join([
      // Cappuccio a tiara, teschio e barba di pergamena
      k.solid('M22 20C20 10 24 6 27 -1L33 -5.500L39 -1C42 5 46 9 45 20L42 27L34 30L25 27Z', c.m), k.solid('M29 -1.500L33 -5.500L37 -1.500L38 7H28.500Z', c.d, { w: 0.8 }), k.trim('M28 7.500Q33 5 39 7.500', c.a, 0.9), k.gem(33.300, 2.500, 2, c.a),
      k.flat('M25.500 11Q34 5 42.500 11Q45 18 41 24Q34 28 28 24Q23.500 18 25.500 11Z', '#060a16'), k.solid('M28.500 13C29 8.500 41 8.500 41.500 14Q42 18.500 39.500 20L38.500 23.500H31.500L30.800 20Q28 18 28.500 13Z', GRAVE, { w: 0.9 }),
      k.flat('M30.500 14Q33 12.500 34.500 15.500Q33 18 31 17ZM37 15.500Q38.500 12.500 41 14Q41 17 38.500 17.800Z', '#060a16'), k.glow(33, 15.500, 4, c.light, 0.9), k.glow(39, 15.500, 4, c.light, 0.9), k.dot(33, 15.500, 1, '#f0fbff'), k.dot(39, 15.500, 1, '#f0fbff'), k.flat('M36 18.500L37 20.500H35Z', '#060a16'), k.line('M33 21.500V23.300M35 21.700V23.500M37 21.500V23.300', '#1a2236', 0.7),
      k.solid('M31 23.500H40L40.500 32Q42 38 39 45L36.500 42L34 46L32 41.500Q30 33 31 23.500Z', PAGE), writing(k, 'M32.500 27H38.500M32.700 30H38.800M33 33H39M33.500 36H39M34 39H38.500'), k.trim('M31 25H40', c.gold, 0.8),
    ]),
    armF: (k) => join([
      k.solid(taper(50, 57, 53, 6, 1.400, 1.200), WOOD), k.trim('M50.300 46L52.800 46.300M51.500 28L54 28.300', c.gold, 1), k.trim('M53 6Q53 -1 58.500 1Q61 2.500 58 6.500', IRON, 1.300),
      k.glow(57.500, 14, 15, c.light, 0.7), k.solid(poly([[53, 9], [62, 9], [63.500, 19], [51.500, 19]]), IRON), k.flat('M54 10.500H61L62 17.800H53Z', '#eafaff'), k.solid('M57.500 9.800Q61 13 59.500 16.500Q57.500 18.800 55.500 16.500Q54.500 13 57.500 9.800Z', c.a, { w: 0.6 }), k.line('M57.500 9V19', IRON[2], 0.9), k.solid('M51 19H64L62 22H53ZM52.500 9L57.500 5L62.500 9Z', IRON, { w: 0.9 }),
      k.solid('M38 26.500Q44 25 47 30L54 33.500L53 41.500L48.500 46L45.500 41Q39 37.500 38 33Z', c.m), k.trim('M53.300 34L52.300 41L48.500 45', c.a, 0.8), hand(k, [52.500, 36.500], GRAVE, 2.500), k.line('M54 35L55.500 36M54 37L55.300 38', GRAVE[1], 1),
    ]),
    wound: fissure(32, 36, c.light, 'M32 35L27 32L23 35M32 35L37 33L41 36M32 35L30 41L25 45M32 41L36 46'),
  },
});

const SUN = ['#fff0c4', '#e6b15c', '#7a4a14'];
const eye = (k, x, y, r, c, tall = 1) => join([
  k.solid(`M${x - r} ${y}Q${x} ${y - r * 1.300 * tall} ${x + r} ${y}Q${x} ${y + r * 1.300 * tall} ${x - r} ${y}Z`, ['#ffffff', '#e4dcff', '#8f80c4'], { w: 0.8 }), k.dot(x + r * 0.15, y, r * 0.42, c.m[1]), k.dot(x + r * 0.15, y, r * 0.2, '#0b0418'), k.dot(x - r * 0.1, y - r * 0.2, r * 0.13, '#ffffff'),
]);

// Sospeso, senza gambe: sole nero alle spalle, tre occhi, mani staccate dal corpo
export const oracle = (c) => ({
  rig: 'float', size: HALL, peak: -9, light: '#ffd9a0', pivots: { cape: [33, 17], tail: [32, 44], armB: [12, 34], torso: [32, 34], head: [33, 24], armF: [54, 33], pads: [32, 38] },
  points: { crest: [33, 3], head: [33, 14], chest: [32, 36], shoulders: [[22, 28], [43, 28]], back: [18, 32], focus: [58, 25] },
  parts: {
    // Eclissi: disco nero, corona di raggi
    cape: (k) => join([
      k.glow(33, 17, 30, '#ffce8a', 0.45), k.solid(poly(Array.from({ length: 32 }, (_, i) => { const a = (i * Math.PI) / 16; const r = i % 2 ? 18.500 : i % 4 ? 22 : 26; return [33 + Math.cos(a) * r, 17 + Math.sin(a) * r]; })), SUN), k.solid(round(33, 17, 17.500), ['#4a3478', '#150a2c', '#05020c']),
      k.ring(33, 17, 14.500, 14.500, SUN, 0.8), k.line('M20 11Q24 3 33 1', '#ffffff', 1, 0.8), ...[[21, 25], [45, 25], [33, 31.500]].map(([x, y]) => k.dot(x, y, 0.7, '#ffe6bd')),
    ]),
    // Strascico di veli al posto delle gambe
    tail: (k) => join([
      k.solid('M22 36Q32 41 43 36L46 46L41 52L42 60L35 54L32 63L28 54L20 60L22 51L17 47Z', c.d), k.solid('M25 38Q32 42 40 38L41 47L36.500 50L34 58L30.500 50L25 54L26 47Z', c.m), k.line('M29 43L30 49M36 43L35.500 49', c.m[2], 1, 0.8), k.rune('M20.500 59L23 51.500M41.500 59L40 52M32 62L33 55', '#ffd9a0', 0.6),
    ]),
    armB: (k) => join([k.glow(10, 28, 10, c.light, 0.5), k.ball(10, 27, 4.200, ['#ffffff', '#a78bfa', '#3b1a80'], 0.9), k.solid('M7 40Q5 34 9 32.500L15 33.500Q18 37 15 42L10 45Z', c.d), k.trim('M7.500 40.500L15 41.500', SUN, 1), k.line('M8 34L6.500 30.500M11 33L10.500 30M14 33.500L15 30.500', '#c9bdf0', 1.700)]),
    torso: (k) => join([
      k.solid('M20 28Q32 20.500 45 28L43 42Q32 48 21.500 42Z', c.m), k.solid('M27 25H39L41 45L33 50L25 45Z', c.d, { w: 0.9 }), k.trim('M27 26L25.500 44.500L33 49L40.500 44.500L39 26', SUN, 0.7),
      k.solid('M15 32Q16 23 28 22L25 34L19 38Z', c.m), k.solid('M50 32Q49 23 38 22L41 34L46.500 38Z', c.m), k.trim('M15.500 32.500L19.300 37L24.500 33.500M49.500 32.500L46 37L41.300 33.500', SUN, 0.9), k.line('M18 29Q20 25.500 25 24.500', c.m[0], 0.8, 0.8),
      k.glow(33, 37, 10, '#ffd9a0', 0.6), eye(k, 33, 37, 5, c, 0.8), k.line('M33 42V46M29.500 42L28.500 45M36.500 42L37.500 45', SUN[1], 0.8),
    ]),
    head: (k) => join([
      k.solid('M22 18C21 6 27 1 33.500 1C40 1 46 6 45 18Q44 26 41.500 30L37.500 27L34 33L30 27L25.500 30Q23 25 22 18Z', c.m), k.line('M25 9Q28 4 33 3.500', c.m[0], 0.8, 0.8), k.line('M25 21L26.500 27M42 21L41 27M34 25V31', c.m[2], 0.9, 0.8),
      k.solid('M24 14Q34 7 43.500 14L42.500 23Q34 28 25.500 23Z', NIGHT, { w: 0.9 }), k.trim('M24 14Q34 7 43.500 14', SUN, 0.9), k.glow(35, 17, 10, c.light, 0.5), eye(k, 30, 18, 3.300, c), eye(k, 39, 18, 3.300, c), eye(k, 34.300, 9, 2.700, c, 1.200),
      k.solid('M26 5L24 -2L29.500 2ZM41 5L43.500 -2L37.500 2ZM31.500 1.500L33.700 -6L36 1.500Z', SUN, { w: 0.8 }),
    ]),
    armF: (k) => join([k.glow(58, 24, 14, '#ffd9a0', 0.6), k.solid(round(58, 24, 6), ['#4a3478', '#150a2c', '#05020c'], { w: 0.9 }), k.ring(58, 24, 6.500, 6.500, SUN, 1), k.solid('M49 40Q47 33 52 31.500L58 33Q61 37 57.500 41.500L52.500 44Z', c.m), k.trim('M49.500 40.500L57 41', SUN, 1), k.line('M52 32.500L51.500 29M55 32L55.500 28.500M57.500 33L60 30', '#c9bdf0', 1.700)]),
    wound: fissure(33, 33, '#ffd9a0', 'M33 32L28 29L23 31M33 32L38 29L43 32M29 41L24 41M37 41L42 40'),
  },
});
