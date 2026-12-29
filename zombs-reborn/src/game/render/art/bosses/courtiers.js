// Barone Scrocco (Covo) e Matriarca del Crepuscolo (Guglia): avidità in frac, regina delle falene
import { arm, hand, join, taper, DARK_LEATHER, LEATHER, WOOD, NIGHT } from '../foes/palette.js';
import { ratHead, ratLeg, ratTail, RAT_PIVOTS } from '../foes/beasts.js';
import { FUR, GOLD, round, tone } from '../mobKit.js';
import { HALL, fissure } from './bossKit.js';

const PINK = ['#ffcbd6', '#d98a98', '#7c3f4e'];
const VELVET = ['#8d6bb0', '#46285f', '#1c0d2a'];
const SACK = ['#e0b983', '#9c6c3c', '#472b14'];
const coin = (k, x, y, r = 2.4) => join([k.solid(round(x, y, r, r * 0.9), GOLD, { w: 0.7 }), k.line(`M${x} ${y - r * 0.4}V${y + r * 0.4}`, GOLD[2], 0.7)]);

// Frac, cilindro, monocolo, sacco d'oro più grande di lui
export const baron = (c) => ({
  rig: 'rat', size: HALL, peak: -11.5, aim: 0.3, waist: [32, 48], light: '#ffd24a', pivots: { ...RAT_PIVOTS, cape: [24, 36], head: [37, 27], armF: [46, 36], armB: [25, 34], legB: [25, 47], legF: [38, 47] },
  points: { crest: [31, -4], head: [38, 14], chest: [35, 40], shoulders: [[23, 28], [42, 29]], back: [10, 34], focus: [61, 16] },
  parts: {
    cape: (k) => join([
      ...[[-1, 13], [4, 9.500], [9, 12.500], [2.500, 14.500], [13, 14]].map(([x, y]) => coin(k, x, y, 2.800)), k.solid(taper(6, 14, 11, 6, 1.300, 1), GOLD, { w: 0.7 }), k.gem(-4, 15.500, 1.900, tone('#38bdf8')),
      k.solid('M-3 17Q5 13.500 15 17L18 22Q28 30 27 42Q25 53 12 54Q-6 55 -11 44Q-14 31 -5 22Z', SACK), k.line('M-2 23Q-7 31 -6 41M7 22Q3 34 6 49M14 22Q19 31 18 45', SACK[2], 1, 0.7), k.trim('M-4 20.500Q6 24.500 17.500 21', LEATHER, 1.500), k.solid('M-7 34L1 32L2 41L-6 43Z', LEATHER, { w: 0.8 }), k.line('M-6 35.500L-5 41.500M0.500 33.500L1.300 39.500', SACK[0], 0.6), k.line('M-9 29Q-7 25 -3 23', SACK[0], 1, 0.8),
      k.solid('M9 31.500L10.500 34.500L14 35L11.500 37.500L12 41L9 39.300L6 41L6.500 37.500L4 35L7.500 34.500Z', GOLD, { w: 0.7 }),
    ]),
    tail: ratTail, legB: ratLeg(25, c), legF: ratLeg(38, c),
    armB: (k) => join([arm(k, [[25, 34], [19, 28], [16, 22]], VELVET, VELVET, 3.300), k.solid(taper(15.500, 23, 16.500, 20.500, 3.100, 3), FUR, { w: 0.8 }), hand(k, [15.500, 19.500], PINK, 2.500)]),
    torso: (k) => join([
      k.solid('M15 41C13 28 23 23.500 34 24.500C47 26 53 35 50 45C47 53 38 55 30 54C21 53.500 16 50 15 41Z', c.m), k.solid('M29 28C41 27 50 35 48 45Q43 53 32 52.500Q25 47 25 38Z', ['#fff3df', '#d9bd94', '#7a5c3a'], { w: 0.9 }), k.line('M35 38V51', '#7a5c3a', 0.8), ...[[36.500, 38.500], [37, 43], [36, 47.500]].map(([x, y]) => k.ball(x, y, 1.200, c.gold, 0.6)),
      k.solid('M24 26Q17 30 14.500 41L10 56.500L17 53.500L21 57L28 50Q26 40 31 27Z', VELVET), k.solid('M41 27Q51 31 51.500 42L50 51L45.500 47.500Q46.500 36 39 27.500Z', VELVET), k.trim('M31 27Q26 39 28 50L21.500 56M39 27.500Q46.500 36 45.500 47.500L50 50.500', c.gold, 0.7), k.line('M19 35L15 50', VELVET[2], 1, 0.8), k.line('M17.500 35Q20 29.500 25 27.500', VELVET[0], 0.8, 0.8),
      k.trim('M37.500 43Q44 49 47 42', c.gold, 0.8), k.solid('M29 29.500L36 33L43 30L42 36.500L36.500 34L30 37Z', ['#ff9db3', '#b3234f', '#4a0820'], { w: 0.9 }), k.ball(36.300, 33.500, 1.500, c.gold, 0.6), k.solid('M22 27Q34 20.500 46 28L43 32Q34 27.500 25 31.500Z', FUR),
    ]),
    head: (k) => join([
      k.at(-3, 1.500, () => ratHead(k, c, '#ffdf6b')), k.line('M42 29Q50 26 55 27.500', '#f2e4cf', 0.8), k.ring(44.200, 22.500, 4.200, 4.200, c.gold, 1), k.flat(round(44.200, 22.500, 3.400), '#dff6ff', 0.35), k.line('M42.500 20.500L44 19.300', '#ffffff', 0.8), k.trim('M46.500 26Q49 33 42 37', c.gold, 0.6),
      k.solid('M22 12L18.500 -6.500Q29 -10.500 40.500 -8L41 9Q31 6.500 22 12Z', NIGHT), k.solid('M21.500 6.500Q31 1 41 3.500L41 9Q31 6.500 22.500 11.500Z', ['#ff9db3', '#b3234f', '#4a0820'], { w: 0.8 }), k.solid('M15 14.500Q29 4.500 48.500 8.500Q50 10.500 47.500 12Q31 8.500 18 17.500Q14.500 17 15 14.500Z', NIGHT), k.line('M22 -4.500L24 3M17.500 14.500Q30 6.500 46 9.500', '#8a7ea6', 0.8, 0.8),
      k.solid('M37 -1Q43 -9 48 -8Q46 -1 40 4Z', c.a, { w: 0.8 }), k.gem(37.500, 4.800, 1.900, c.a),
    ]),
    // Bastone da passeggio col pomo a moneta
    armF: (k) => k.at(3, 3, () => join([
      k.solid(taper(55, 54, 58, 20, 1.300, 1.200), WOOD), k.trim('M55 51L56.500 51.200', c.gold, 1.300), k.glow(58.300, 13, 11, '#ffd24a', 0.45), k.solid(round(58.500, 13, 6.200), GOLD), k.ring(58.500, 13, 4.200, 4.200, GOLD, 0.6), k.solid('M58.500 9.500L60 12L62.500 13L60 14.200L58.500 16.800L57 14.200L54.500 13L57 12Z', GOLD, { w: 0.6 }),
      arm(k, [[43, 33], [48, 40], [55, 39]], VELVET, VELVET, 3.500), k.solid(taper(52, 40, 54, 39.500, 3.400, 3.200), FUR, { w: 0.8 }), hand(k, [57, 38.500], PINK, 2.800), k.ring(58.500, 39.800, 1, 0.9, c.gold, 0.7),
    ])),
    wound: fissure(35, 40, c.light, 'M33 41L27 38L22 40M33 41L38 38L43 41M33 41L32 48L27 51'),
  },
});

const DUSTY = (c) => [c.a[1], '#d0568f', '#5c123c'];
// Ala alta e ala bassa con l'occhio di falena; `s`: lato
const wings = (k, c, s) => {
  const x = (v) => 32 + (v - 32) * s;
  const p = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${x(+a)} ${b}`);
  const eyeAt = (ex, ey, r) => join([k.solid(round(x(ex), ey, r, r * 1.100), ['#fff2d8', '#f2b56a', '#83401a'], { w: 0.9 }), k.dot(x(ex), ey, r * 0.62, '#2a0a2e'), k.dot(x(ex), ey, r * 0.32, c.light), k.dot(x(ex) - 0.8, ey - r * 0.35, r * 0.17, '#ffffff')]);
  return join([
    k.solid(p('M35 33Q48 37 54 46Q56 56 48 57.500L46 63L42 57Q35 51 34 38Z'), c.m), k.line(p('M37 39Q44 46 47 56M36 43Q39 50 42 55'), c.m[2], 0.9, 0.8), eyeAt(47, 49, 3),
    k.solid(p('M34 32Q40 8 58 -4Q69 -9 72 1Q71 11 74 18Q70 25 64 27L66 34Q52 38 36 37Z'), DUSTY(c)), k.solid(p('M34 32Q40 8 58 -4Q69 -9 72 1L69 3Q62 0 55 7Q45 16 38 34Z'), c.m, { w: 0.9 }), k.line(p('M38 33Q50 22 64 26M39 31Q50 14 70 15M37 34.500Q50 31 64 33'), c.m[1], 0.9, 0.7), eyeAt(57, 14, 4.800),
    ...[[66, 5, 1.300], [69, 12, 1.100], [67, 21, 1]].map(([a, b, r]) => k.dot(x(a), b, r, '#ffe3f1')),
  ]);
};

// Quattro ali con occhi, collare di pelo, antenne a tiara: larga in alto, sottile in basso
export const matriarch = (c) => ({
  rig: 'moth', size: HALL, peak: -9, light: c.light, pivots: { wingB: [29, 33], wingF: [35, 33], tail: [32, 43], armB: [24, 31], torso: [32, 36], head: [33, 23], armF: [41, 31], pads: [32, 38] },
  points: { crest: [33, 3], head: [33, 15], chest: [32, 35], shoulders: [[23, 28], [42, 28]], back: [20, 32], focus: [59, 20] },
  parts: {
    wingB: (k) => wings(k, c, -1), wingF: (k) => wings(k, c, 1),
    // Addome a fasce e veli
    tail: (k) => join([
      k.solid('M24 40Q32 45 41 40L45 53L38.500 51L36 60L32.500 54L28 60L26.500 51L19.500 53Z', c.d), k.solid('M26.500 39Q32 42 38 39Q41 49 33 62Q24 50 26.500 39Z', c.m), k.trim('M27 44.500Q32.500 47.500 38.500 44.500M28 49.500Q32.500 52 37.300 49.500M30 54.500Q32.800 56 35.500 54.500', c.a, 0.8),
    ]),
    armB: (k) => join([arm(k, [[24, 31], [17, 38], [20, 46]], c.d, NIGHT, 2.500), k.line('M19 47L17 51M20.500 48L20 52M22 47L23 50.500', NIGHT[0], 1.200), k.trim('M15.500 38.500L19.500 40', c.gold, 0.8)]),
    torso: (k) => join([
      k.solid('M24 28Q32 24 41 28L39 36L41 43Q32 48 24 43L26 36Z', c.m), k.solid('M29 29L36 29L37.500 43L32.500 47L28 43Z', NIGHT, { w: 0.9 }), k.trim('M29 30L35.500 34L29.500 38L36.500 42', c.gold, 0.7), k.line('M26.500 33L27.500 38M39 33L38 38', c.m[2], 0.9, 0.8),
      // Collare di pelo
      k.solid('M18 29L16 23L22 24L23 18.500L29 22L34 18L38 22L43 18.500L44 24L50 23L47 30L49 35L42 33L39 37.500L34 33.500L29 38L26 33.500L19 35.500Z', FUR), k.line('M22 28L26 30M30 26L31 31M38 26L37 31M45 27L41 30', FUR[2], 0.9, 0.7), k.gem(33.500, 33.500, 2.400, c.a),
    ]),
    head: (k) => join([
      // Antenne piumate
      ...[-1, 1].map((s) => join([k.trim(`M${33 + 3 * s} 7Q${33 + 7 * s} -3 ${33 + 17 * s} -5`, DARK_LEATHER, 0.9), ...[[7, -0.500], [9.500, -2.500], [12, -3.800], [14.500, -4.500]].map(([a, b]) => k.line(`M${33 + a * s} ${b}L${33 + (a - 1) * s} ${b - 4}M${33 + a * s} ${b}L${33 + (a + 2.500) * s} ${b + 4}`, c.a[1], 1.100))])),
      k.solid('M23 17C22 7 28 3.500 33.500 3.500C39 3.500 45 7 44 17Q43 25 34 28Q24 25 23 17Z', FUR), k.solid('M26 14Q34 9 41.500 14Q42 22 34 26.500Q25.500 22 26 14Z', NIGHT, { w: 0.9 }),
      k.solid('M27 15.500Q30.500 12.500 33 17.500Q31 21 28.500 19.500ZM36 17.500Q38 12.500 41 15.500Q40.500 19.500 38 20.500Z', c.a, { w: 0.7 }), k.glow(30, 17, 5, c.light, 0.7), k.glow(38.500, 17, 5, c.light, 0.7), k.dot(29.500, 16.300, 0.8, '#ffffff'), k.dot(37.800, 16.300, 0.8, '#ffffff'), k.line('M33 23L34.500 24L36 23', '#c9a5bd', 0.8),
      k.solid('M24 11L22.500 3L28 6L30 -0.500L33.500 5L37.500 -1L39 6L44 3L43 11Q33.500 6 24 11Z', GOLD), k.trim('M24.300 10.500Q33.500 5.500 42.800 10.500', GOLD, 0.9), k.gem(33.500, 5.500, 1.900, c.a),
    ]),
    armF: (k) => join([
      k.solid(taper(52, 57, 58, 26, 1.200, 1), DARK_LEATHER), k.trim('M54 45L56 45.500', c.gold, 1), k.glow(59, 20, 13, c.light, 0.6), k.solid('M56.500 27Q50 22 53 13.500Q55 18 58 18Q58 12 63 10Q61.500 15 65 17Q68 21 61 27Z', GOLD, { w: 0.9 }), k.solid('M59.500 13L62.500 20L59 26L56.500 20Z', c.a, { w: 0.8 }), k.line('M59.300 15.500L58.500 22.500', '#ffffff', 0.7),
      arm(k, [[41, 31], [47, 38], [55, 38]], c.d, NIGHT, 2.700), k.trim('M46 36L49 39.500', c.gold, 0.8), hand(k, [55.500, 37.500], NIGHT, 2.300),
    ]),
    wound: fissure(32, 38, c.light, 'M32 37L28 35L25 39M32 37L37 35L39 39M32 37L33 43L29 46'),
  },
});
