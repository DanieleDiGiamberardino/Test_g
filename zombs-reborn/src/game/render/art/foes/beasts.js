// Bestie: Ratkin (sciame, piccolo e curvo), Lupo (basso e lungo), Scorpione delle Dune
import { arm, hand, join, poly, taper, LEATHER, DARK_LEATHER, BONE, WOOD } from './palette.js';
import { tone } from '../mobKit.js';

const PINK = ['#ffcbd6', '#d98a98', '#7c3f4e'];

export const ratHead = (k, c, eye = '#ffd24a') => join([
  k.solid('M29 14C19 10 17 0 25 0.500C33 1.500 35 8 35 14Z', c.m), k.solid('M28.500 11.500C23 8.500 22 3.500 26 4C30 5 31.500 8 32 11.500Z', PINK, { w: 0.5 }),
  k.solid('M27 23C26 12 39 9 45 16Q54 20 62 27Q61 32 53 32.500Q50 36 41 35.500Q28 34 27 23Z', c.m),
  k.line('M30 27L33 29M31 30.500L35 31.500', c.m[2], 1.100, 0.8), k.solid('M44 28Q52 27 59 28.500Q58 32 52 32.500Q46 36 40 34Z', tone('#cdb09c'), { w: 0 }),
  k.flat('M47 31.500Q53 32 58.500 30L53 35L49 35.500Z', '#2a0c10'), k.flat('M52.500 31.700L54.500 31.400L54 35ZM56 31L57.500 30.500L57.200 33Z', '#fff6dc'),
  k.solid('M42 15C38 5 43 -2 49 1.500C54 5 52 13 48.500 17Z', c.m), k.solid('M43.800 13C42 7 44.500 3 47.500 4.500C50 7 49 11 47.300 14Z', PINK, { w: 0.5 }),
  k.ball(61.500, 27.200, 2, PINK, 0.8), k.glare('M44 20.500Q47 18 50 21.500Q47 24 44 20.500Z', 47, 21, eye, 5), k.dot(47.500, 21, 0.9, '#1a0a08'),
  k.line('M55 29L66 27M55 30L65 32.500M54 31L62 36.500', c.m[0], 0.5, 0.8),
]);

export const RAT_PIVOTS = { tail: [20, 47], armB: [27, 35], legB: [27, 45], legF: [36, 45], torso: [32, 45], head: [37, 27], armF: [38, 35], pads: [32, 45] };
export const ratLeg = (x, c) => (k) => join([
  k.solid(`M${x - 5} 43Q${x} 40 ${x + 5} 44Q${x + 5} 49 ${x + 1} 51L${x} 53Q${x + 7} 53 ${x + 8} 56H${x - 5}L${x - 3} 50Q${x - 7} 47 ${x - 5} 43Z`, c.d), k.line(`M${x + 3} 53.500V55.500M${x + 5.500} 54V55.500`, PINK[0], 0.9),
]);
export const ratTail = (k) => k.tube('M22 48C12 56 5 51 6 43C7 36 13 37 11 42', PINK, 2.300);

export const ratkin = (c) => ({
  rig: 'rat', waist: [32, 46], pivots: RAT_PIVOTS,
  points: { crest: [38, 12], head: [39, 16], chest: [33, 41], shoulders: [[24, 33], [40, 33]], back: [20, 36], focus: [57, 38] },
  parts: {
    tail: ratTail,
    armB: (k) => join([arm(k, [[27, 35], [23, 41], [29, 44]], c.d, c.d, 2.300), hand(k, [29.500, 44], PINK, 1.900)]),
    legB: ratLeg(26, c), legF: ratLeg(37, c),
    torso: (k) => join([
      k.solid('M16.500 41C14 29 26 24 36 28C45 31 47 43 41 49C35 54 20 53 16.500 41Z', c.m), k.solid('M31 34C39 33 43 41 39.500 48Q33 51 29 47Z', tone('#cdb09c'), { w: 0 }),
      k.line('M19 35L23 36.500M18.500 40L23 41M20 45L24 45', c.m[2], 1.200, 0.7), k.line('M22 30L20 27M27 27.500L26 24.500', c.m[1], 2),
      k.solid('M18 43Q30 49 44 42L44 46Q30 53 19.500 47Z', DARK_LEATHER), k.solid('M23 46L31 48.500L29 55L25 51L22 53Z', c.d, { w: 0.9 }), k.solid('M36 45.500L41.500 44L42 49.500L37 51Z', LEATHER, { w: 0.8 }),
      k.trim('M22 29L41 43', LEATHER, 1.800),
    ]),
    head: (k) => ratHead(k, c),
    armF: (k) => join([
      k.solid('M47 41L62 33.500L66 34.500L62 38.500L49 44Z', c.rust), k.line('M51 40.500L63 34.800', c.rust[0], 0.9), k.solid(taper(46, 39, 49.500, 45.500, 1.200, 1.200), DARK_LEATHER),
      arm(k, [[38, 35], [40, 42], [46.500, 42.500]], c.m, c.m, 2.600), k.line('M41 43.500L44 40.500M43 44.500L45.500 41', BONE[1], 1.100), hand(k, [47, 42.500], PINK, 2.200),
    ]),
    pads: (k) => join([k.solid('M34 29Q43 28 43.500 36Q39 40 34 37Q31.500 32 34 29Z', LEATHER), k.trim('M34.500 36Q39 38.500 43 35.500', c.iron, 1), k.dot(38.500, 32.500, 1.100, c.iron[0])]),
  },
});

const wolfLeg = (d, claws, mat) => (k) => join([k.solid(d, mat), k.line(claws, '#d8dee8', 0.9)]);
const HIND = 'M14 33Q24 28 28.500 36Q29.500 42 24 45.500L22.500 49.500L27.500 53Q29 54.500 28.500 56H20L18.500 49.500L20.500 44.500Q13 41 14 33Z';
const FORE = 'M37 33Q46 30 48 37L46 45.500L45.300 52.500Q50 53 50 56H41.500L41 46Q36.500 41 37 33Z';

export const wolf = (c) => ({
  rig: 'quad', focusOn: 'head', waist: [32, 40], pivots: { tail: [15, 31], farB: [26, 35], farF: [46, 35], legB: [21, 35], legF: [42, 35], torso: [32, 40], head: [45, 26], pads: [32, 40] },
  points: { crest: [45, 13], head: [50, 15], chest: [33, 34], shoulders: [[22, 27], [42, 25]], back: [23, 27], focus: [64, 28] },
  parts: {
    tail: (k) => join([k.solid('M18 34C8 35 -1 28 -4 16L1 20L1 13C5 21 12 25 20 26Z', c.m), k.line('M2 20Q8 28 15 30', c.m[0], 1.300, 0.7), k.solid('M-4 16L1 20L1 13L3 17.500L1.500 24Z', c.a, { w: 0.6 })]),
    farB: (k) => k.at(5, -1, () => wolfLeg(HIND, 'M24 55V56', c.d)(k)),
    farF: (k) => k.at(5, -1, () => wolfLeg(FORE, 'M46 55V56', c.d)(k)),
    legB: wolfLeg(HIND, 'M24 54.500V56M26.500 54.500V56', c.m), legF: wolfLeg(FORE, 'M45.500 54.500V56M48 54.500V56', c.m),
    torso: (k) => join([
      k.solid('M12 32C13 24 24 24 32 25C42 21 52 26 51 35C50 43 44 46.500 38 44.500Q28 39.500 21 41C14 41 11.500 38 12 32Z', c.m), k.line('M25 36L27 40M29.500 35.500L31.500 40.500M34 35.500L36 42', c.m[2], 1.200, 0.6),
      k.solid('M29 29L22 23L29 23.500L27 16L35 20L37 12L42 18.500L49 17L53 30L50 41L45 47.500L42.500 42L38 45L37 38L32 38.500L34 33Z', c.d), k.line('M34 25L31 21M40 24L39.500 18.500M38 33L35 32M43 37L41 35', c.m[0], 1.200, 0.6),
    ]),
    head: (k) => join([
      k.solid('M42 17L40 1L49.500 11Z', c.d), k.solid('M57 28L64.500 29L61 34Q53 39 46 34Z', c.d),
      k.flat('M53 27.500L65.500 28L60.500 33L52 32Z', '#4a0b14'), k.flat('M55 32.500L56 28.500L57.500 32.500ZM59.500 32L60.500 29L61.500 31.500Z', '#fff6dc'),
      k.solid('M38 27C37 14 47 10 54.500 14.500L58 19L69 23.500Q70.500 26.500 68 28.500L58.500 28.500L52 31.500L48 36L45 32.500L41 34Z', c.m),
      k.flat('M60 28L61.500 32L63 28ZM65.500 28L66.300 31L67.500 28Z', '#fff6dc'), k.solid('M44 26L52 28L48.500 34.500L45.500 31L42 32.500Z', c.a, { w: 0 }), k.solid('M49 15L52 0.500L57.500 15Z', c.m), k.flat('M51 13.500L52.300 5L55 13.500Z', c.d[2]),
      k.line('M61 24L66 25.500M59.500 20.500L63 22.500', c.m[2], 1, 0.8), k.solid(taper(67.500, 24.700, 68.700, 25.200, 1.900, 1.700), ['#5a5360', '#221c26', '#0c0a10'], { w: 0.6 }), k.glare('M51.500 19L58 21.500L54.500 23Z', 55, 21, '#ffc93f', 5),
    ]),
  },
});

const leg = (x, y, kx, ky, fx, fy, mat) => (k) => join([k.solid(taper(x, y, kx, ky, 2.300, 1.800), mat), k.solid(taper(kx, ky, fx, fy, 1.800, 0.6), mat)]);
const claw = (k, c, mat, dx, dy) => k.at(dx, dy, () => join([
  k.solid(taper(43, 42, 50, 43.500, 2.300, 2), mat), k.solid('M48 41Q49 34 57 33L70 36.500L60 40Z', mat), k.solid('M48 41L60 40.500L69 42.500Q64 49.500 55 48.500Q48 47 48 41Z', mat),
  k.line('M58 39.500L61 41L63.500 39.500L66 41', BONE[0], 0.9), k.line('M52 38L58 35.500', mat[0], 1.100, 0.8), k.trim('M50 38.500Q48.500 42 51 46.500', c.gold, 1),
]));

export const scorpion = (c) => ({
  rig: 'crawler', focusOn: 'tail', waist: [32, 46], pivots: { legB: [32, 40], armB: [43, 38], tail: [17, 39], legF: [32, 40], torso: [32, 40], armF: [43, 42], pads: [32, 40] },
  points: { crest: [41, 29], head: [44, 32], chest: [30, 38], shoulders: [[24, 32], [39, 32]], back: [18, 34], focus: [46, 12] },
  parts: {
    legB: (k) => join([leg(24, 40, 17, 33, 11, 51, c.d)(k), leg(31, 40, 28, 33, 25, 51, c.d)(k), leg(37, 40, 41, 33, 45, 51, c.d)(k)]),
    armB: (k) => claw(k, c, c.d, 1, -6),
    tail: (k) => join([
      k.solid(taper(19, 39, 11, 34, 5.500, 5), c.m), k.solid(taper(10, 33, 5.500, 24.500, 5, 4.600), c.m), k.solid(taper(5.500, 22.500, 9, 13, 4.600, 4.200), c.m), k.solid(taper(10, 11, 18.500, 5.500, 4.200, 3.900), c.m), k.solid(taper(20.500, 5, 30, 5.500, 3.900, 3.500), c.m),
      k.line('M13 38Q16 37 16 33M2.500 28Q6 27 9 29.500M3.500 17Q7 17.500 10 19.500M15 5Q16 8.500 18.500 10', c.m[2], 1.300, 0.8),
      k.glow(41, 11, 10, c.light, 0.55), k.solid('M31 1.500Q40 0.500 42.500 8Q42 13 36 12Q30 9.500 31 1.500Z', c.a), k.solid('M40 4.500Q48.500 7.500 48 19.500Q44 14 38.500 12Z', ['#fff3cf', '#7a5a2a', '#24140a']), k.dot(48, 21.500, 1.300, c.light),
    ]),
    legF: (k) => join([leg(22, 43, 13, 39, 7, 56, c.m)(k), leg(29, 44, 24, 39, 20, 56, c.m)(k), leg(36, 44, 38, 40, 41, 56, c.m)(k)]),
    torso: (k) => join([
      k.solid('M13 39Q13 30 24 30L26 47Q15 47.500 13 39Z', c.m), k.solid('M22 30Q28 27.500 32 28.500L33 48Q27 49 23 47.500Q19.500 38 22 30Z', c.m), k.solid('M30 28.500Q42 25.500 49 33Q53 39 48 44Q41 49.500 31.500 48Q27 38 30 28.500Z', c.m),
      k.line('M16 36Q20 34 24 34M25 33Q28 32 31 32.500', c.m[0], 1.100, 0.7), k.solid('M33 31Q40 28.500 45.500 33L43 37Q38 34.500 34 36Z', c.d, { w: 0.8 }), k.rune('M35 40L38 42.500L41 40.500', c.light),
      k.solid('M47 40.500L54 41L50 44.500ZM46 43.500L51 46.500L46 47Z', BONE, { w: 0.7 }), k.glare('M43.500 35.500L46 35L46 37.500ZM47.500 36.500L49.800 36.500L49 39Z', 46.500, 36.800, c.light, 5), k.dot(41.300, 33.500, 0.9, c.light),
    ]),
    armF: (k) => claw(k, c, c.m, 0, 0),
  },
});
