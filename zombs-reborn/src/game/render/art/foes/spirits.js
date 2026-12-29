// Elementale di Brina (cristallo sospeso) e Furia d'Ossidiana (demone alato, braci in mano)
import { join, poly, taper, BIPED, THIGH } from './palette.js';
import { tone } from '../mobKit.js';

// Cristallo: sagoma, faccia in luce e spigolo
const shard = (k, mat, points, ridge, w = 0.9) => join([k.solid(poly(points), mat, { w }), k.flat(poly([points[0], ridge[0], ridge[1], points[points.length - 1]]), '#ffffff', 0.28), k.line(`M${points[0].join(' ')}L${ridge[0].join(' ')}L${ridge[1].join(' ')}`, mat[0], 0.9, 0.9)]);

export const rime = (c) => {
  const ice = tone(c.a[1], 0.7, -0.35);
  return {
    rig: 'float', waist: [32, 40], pivots: { tail: [32, 42], armB: [16, 30], torso: [32, 32], head: [33, 17], armF: [49, 30], pads: [32, 32] },
    points: { crest: [33, 1], head: [33, 9], chest: [33, 31], shoulders: [[19, 23], [46, 23]], back: [20, 28], focus: [52, 28] },
    parts: {
      tail: (k) => join([
        k.solid('M20 40Q16 50 24 55Q21 49 27 46ZM45 40Q50 49 41 54.500Q44 48 38 46Z', ice, { w: 0.7 }), shard(k, c.m, [[25, 39], [40, 39], [37, 47], [33, 56], [28, 47]], [[31, 41], [33, 55]]), k.line('M18 48Q32 55 46 47', ice[0], 1, 0.55),
      ]),
      armB: (k) => join([shard(k, c.d, [[14, 18], [21, 25], [20, 35], [13, 42], [9, 30]], [[14, 28], [13, 41]]), shard(k, ice, [[5, 36], [9, 40], [6, 49], [2, 43]], [[5, 41], [6, 48]], 0.7)]),
      torso: (k) => join([
        k.glow(33, 32, 19, c.light, 0.45), shard(k, c.d, [[20, 20], [14, 14], [16, 26], [23, 32]], [[17, 22], [22, 31]]), shard(k, c.d, [[45, 20], [52, 12], [50, 26], [42, 32]], [[48, 21], [43, 31]]),
        shard(k, c.m, [[22, 20], [33, 17], [45, 20], [47, 29], [41, 40], [33, 44], [24, 40], [19, 29]], [[29, 27], [33, 43]]),
        k.flat('M33 17L45 20L47 29L37 27Z', '#ffffff', 0.16), k.line('M19 29L29 27L37 27L47 29M37 27L33 43', c.m[0], 0.8, 0.7),
        k.solid('M33 23.500L39.500 30.500L33 38.500L26.500 30.500Z', ice, { w: 0.9 }), k.glow(33, 31, 9, '#ffffff', 0.8), k.flat('M33 26.500L36.500 30.500L33 35L29.500 30.500Z', '#ffffff', 0.95),
      ]),
      head: (k) => join([
        shard(k, c.d, [[25, 9], [19, 0], [28, 5]], [[23, 4], [27, 6]], 0.8), shard(k, c.d, [[41, 7], [49, -1], [43, 12]], [[45, 4], [43, 11]], 0.8),
        shard(k, c.m, [[33, -4], [41, 5], [43, 13], [36, 21], [28, 19], [24, 10]], [[32, 7], [33, 20]]), k.glare('M28.500 11L35 13L31 15.500ZM42 10.500L37 13L41 15Z', 35.500, 13, '#ffffff', 8),
      ]),
      armF: (k) => join([
        shard(k, c.m, [[50, 16], [57, 26], [55, 36], [48, 43], [44, 30]], [[49, 28], [48, 42]]), k.glow(52, 28, 7, c.light, 0.6), shard(k, ice, [[60, 34], [64, 39], [61, 48], [57, 42]], [[60, 40], [61, 47]], 0.7), shard(k, ice, [[60, 14], [63, 18], [61, 24], [58, 19]], [[60, 19], [61, 23]], 0.6),
      ]),
    },
  };
};

const ember = (k, x, y, c) => join([k.glow(x, y, 9.500, c.light, 0.75), k.solid(`M${x - 4.200} ${y + 1}Q${x - 5} ${y - 4} ${x - 1.500} ${y - 9}Q${x} ${y - 5} ${x + 2} ${y - 7}Q${x + 5.500} ${y - 2} ${x + 4} ${y + 1.500}Q${x} ${y + 5.500} ${x - 4.200} ${y + 1}Z`, c.a, { w: 0.9 }), k.dot(x, y, 2, '#fff6cf')]);

export const fury = (c) => {
  const glass = tone(c.d[1], 0.55, -0.6);
  return {
    rig: 'biped', thigh: THIGH, pivots: { ...BIPED, cape: [28, 27] },
    points: { crest: [35, 4], head: [34, 13], chest: [32, 33], shoulders: [[23, 26], [41, 26]], back: [21, 30], focus: [51, 38] },
    parts: {
      cape: (k) => join([
        shard(k, glass, [[28, 27], [10, 4], [8, -6], [22, 12]], [[13, 5], [26, 24]]), shard(k, glass, [[27, 29], [1, 14], [-8, 12], [6, 22]], [[4, 18], [24, 28]]), shard(k, glass, [[27, 32], [2, 31], [-5, 36], [12, 37]], [[6, 34], [24, 33]]),
        shard(k, glass, [[36, 26], [51, 3], [55, -5], [45, 18]], [[49, 7], [38, 25]]), k.vein('M23 23L14 9M20 26L5 18M20 33L6 34M40 21L49 6', c.light, 0.9),
      ]),
      thigh: (k) => k.solid('M3.500 3.500Q8 0.500 12.500 3.500L10.800 12.600Q8 14.600 5.500 12.600Z', c.m),
      shin: (k) => join([k.solid('M4.600 3Q8 1.200 11.400 3L10 8.500L16 12.500H4.500L6 8.500Z', glass), k.solid('M5 3.500L8 -1L11 3.500L8 8Z', glass, { w: 0.8 }), k.vein('M8 6.500L8.500 10.500', c.light, 0.8)]),
      armB: (k) => join([k.solid(taper(24, 28, 17, 34, 3.200, 2.600), c.m), k.solid(taper(17, 34, 14, 40, 3, 2.200), glass), k.solid('M15.500 33L8.500 30L13.500 37Z', glass, { w: 0.8 }), k.solid('M11 40L9.500 46L13 42.500L14 47L16 42.500L18.500 45L17.500 39Z', glass, { w: 0.8 }), ember(k, 12, 46, c)]),
      torso: (k) => join([
        k.solid('M23 25Q32 20 41 25L43 32L37.500 39L40 44Q32 48 25 44L26.500 38L21 32Z', c.m), k.solid('M24 41Q32 45 40 41L43 50L37 46L33 54L28 46L22 50Z', glass),
        k.solid('M23.500 24.500L31 23L31.500 32L26 34L21.500 30ZM34 23L41 24.500L42.500 30L38 34L33.500 32Z', glass, { w: 0.8 }), k.glow(32.500, 33, 10, c.light, 0.6), k.vein('M32.500 25L30.500 30L34.500 34L31.500 39L33 44M30.500 30L26 31M34.500 34L39 32.500', c.light, 1.200),
      ]),
      head: (k) => join([
        k.solid('M27 9Q15 7 15 -7Q20 1 30 3ZM42 7Q54 4 54 -8Q48 0 39 2Z', glass), k.line('M18 -1L21 -1.500M22 4L24.500 1.500M51 -1L48 -1.500M47 4L45 1.500', c.light, 0.9),
        k.solid('M25 12C25 1 43 0 44 11L42 18L36 25L30 22.500L26.500 17Z', c.m), k.solid('M27 7L35 11L43 6L43 10L36 14.500L27 11Z', glass, { w: 0.8 }), k.glare('M28.500 12L35 14.500L31 17ZM43 11.500L37 14.500L41 16.500Z', 36, 14.500, c.light, 8), k.vein('M32 20.500L35 19.500L38 20.500', c.light, 0.9),
      ]),
      armF: (k) => join([k.solid(taper(40, 28, 45, 35, 3.300, 2.700), c.m), k.solid(taper(45, 35, 50, 38, 3, 2.200), glass), k.solid('M46 33L43 26L50 34Z', glass, { w: 0.8 }), ember(k, 53.500, 37, c), k.solid('M49 35L55.500 32.500L52 37L57.500 39L51.500 40L54 44L48 40.500Z', glass, { w: 0.8 })]),
      pads: (k) => join([shard(k, glass, [[27, 23], [20, 13], [14, 20], [20, 31]], [[20, 21], [21, 30]], 0.9), shard(k, glass, [[37, 23], [45, 13], [51, 21], [43, 31]], [[44, 21], [43, 30]], 0.9)]),
    },
  };
};
