// Colossi: Bruto dei Ghiacci (pelliccia, tronco d'albero) e Golem di Basalto (lastre e vene di lava)
import { join, poly, taper, hand, BONE, WOOD, DARK_LEATHER } from './palette.js';
import { FUR, tone } from '../mobKit.js';

const PIVOTS = { cape: [30, 24], legB: [24, 42], legF: [40, 42], torso: [32, 42], head: [37, 20], armF: [48, 26], armB: [16, 26], pads: [32, 42] };

export const brute = (c) => {
  const ice = tone(c.light, 0.6, -0.5);
  const fur = c.isVoid ? c.d : FUR;
  return {
    rig: 'brute', size: 0.88, aim: 0.4, waist: [32, 44], pivots: PIVOTS,
    points: { crest: [38, -1], head: [38, 9], chest: [33, 35], shoulders: [[14, 20], [50, 20]], back: [14, 26], focus: [57, 47] },
    parts: {
      cape: (k) => join([k.solid('M8 27L4 8L14 17L15 0L24 13L30 3L34 18L34 34L12 38Z', ice), k.line('M9 14L14 26M17 6L21 22M29 8L28 22', ice[0], 1.100, 0.9)]),
      legB: (k) => join([k.solid('M15 40Q24 36 32 41L31 50L33 53V56H15Q14 52 17 49Z', c.m), k.line('M18.500 53V56M22 53V56', '#eef7ff', 1.300)]),
      legF: (k) => join([k.solid('M32 41Q41 36 49 41L47 49L52 53V56H34Q33 52 34 49Z', c.m), k.line('M42 53V56M46 53V56M49.500 53.500V56', '#eef7ff', 1.300)]),
      armB: (k) => join([
        k.solid(taper(15, 25, 7, 38, 7.500, 6), c.m), k.solid(taper(7, 38, 7, 47, 6.500, 7), c.m), k.line('M2 41L5 43M1.500 45L5 46.500', c.m[2], 1.200), k.trim('M1 39Q7 43 13.500 39', DARK_LEATHER, 2.400), k.line('M2 51.500V54M6 53V56M10 52.500V55', '#eef7ff', 1.500),
      ]),
      torso: (k) => join([
        k.solid('M11 27Q12 12 32 11.500Q52 12 54 27Q53 40 48 46Q33 52 16 46Q11 38 11 27Z', c.m), k.solid('M22 25Q34 20.500 45 26Q47 38 41 44Q33 47.500 25 44Q19 36 22 25Z', tone('#c5dbe8', 0.5, -0.42), { w: 0 }),
        k.line('M33 26V43M25.500 33Q33 36 42 33M26.500 38.500Q33 41 41 38.500', c.m[2], 1.200, 0.6),
        k.solid('M14 42Q33 50 51 42L52 47L46 46.500L45 54L38.500 48.500L33 56L27.500 49L20 54L20 47L13 47Z', fur), k.trim('M14.500 42.500Q33 50 51 42.500', DARK_LEATHER, 2.600), k.solid('M29 43.500Q33 41 37 43.500L36 51H30.500Z', BONE, { w: 0.9 }), k.dot(31.700, 46.500, 1, '#1a1210'), k.dot(34.800, 46.500, 1, '#1a1210'),
      ]),
      head: (k) => join([
        k.solid('M27 13Q14 12 14 -2Q19 5 28 5ZM45 11Q58 9 58 -5Q52 3 44 4Z', BONE), k.line('M17 5L20 3M20.500 8.500L23 5.500M54.500 3L52 0.500M51 7L49 4', BONE[2], 1.100),
        k.solid('M25 15C24 3 32 0 38 0.500C46 1 50 7 49 16Q48 25 38 26.500Q27 25 25 15Z', c.m), k.solid('M28 17L34 15.500L40 17L48.500 15.500L47 24L43 30L40.500 26L37 32L33.500 26.500L29.500 28.500Z', fur),
        k.solid('M26 10Q33 5 38.500 9.500Q43 6 49 10L48.500 13Q43 10.500 39 13.500Q33 10 26.500 14Z', c.d, { w: 0.8 }), k.glare('M31 13.500L37 15.300L32.500 16.500ZM47 13.500L41 15.300L45.500 16.500Z', 39, 15, '#a5ecff', 7),
        k.flat('M34 20Q39 18.500 45 20L44 23Q39 24.500 35 23Z', '#1c0d16'), k.solid('M34.500 23.500L35.500 17L38 22.500ZM43 22.500L45 16.500L46 22.500Z', BONE, { w: 0.6 }),
        k.solid('M27 5Q32 -3 40 -1.500Q47 -0.500 48.500 6Q38 1.500 27 5Z', fur, { w: 0.9 }),
      ]),
      armF: (k) => join([
        k.solid('M51 52L63 9L71 4L74 13L60 56Z', WOOD), k.solid('M61 13L55.500 9L64 5L66 -3L70 3.500L77 3L74.500 10L78 16L71 18Z', ice), k.line('M65 6L67 13M71.500 6L69.500 15', '#ffffff', 1), k.trim('M56 32L65.500 35', DARK_LEATHER, 2),
        k.solid(taper(49, 25, 57, 38, 7.500, 6), c.m), k.solid(taper(57, 38, 58, 46, 6.500, 6.800), c.m), k.trim('M51 39.500Q57 43 63.500 39', DARK_LEATHER, 2.400), k.line('M54 47H58M53.500 50H57.500', c.m[2], 1.500), k.line('M50 26L46.500 31', c.m[0], 1.200, 0.7),
      ]),
      pads: (k) => join([
        k.solid('M3 27L6 16L11 15L13 10L20 12L26 11L26 18L29 22L24 25L23 30L17 28L13 33L9 28Z', fur), k.line('M10 20L9 25M16 17L16 23M21 17L22 22', fur[2], 1.100, 0.7),
        k.solid('M37 21L41 17L41 11L47 12L54 10L56 15L61 17L62 27L57 28L54 32L49 28L43 30L42 25Z', fur), k.line('M46 16L45 22M51 15L52 22M57 19L57 24', fur[2], 1.100, 0.7),
      ]),
    },
  };
};

const rock = (k, mat, points, w = 1) => k.solid(poly(points), mat, { w });
const facet = (k, mat, d) => k.flat(d, mat[0], 0.32);

export const golem = (c) => ({
  rig: 'brute', size: 0.86, waist: [32, 44], pivots: { ...PIVOTS, head: [36, 17] },
  points: { crest: [38, -1], head: [37, 7], chest: [33, 32], shoulders: [[12, 17], [52, 17]], back: [13, 26], focus: [57, 48] },
  parts: {
    legB: (k) => join([rock(k, c.d, [[16, 40], [31, 40], [32, 49], [33, 56], [14, 56], [15, 48]]), k.vein('M20 45L24 48L22 52', c.light, 1)]),
    legF: (k) => join([rock(k, c.m, [[33, 40], [48, 40], [49, 48], [52, 56], [32, 56], [33, 48]]), facet(k, c.m, 'M34 42H42L40 48L34 49Z'), k.vein('M44 44L41 48L45 52', c.light, 1)]),
    armB: (k) => join([
      rock(k, c.d, [[10, 19], [20, 22], [18, 32], [8, 34], [4, 26]]), rock(k, c.d, [[5, 33], [15, 33], [17, 45], [11, 55], [-1, 54], [-4, 44], [-1, 36]]), k.vein('M3 38L7 42L4 47L9 51', c.light, 1.200), k.line('M-2 49L3 49.500M10 55L11 50', c.d[2], 1.300),
    ]),
    torso: (k) => join([
      k.glow(33, 32, 24, c.light, 0.35),
      rock(k, c.m, [[13, 15], [27, 9], [42, 9], [54, 16], [56, 29], [49, 38], [47, 44], [18, 44], [15, 37], [9, 28]], 1.100),
      facet(k, c.m, 'M15 17L27 11L30 19L18 24Z'), k.flat('M42 22L54 18L54 28L47 36Z', c.m[2], 0.5), k.flat('M20 38L46 38L45 43H20Z', c.m[2], 0.55),
      k.vein('M33 32L25 24L20 25L15 20M33 32L41 25L46 26L51 20M33 32L27 38L22 38M33 32L40 37L41 42M33 32L32 22L35 16', c.light, 1.500),
      k.glow(33, 32, 11, c.light, 0.9), rock(k, c.a, [[33, 25.500], [39, 30], [37, 37.500], [29, 37.500], [27, 30]], 0.9), k.flat('M33 28L36 31L33 35L30 31Z', '#fffbe0', 0.85),
    ]),
    head: (k) => join([
      rock(k, c.m, [[25, 7], [31, -1], [42, -2], [50, 5], [50, 15], [43, 21], [31, 21], [25, 16]]), facet(k, c.m, 'M27 8L32 1H39L36 7Z'), rock(k, c.d, [[25, 9], [38, 8], [51, 8], [50, 12], [38, 13], [26, 13]], 0.8),
      k.glare('M29 13L37 14.500L34 17.500L30 16ZM47.500 13L40 14.500L43 17.500L47 16Z', 38.500, 15, c.light, 9), k.vein('M44 0L42 4L45 7', c.light, 0.9), k.line('M33 19H44', c.m[2], 1.300),
    ]),
    armF: (k) => join([
      rock(k, c.m, [[45, 20], [56, 18], [62, 26], [59, 35], [48, 33]]), rock(k, c.m, [[49, 34], [61, 33], [67, 38], [69, 48], [64, 56], [51, 56], [46, 47]], 1.100), facet(k, c.m, 'M51 36L60 35L58 42L49 45Z'),
      k.vein('M59 38L55 43L60 47L57 52', c.light, 1.300), k.line('M52 55L53 50M58 56V51.500M64 54L62.500 50', c.m[2], 1.400),
    ]),
    pads: (k) => join([
      rock(k, c.m, [[1, 22], [4, 11], [11, 5], [21, 8], [25, 17], [19, 25], [8, 28]]), facet(k, c.m, 'M5 13L11 7L18 10L10 16Z'), rock(k, c.d, [[8, 9], [9, -3], [15, 7]], 0.8), rock(k, c.d, [[15, 9], [21, 0], [22, 11]], 0.8), k.vein('M8 21L13 17L17 19', c.light, 1.100),
      rock(k, c.m, [[41, 17], [45, 8], [55, 5], [64, 12], [66, 23], [58, 28], [47, 25]]), facet(k, c.m, 'M46 11L54 7L58 11L49 16Z'), rock(k, c.d, [[48, 9], [49, -2], [55, 7]], 0.8), rock(k, c.d, [[56, 7], [63, 0], [62, 11]], 0.8), k.vein('M50 20L55 17L60 20', c.light, 1.100),
    ]),
  },
});
