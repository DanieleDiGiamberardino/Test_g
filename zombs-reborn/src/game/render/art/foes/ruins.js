// Predone delle Rovine e Guardiano d'Ossa
import { arm, hand, join, legs, taper, BIPED, THIGH, LEATHER, DARK_LEATHER, HIDE, SKIN, BONE, WOOD } from './palette.js';

const eyes = (k, x, y, color) => k.glare(`M${x} ${y - 1}L${x + 4} ${y + 0.4}L${x + 3} ${y + 1.8}L${x + 0.4} ${y + 1.2}ZM${x + 6.4} ${y + 0.4}L${x + 9.6} ${y - 0.8}L${x + 9.2} ${y + 1.2}L${x + 6.8} ${y + 1.8}Z`, x + 5, y + 0.5, color, 6);

// Mischia: basso e proteso, due lame ricurve
export const raider = (c) => ({
  rig: 'biped', thigh: THIGH, pivots: BIPED,
  points: { crest: [35, 2], head: [34, 13], chest: [32, 34], shoulders: [[23, 27], [41, 27]], back: [21, 33], focus: [58, 32] },
  parts: {
    cape: (k) => join([k.solid('M31 22Q21 23 16 33L9 45L16.500 43L17 50L23 43.500L26 48L33 31Z', c.d), k.line('M27 27L18 41M29 30L24 41', c.d[2], 1, 0.8)]),
    armB: (k) => join([
      k.solid('M18 38Q6 39 1 25Q-1 42 14 44.500Z', c.steel), k.line('M3.500 31Q6 40 15 41.500', c.steel[0], 0.9),
      arm(k, [[24, 28], [19, 34], [18, 39.500]], c.m, LEATHER), k.solid(taper(14.500, 38, 21, 41.500, 1.500, 1.500), DARK_LEATHER), hand(k, [18, 40], SKIN),
    ]),
    ...legs(HIDE, DARK_LEATHER, (k) => k.line('M4.800 5L11 7.500M11 5L4.800 7.500', LEATHER[0], 0.9)),
    torso: (k) => join([
      k.solid('M22.500 39Q32 43 41.500 39L44 48L38.500 46L36 51L32 46.500L27.500 51L25.500 46L20 47.500Z', c.d),
      k.solid('M23 26Q32 20.500 41 26L42 34L40 42Q32 45 24 42L22 34Z', c.m),
      k.solid('M33 23.500L41 26L42 34L40 42L36 43.300L35 32Z', LEATHER, { w: 0.7 }), k.line('M36.500 28L40.500 27.500M37 32H41M37.300 36L41 35.500', LEATHER[2], 1),
      k.trim('M24 26L39.500 41', DARK_LEATHER, 2.4), k.solid('M29 31L33 30.500L34 35L30 35.500Z', LEATHER, { w: 0.8 }),
      k.solid('M23 39Q32 43 41 39V42.800Q32 46.500 23.300 42.800Z', DARK_LEATHER), k.solid('M30 40.500H35V45.300H30Z', c.gold, { w: 0.8 }),
    ]),
    head: (k) => join([
      k.solid('M24 14C24 5 31 3 36 4C43 5 45 11 44 17Q43 24 35 25Q25 24 24 14Z', SKIN),
      k.solid('M25 18Q35 15.500 44.500 17.500Q43.500 25 36 27Q27 25.500 25 18Z', c.d), k.line('M29 22Q35 20.500 42 21', c.d[0], 0.8, 0.7),
      k.solid('M23.500 15C21 4 30 0.500 37 1.500Q45 3 45.300 12Q34 8 23.500 15Z', c.m), k.line('M27 8Q32 4 40 5.500', c.m[0], 1, 0.8),
      k.trim('M24 14.500Q34 8 45 12.500', c.a, 1.500), k.solid('M25 13L13 10L17 14.500L11 20L25 16.500Z', c.a),
      eyes(k, 32, 14.800, '#ffd24a'),
    ]),
    armF: (k) => join([
      k.solid('M49 38Q62 36 69 20Q72 39 53 44Z', c.steel), k.line('M67 27Q63 38 52 40.500', c.steel[0], 0.9),
      arm(k, [[40, 28], [45, 35], [50, 39]], c.m, LEATHER), k.trim('M44.500 37.500L48 34.500', c.a, 1.200),
      k.solid(taper(48.500, 35.500, 52.500, 43, 1.500, 1.500), DARK_LEATHER), hand(k, [50.500, 39.500], SKIN),
    ]),
    pads: (k) => join([
      k.solid('M17 31Q17 22 26 22.500Q31 25 27.500 32.500Q21 35 17 31Z', LEATHER), k.trim('M18 30.500Q22 33.500 27 31.500', c.iron, 1.200), k.ball(23, 27, 1.500, c.iron, 0.7),
      k.solid('M37 23Q46 21 47 30Q43 34.500 37 32Q34.500 26 37 23Z', c.iron), k.solid('M41 23L46.500 16.500L45.500 25Z', c.iron, { w: 0.8 }), k.line('M38 29.500Q43 31.500 46.500 29', c.iron[2], 1),
    ]),
  },
});

const ribs = (k, y, x1, x2) => k.trim(`M${x1} ${y}Q32 ${y + 5} ${x2} ${y}`, BONE, 2.3);

// Tank d'ossa: scudo tondo davanti al corpo e mazza
export const guardian = (c) => ({
  rig: 'biped', thigh: THIGH, front: ['armB'],
  pivots: { ...BIPED, armB: [17, 27], armF: [47, 27], thighB: [26, 39], thighF: [38, 39], head: [33, 21] },
  points: { crest: [34.5, -4], head: [34, 10], chest: [33, 33], shoulders: [[17, 25], [47, 25]], back: [17, 28], focus: [60, 20] },
  parts: {
    cape: (k) => join([k.solid('M20 24Q12 36 11 52L17 48L20 54L26 47L32 53L36 46L43 50L45 26Z', c.d), k.line('M19 33L17 46M27 34L26 46M38 34L39 45', c.d[2], 1.100, 0.8)]),
    thigh: (k) => join([k.solid('M5 3Q8 1.500 11 3L10 11Q12 13 10 14.500H6Q4 13 6 11Z', c.m), k.solid('M2.500 2.500Q8 -0.500 13.500 2.500L12.500 8L8 10L3.500 8Z', c.iron)]),
    shin: (k) => join([k.solid('M5.500 3H10.500L10.200 9.500H5.800Z', c.m), k.solid('M3.500 4Q8 2.200 12.500 4L11.800 9Q16.500 9.500 16.600 12.500H3Q2.600 8 3.500 4Z', c.iron), k.line('M3.500 11H16M8 4.500V8.500', c.iron[2], 1)]),
    torso: (k) => join([
      k.solid('M20 25Q32 19 45 25L43 41Q32 46 23 41Z', ['#4a3f3c', '#241c1c', '#0d0909']), k.line('M32.500 23V42', c.m[1], 3), k.line('M32.500 23V42', c.m[2], 1),
      ribs(k, 27.500, 22, 44), ribs(k, 32, 22.500, 43.500), ribs(k, 36.500, 24, 42),
      k.solid('M22 40Q32 44 43 40L45 47L37 47.500L33 53L28 47.500L20 47Z', c.iron), k.trim('M22 41Q32 45 43 41', c.gold, 1.300), k.ball(32.500, 45, 2.500, c.gold),
      k.solid('M24 23Q32 18.500 42 23L39 28Q32 25 26.500 28Z', c.iron),
    ]),
    head: (k) => join([
      k.solid('M22.500 11C22 -2 44.500 -3 45.500 10Q46 15 43 17L42.500 22Q34 26 27.500 21.500L27 18Q23 16 22.500 11Z', c.m),
      k.flat('M28.500 10.500Q33 8.500 35 12Q34 16 30 15ZM38.500 12Q40.500 8.500 44.300 10Q44.500 15 41 15.500Z', '#140b0c'), k.flat('M36.500 15.500L38.500 18.500H35Z', '#140b0c'),
      k.line('M29.500 20H42M32 18.700V22M35 18.700V23M38 18.700V23M40.500 18.700V22', c.m[2], 1), k.glow(32, 12.500, 4.500, '#ff7a3d', 0.7), k.glow(41.500, 12.500, 4.500, '#ff7a3d', 0.7), k.dot(32.300, 12.500, 1.300, '#ffd9a0'), k.dot(41.300, 12.500, 1.300, '#ffd9a0'),
      k.solid('M21 10Q21 -4 34 -4.500Q47 -4 47 9L42 5.500L34.500 4.500L27 5.500Z', c.iron), k.solid('M32.500 -5H37L36.200 9L34.600 11.500L33 9Z', c.iron, { w: 0.8 }), k.trim('M22 8.500L27 5L34 4L42 5L46 7.500', c.gold, 1),
      k.line('M39 -1L42 2', c.iron[2], 1),
    ]),
    armF: (k) => join([
      k.solid(taper(49, 41, 62, 16, 1.500, 1.300), WOOD), k.solid('M56 13Q54 4 62 1.500Q71 1 71 10Q70 18 62 18.500Z', c.iron), k.solid('M57 6L51.500 4L57 11ZM69 4L74.500 1L71.500 9ZM68 15L73 19L64 18.500Z', c.iron, { w: 0.8 }), k.dot(63, 9.500, 2.200, c.iron[2]),
      k.solid(taper(47, 27, 51.500, 34, 2.600, 2), c.m), k.solid(taper(51.500, 34, 53, 36, 3.600, 3), c.iron), hand(k, [52.500, 36.500], c.m, 2.800),
    ]),
    armB: (k) => join([
      k.solid(taper(17, 27, 14, 35, 2.600, 2.200), c.m),
      k.solid('M1 39C1 30 8 25.500 15 25.500C23 25.500 29 31 29 39C29 47 23 53 15 53C7 53 1 48 1 39Z', c.iron), k.ring(15, 39.200, 10.500, 10.300, c.gold, 1.300),
      k.line('M15 29.500V49M5 39H25', c.iron[2], 1.300), k.ball(15, 39.200, 4.200, c.gold), ...[[8, 32], [22, 32], [8, 46.500], [22, 46.500]].map(([x, y]) => k.dot(x, y, 1, c.gold[0])),
      k.line('M19.500 29L22 34L20.500 36', c.iron[2], 1.200),
    ]),
    pads: (k) => join([
      k.solid('M9 27Q9 17 20 17.500Q27 20 24 29.500Q16 33 9 27Z', c.iron), k.trim('M10 26.500Q16 30.500 23.500 28', c.gold, 1.100), k.solid('M13 19L9.500 11L18.500 17.500Z', c.m, { w: 0.8 }),
      k.solid('M41 19Q53 15 56 26Q50 32 41.500 29Q38 23 41 19Z', c.iron), k.trim('M42 28Q50 30 55 25.500', c.gold, 1.100), k.solid('M48 17.500L54 9.500L53.500 20Z', c.m, { w: 0.8 }),
    ]),
  },
});
