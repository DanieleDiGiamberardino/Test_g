// Archetipi: Cecchino (arma lunga orizzontale), Custode Scudiero (muro), Detonatore (botte e miccia), Artigliere (mortaio)
import { arm, hand, join, legs, poly, taper, BIPED, THIGH, LEATHER, DARK_LEATHER, HIDE, SKIN, WOOD } from './palette.js';
import { ratHead, ratLeg, ratTail, RAT_PIVOTS } from './beasts.js';

export const sniper = (c) => ({
  rig: 'biped', thigh: THIGH, aim: 0.06, pivots: BIPED,
  points: { crest: [35, -1], head: [34, 10], chest: [32, 35], shoulders: [[23, 27], [41, 27]], back: [20, 34], focus: [72, 27.5], standard: [22, 42, 4, 8] },
  parts: {
    cape: (k) => join([k.solid('M28 22Q16 26 14 40L10 54L17 51L21 55L27 48L34 30Z', c.m), k.line('M23 29L18 48M28 32L24 46', c.m[2], 1.100, 0.8), k.trim('M11 53L17 50L21 53.500', c.a, 0.9)]),
    armB: (k) => arm(k, [[25, 28], [33, 34], [44, 32]], c.d, LEATHER, 2.600),
    ...legs(['#5d4a55', '#33262f', '#150e13'], DARK_LEATHER, (k) => k.trim('M4.800 6Q8 7.200 11.400 6', LEATHER, 1)),
    torso: (k) => join([
      k.solid('M23.500 26Q32 21 40.500 26L41.500 38L45 49L38 47L34.500 52L30 47L25 51L20 48L23 38Z', c.m), k.line('M33 42V48M25 41L23 47M40 41L42 47', c.m[2], 1.200, 0.7),
      k.solid('M24 26L31 24L36 43L30 44L23.500 42Z', DARK_LEATHER, { w: 0.8 }), k.solid('M22.500 38Q32 42 42 38V41.500Q32 45.500 22.500 41.500Z', LEATHER), k.trim('M25 25L40 40', LEATHER, 2),
      ...[[28, 28.500], [31, 31.500], [34, 34.500]].map(([x, y]) => k.solid(taper(x, y, x + 1.700, y - 1.700, 0.9, 0.9), c.gold, { w: 0.5 })), k.solid('M23 40L28 41.500V47L23 46Z', LEATHER, { w: 0.8 }),
    ]),
    head: (k) => join([
      k.solid('M25.500 14Q26 8 35 8Q44 8 43.500 15Q42 24 35 25.500Q27 24 25.500 14Z', SKIN), k.solid('M25.500 17Q35 14.500 43.800 17.500Q43 25 36 28.500Q26.500 26 25.500 17Z', c.d), k.line('M29 21Q35 19.500 42 21', c.d[0], 0.8, 0.7),
      k.glare('M31 13L35 13.500L34 15L31 14.700Z', 33, 14, '#ffd9a8', 4), k.ring(40, 13.500, 3.200, 3.200, c.gold, 1), k.dot(40, 13.500, 2.300, '#b9f2ff'), k.dot(39.300, 12.700, 0.8, '#ffffff'),
      k.solid('M13 12.500Q22 6.500 34 6.500Q47 6.500 57 13Q46 11.500 35 12Q22 12 13 12.500Z', c.m), k.solid('M24 8.500Q24.500 -3 31 -2.500L36 -0.500L41 -2.500Q46 0 46.500 9Q35 6 24 8.500Z', c.m), k.trim('M24.500 7Q35 4 46 7.500', c.a, 1.600),
      k.solid('M26 5Q16 1 13 -8Q22 -7 29 3Z', c.a, { w: 0.8 }), k.line('M16 -5Q21 0 27 4', c.a[2], 0.8),
    ]),
    armF: (k) => join([
      k.solid('M27 30L34 28L45 29.500L45 34L36 34.500L28 38Z', WOOD), k.solid('M40 28.500L70 26L70 29L42 33Z', c.iron), k.line('M43 29.500L69 27.200', c.iron[0], 0.8),
      k.solid('M58 14Q68 20 66 27.500Q68 36 59 42Q63 34 61.500 27.500Q63 20 58 14Z', c.steel), k.line('M58.500 14.500L45 29.500L59.500 41.500', '#f1e6d0', 0.8), k.solid('M69 24.500L77 27.200L69 30.500L70.500 27.500Z', c.a, { w: 0.8 }),
      k.solid(taper(41, 25.500, 51, 24.700, 1.700, 1.900), c.gold, { w: 0.8 }), k.dot(52, 24.600, 1.200, '#b9f2ff'), k.solid('M38 33.500L41.500 33L40.500 39L37.500 38.500Z', WOOD, { w: 0.8 }),
      arm(k, [[40, 28], [36, 37], [39.500, 35]], c.m, LEATHER, 2.800), hand(k, [39.500, 35.300], DARK_LEATHER, 2.300),
    ]),
    pads: (k) => join([k.solid('M20 31Q19 23 32 21.500Q45 23 45 31L40 33L37 29L32 32L27 29L24 33.500Z', c.m), k.trim('M20.500 30.500L24 32.500L27 28.500L32 31L37 28.500L40 32L44.500 30.500', c.a, 0.9)]),
  },
});

export const shielder = (c) => ({
  rig: 'biped', thigh: THIGH, aim: 0.22, pivots: { ...BIPED, armB: [21, 27], armF: [43, 28], thighB: [27, 39], thighF: [38, 39] },
  points: { crest: [34, -3], head: [32, 9], chest: [30, 34], shoulders: [[18, 25], [44, 25]], back: [17, 30], focus: [48, 35], standard: [16, 44, -5, 6] },
  parts: {
    cape: (k) => join([k.solid('M24 24Q12 32 12 54L18 51L23 55L29 49L38 28Z', c.d), k.line('M20 33L17 49', c.d[2], 1.200, 0.8)]),
    armB: (k) => join([
      k.solid(taper(10, 48, 13, 10, 1.400, 1.200), WOOD), k.solid('M13.500 -2L18.500 6L15 11L10 11L8.500 6Z', c.steel), k.line('M13.500 0L13 9', c.steel[0], 1), k.solid('M8 10H18.500L16.500 14H9.500Z', c.gold, { w: 0.8 }), arm(k, [[21, 27], [14, 33], [12, 37]], c.steel, c.m, 3.600), hand(k, [11.500, 37.500], c.steel, 3),
    ]),
    thigh: (k) => join([k.solid('M3 3Q8 -0.500 13 3L11.500 12.600Q8 15 4.500 12.600Z', c.steel), k.line('M4 7Q8 9 12.500 7', c.steel[2], 1)]),
    shin: (k) => join([k.solid('M3.500 3Q8 0.500 12.500 3L11.700 8.800Q17 9.500 17 12.500H3Q2.500 8 3.500 3Z', c.steel), k.solid('M4 2.500L8 -1L12.500 2.500L8 6.500Z', c.m, { w: 0.8 }), k.line('M3.500 10.800H16.500', c.steel[2], 1)]),
    torso: (k) => join([
      k.solid('M19 25Q31 18 44 25L45 35L42 43Q31 47 21 43L18 35Z', c.steel), k.solid('M24 24Q31 21 39 24L40 44L36 52L31.500 48L27 52L23 44Z', c.m), k.trim('M24 25L23.500 43.500L27 51M39 25L39.700 43.500L36 51', c.gold, 0.9), k.line('M20 31L23.500 32M20.500 36L23.500 37M40 32L44.500 31', c.steel[2], 1.100),
      k.solid('M20 39Q31 43.500 43 39V42.500Q31 47 20.500 42.500Z', DARK_LEATHER), k.ball(31.500, 43, 2.500, c.gold), k.solid('M19 43L24 44.500L22.500 51L17.500 49Z', c.steel),
    ]),
    head: (k) => join([
      k.solid('M21.500 12C21 1 26 -3 33 -3C41 -3 44.500 2 44 12L43.500 21L36.500 26L25 23.500Q22 18 21.500 12Z', c.steel), k.solid('M33 -3L37 -2.500L38.500 11L38 25L36 26L33.500 11Z', c.steel, { w: 0.7 }), k.flat('M27 10.500L36.500 12.500V15.500L27 13.800ZM38.500 12.500L44 11V14L38.500 15.500Z', '#0c1020'),
      k.glare('M30 12L35 13V14.500L30 13.500ZM39.500 13L42.500 12.300V13.700L39.500 14.500Z', 37, 13.500, c.light, 7), k.line('M29 18.500V22M31.500 19V23M34 19.500V24M41 18V21.500', '#0c1020', 1), k.trim('M22 9L36 11L44 8.500', c.gold, 1.200),
      k.solid('M36 0.500Q31 -2.300 21 -1.500Q10 0.500 8.500 12Q14 7 23 6Q30 3.500 36 0.500Z', c.m), k.line('M32 0.300Q21 0 13 6.500', c.m[0], 1, 0.8),
    ]),
    armF: (k) => join([
      k.solid(taper(43, 28, 47, 34, 3.600, 3.200), c.steel),
      k.solid('M36 16L50 11.500L64 16L64 36Q62 49 50 56Q38 49 36 36Z', c.steel), k.solid('M39 18.500L50 15L61 18.500L61 35.500Q59 46.500 50 52Q41 46.500 39 35.500Z', c.m), k.trim('M39 18.500L50 15L61 18.500L61 35.500Q59 46.500 50 52Q41 46.500 39 35.500Z', c.gold, 0.9),
      k.glow(50, 33, 13, c.light, 0.45), k.solid('M50 20L52.500 29L59 31.500L52.500 34L50 46L47.500 34L41 31.500L47.500 29Z', c.a, { w: 0.8 }), k.gem(50, 31.500, 2.600, c.a), ...[[38, 17.500], [62, 17.500], [38.300, 39], [61.700, 39]].map(([x, y]) => k.ball(x, y, 1.300, c.gold, 0.6)),
    ]),
    pads: (k) => join([
      k.solid('M11 28Q10 17 21 17Q28 19 26.500 28Q19 33 11 28Z', c.steel), k.trim('M11.500 27.500Q19 31.500 26.500 27', c.gold, 1.100), k.line('M13.500 22.500Q20 25.500 26.500 22', c.steel[2], 1),
      k.solid('M39 18Q50 17 50 28Q44 32 37.500 28Q36 21 39 18Z', c.steel), k.trim('M38 27.500Q44 31 49.700 27.500', c.gold, 1.100),
    ]),
  },
});

const BARREL = ['#c98f58', '#85522c', '#3a200f'];

export const detonator = (c) => ({
  rig: 'rat', focusOn: 'torso', waist: [32, 46], pivots: { ...RAT_PIVOTS, cape: [26, 40], head: [41, 28] },
  points: { crest: [42, 13], head: [43, 17], chest: [27, 36], shoulders: [[18, 24], [38, 25]], back: [11, 30], focus: [23, 33] },
  parts: {
    tail: ratTail,
    armB: (k) => join([arm(k, [[33, 37], [31, 44], [38, 46]], c.d, c.d, 2.300), hand(k, [38.500, 46], SKIN, 1.900)]),
    legB: ratLeg(26, c), legF: ratLeg(38, c),
    torso: (k) => join([
      k.solid('M28 32Q42 27 47 37Q48 49 37 52Q26 52 26 42Z', c.m),
      k.glow(22, 32, 22, c.light, 0.35), k.solid('M7 24Q9 17 14 16L31 17Q36 19 37.500 26Q39.500 35 36.500 44Q34 49.500 30 50L12 49Q7.500 47 6 40Q4.500 31 7 24Z', BARREL), k.line('M13 17Q10 32 13 48M20 17Q18.500 33 20 49.500M27.500 17.500Q28.500 33 27 49.500', BARREL[2], 1, 0.9),
      k.trim('M7 24Q22 28.500 37.300 25.500M6 40.500Q22 45 36.800 42', c.iron, 2.300), k.solid('M24.500 26.500L16 35L21.500 35.500L18 43.500L29.500 33L23.500 32.500L28 27Z', c.a, { w: 0.8 }), k.glow(22.500, 35, 8, c.light, 0.6),
      k.tube('M22 17Q21 9 27 7Q32 5 30 0', ['#f0e0bd', '#b39a6c', '#5e4a2a'], 1.500), k.glow(30, -2, 9, '#ffd27a', 0.9), k.flat('M30 -9L31.700 -3.700L37 -2L31.700 -0.300L30 5L28.300 -0.300L23 -2L28.300 -3.700Z', '#fff3c4'),
      k.trim('M34 24Q44 28 46 43', LEATHER, 1.900),
    ]),
    head: (k) => join([k.at(3, 2, () => ratHead(k, c, '#fff0b0')), k.solid('M32 17Q38 11 47 14L47.500 17Q39 15 33 20Z', LEATHER, { w: 0.8 }), k.ring(50.500, 23, 3.600, 3.600, c.iron, 1.200)]),
    armF: (k) => join([arm(k, [[38, 36], [39, 43], [46, 43]], c.m, c.m, 2.600), k.solid(taper(46, 45, 51, 35, 1.200, 1), WOOD), k.glow(52, 32, 6, '#ffb347', 0.8), k.solid('M49.500 34Q49 30 52.500 27Q55.500 31 53.500 34.500Z', ['#fff0b8', '#ff9a2e', '#a83a0a'], { w: 0.7 }), hand(k, [46.500, 43], SKIN, 2.200)]),
  },
});

const FLASK = (k, x, y, r, c) => join([k.glow(x, y, r * 2.300, c.light, 0.5), k.solid(`M${x - 1.300} ${y - r * 1.700}H${x + 1.300}V${y - r * 0.8}Q${x + r * 1.300} ${y - r * 0.4} ${x + r} ${y + r * 0.5}Q${x} ${y + r * 1.500} ${x - r} ${y + r * 0.5}Q${x - r * 1.300} ${y - r * 0.4} ${x - 1.300} ${y - r * 0.8}Z`, c.a, { w: 0.8 }), k.dot(x - r * 0.35, y - r * 0.1, r * 0.25, '#ffffff', 0.9), k.solid(poly([[x - 1.600, y - r * 2.100], [x + 1.600, y - r * 2.100], [x + 1.300, y - r * 1.500], [x - 1.300, y - r * 1.500]]), WOOD, { w: 0.5 })]);

export const artillery = (c) => ({
  rig: 'biped', thigh: THIGH, focusOn: 'cape', pivots: { ...BIPED, cape: [28, 34] },
  points: { crest: [35, -2], head: [35, 11], chest: [33, 34], shoulders: [[23, 27], [41, 27]], back: [18, 34], focus: [9, 6], standard: [24, 45, -9, 27] },
  parts: {
    cape: (k) => join([
      k.solid(poly([[21, 45], [30, 36], [13, 7], [1, 14]]), c.iron), k.line('M17 41L27.500 32M10 28L20.500 19', c.iron[2], 1.500), k.line('M6 15L22 41', c.iron[0], 1.200, 0.7),
      k.solid('M-2 13L12 2.500L17 9L3 19.500Z', c.iron), k.trim('M3.500 19L16.500 9.500', c.gold, 1.200), k.flat('M0 13L11.500 4.500L13 6.500L1.500 15Z', '#0b0f08'), k.glow(6.500, 9.500, 9, c.light, 0.7), k.solid('M12 40L24 48L28 40L20 32Z', DARK_LEATHER),
    ]),
    armB: (k) => join([arm(k, [[24, 28], [19, 34], [22, 39]], c.d, DARK_LEATHER, 2.900), hand(k, [22.500, 39.500], DARK_LEATHER, 2.500)]),
    ...legs(['#6a6146', '#3d3826', '#1a170e'], DARK_LEATHER, (k) => k.solid('M4.200 2.500Q8 0.800 12 2.500L11.200 6Q8 7.500 5 6Z', LEATHER, { w: 0.8 })),
    torso: (k) => join([
      k.solid('M23 26Q32 21 41.500 26L42.500 38L44.500 48Q32 52.500 20.500 48L22.500 38Z', c.m), k.solid('M26.500 28H38.500L40.500 48.500Q33 51 25 48.500Z', HIDE), k.line('M29 44L30 48.500M36.500 44L36 49', HIDE[2], 1), k.trim('M24 26L28 29.500M41 26L37.500 29.500', LEATHER, 1.800),
      k.solid('M22.500 37Q32 41 42.500 37V40.500Q32 44.500 22.500 40.500Z', DARK_LEATHER), ...[[27, 43], [33, 44.500], [39, 43]].map(([x, y]) => FLASK(k, x, y, 2.500, c)),
    ]),
    head: (k) => join([
      k.solid('M24.500 14C24.500 5 45 4 45.500 14Q46 23 36 25.500Q25.500 23 24.500 14Z', SKIN), k.solid('M31 18Q38 15.500 45.500 18L46.500 22.500Q42 27.500 36 27.500Q31 25 31 18Z', DARK_LEATHER), k.solid(taper(43.500, 23, 48, 25, 2.500, 2.300), c.iron, { w: 0.8 }), k.line('M46.500 23.500L48.500 27', c.iron[2], 0.8),
      k.trim('M24.500 13.500Q34 11 45.500 13', DARK_LEATHER, 1.800), k.ring(33.500, 14, 3.700, 3.700, c.gold, 1.300), k.ring(42, 13.800, 3.200, 3.500, c.gold, 1.300), k.dot(33.500, 14, 2.700, c.light), k.dot(42, 13.800, 2.300, c.light), k.dot(32.700, 13, 0.9, '#ffffff'), k.dot(41.300, 12.800, 0.8, '#ffffff'),
      k.solid('M22.500 11.500Q22 -1 35 -1.500Q47.500 -1 48 10.500Q35 6 22.500 11.500Z', c.iron), k.solid('M20 12.500Q34 5.500 50 11.500L49 14Q34 9 21 15Z', c.iron, { w: 0.9 }), k.solid('M33 -1.500L35 -5.500L37.500 -1.500L36.500 7H34Z', c.m, { w: 0.8 }), k.dot(27, 7, 0.9, c.iron[0]), k.dot(43.500, 5.500, 0.9, c.iron[0]),
    ]),
    armF: (k) => join([FLASK(k, 53, 34, 4, c), arm(k, [[40, 28], [45, 35], [50.500, 35.500]], c.m, DARK_LEATHER, 3), hand(k, [51, 36], DARK_LEATHER, 2.600)]),
    pads: (k) => join([k.solid('M17.500 31Q17 22.500 26 22.500Q30.500 26 27 32Q21.500 34.500 17.500 31Z', LEATHER), k.solid('M37.500 23Q47 21.500 47 30.500Q42 34 37 31.500Q34.500 26 37.500 23Z', LEATHER), k.trim('M37.500 31Q42 33 46.500 30M18 30.500Q22 33 27 31.500', c.iron, 1), k.ball(42.500, 26.500, 1.300, c.gold, 0.6)]),
  },
});
