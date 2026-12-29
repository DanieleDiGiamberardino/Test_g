// Ossarca Morvane (Santuario delle Ossa) e Titano di Guardia (Cittadella): la morte alta e sottile, il muro di pietra
import { join, poly, taper, BONE, WOOD } from '../foes/palette.js';
import { IRON } from '../mobKit.js';
import { HALL, HEAVY, fissure } from './bossKit.js';

const SHROUD = ['#5d5470', '#2a2437', '#0d0a14'];
const OLD_GOLD = ['#ffe2a0', '#a8782c', '#4c2f0c'];
const bone = (k, x, y, tx, ty, w = 1.6) => join([k.solid(taper(x, y, tx, ty, w, w * 0.85), BONE, { w: 0.9 }), ...[[x, y], [tx, ty]].map(([a, b]) => k.solid(taper(a - 0.9, b, a + 0.9, b, w * 1.250, w * 1.250), BONE, { w: 0.8 }))]);
const claw = (k, x, y) => join([k.solid(taper(x - 1, y, x + 1.300, y, 2.300, 2.100), BONE, { w: 0.9 }), k.line(`M${x - 1} ${y - 1.500}V${y + 1.700}M${x + 1.200} ${y - 1.500}V${y + 1.700}`, BONE[2], 0.7)]);

// Scheletro altissimo: costole a corona intorno al capo, gabbia toracica vuota col fuoco dentro, falce
export const ossarch = (c) => {
  const soul = '#c9a2ff';
  return {
    rig: 'robe', size: HALL, peak: -13, light: soul, pivots: { cape: [32, 24], armB: [22, 27], torso: [32, 52], head: [34, 21], armF: [44, 27], pads: [32, 38] },
    points: { crest: [34, 1], head: [34, 11], chest: [33, 33], shoulders: [[20, 24], [46, 24]], back: [16, 30], focus: [44, -1] },
    parts: {
      // Corona di costole e sudario
      cape: (k) => join([
        k.solid('M24 24Q13 34 11 55L17 51L20 57.500L27 50L33 56.500L39 50L46 57L48 51L54 54Q52 34 44 24Z', SHROUD), k.line('M20 33L16 49M28 36L26 48M40 36L42 49M47 33L50 48', SHROUD[2], 1, 0.8),
        ...[-1, 1].flatMap((s) => [[8, 25, 27, 16, 19, -7], [9, 22, 23, 8, 12.500, -9], [9, 29, 28, 25, 26, 5]].map(([a, b, p, q, x, y]) => k.solid(`M${34 + a * s} ${b}Q${34 + p * s} ${q} ${34 + x * s} ${y}Q${34 + (p - 4.500) * s} ${q + 1} ${34 + (a - 1) * s} ${b - 4}Z`, BONE))),
      ]),
      armB: (k) => join([bone(k, 22, 27, 14, 36), bone(k, 14, 36, 17, 45, 1.400), k.solid('M15 25Q24 23 27 29L20 36L16 44L12.500 38L8 38.500Z', SHROUD), k.trim('M8.500 38L13 37.500L16 43.500', OLD_GOLD, 0.7), claw(k, 17.500, 47), k.line('M16 48.500L14 52M17.500 49L17.500 53M19.500 48.500L21.500 52', BONE[1], 1.200)]),
      torso: (k) => join([
        k.solid('M24 24Q34 19 44.500 24L42 39Q33 44 26 39Z', ['#30253e', '#140d1e', '#06030a']), k.glow(34, 32, 13, soul, 0.75), k.solid('M34 26Q38 31 36.500 35.500Q34 39 31.500 35.500Q30.500 31 34 26Z', ['#ffffff', soul, '#5b2f9a'], { w: 0.7 }),
        k.line('M34 23V41', BONE[2], 3), k.line('M34 23V41', BONE[1], 1.800), ...[[26.500, 22, 46], [30.500, 22.500, 45.500], [34.500, 24, 44], [38, 26, 42]].map(([y, a, b]) => join([k.trim(`M${a} ${y}Q${(a + 32) / 2} ${y + 4.500} 32.500 ${y + 2.500}`, BONE, 1.700), k.trim(`M35.500 ${y + 2.500}Q${(b + 36) / 2} ${y + 4.500} ${b} ${y}`, BONE, 1.700)])),
        k.solid('M24 40Q34 45 44 40L46 47L50 57L43 54L40 59L34 54L28 59L25 54L17.500 57L22 47Z', SHROUD), k.line('M27 47L24 54M41 47L44 54M34 48V53', SHROUD[2], 1, 0.8), k.trim('M23.500 41Q34 46 44.500 41', OLD_GOLD, 1.400), k.solid('M29.500 43.500Q34 41.500 38.500 43.500L37.500 50.500H30.500Z', BONE, { w: 0.9 }), k.dot(32.200, 46.500, 1.100, '#140d1e'), k.dot(35.900, 46.500, 1.100, '#140d1e'), k.line('M32.500 49.300V50.500M34 49.300V50.500M35.500 49.300V50.500', '#140d1e', 0.6),
        k.solid('M20 25Q34 16.500 47.500 25L44 28Q34 22 24 28Z', c.d, { w: 1 }), k.trim('M21 25.500Q34 18 46.500 25.500', OLD_GOLD, 0.8),
      ]),
      head: (k) => join([
        k.solid('M24 10C23.500 0.500 29 -3 35 -3C42 -3 46.500 1 46 9.500Q46 14 43 16L42 22Q38 24.500 31 22.500L29.500 17.500Q25 15.500 24 10Z', BONE), k.line('M27.500 4Q30.500 -0.500 35 -1', '#ffffff', 0.8, 0.8), k.line('M41 -1L39 3L41.500 5.500', BONE[2], 0.9),
        k.flat('M28 9.500Q32.500 6.500 35 11Q33 16.500 29.500 14.500ZM38.500 11Q41 6.500 45 9Q45 14 41 15Z', '#120a1c'), k.flat('M37 14L38.800 17.500H35.300Z', '#120a1c'), k.glow(32, 11.500, 5.500, soul, 0.9), k.glow(41.700, 11.200, 5.500, soul, 0.9), k.dot(32.200, 11.500, 1.300, '#fbf4ff'), k.dot(41.600, 11.200, 1.300, '#fbf4ff'),
        k.line('M31 20H42.500M33 18.500V22M35 18.500V23M37 18.500V23M39 18.500V22.700M41 18.500V22', BONE[2], 0.8), k.trim('M25 6Q35 1.500 45.700 5.500', OLD_GOLD, 1.500), k.gem(36.500, 3.500, 2.200, ['#ffffff', soul, '#5b2f9a']),
      ]),
      armF: (k) => join([
        k.solid(taper(53, 58, 58, -5, 1.500, 1.300), WOOD), k.trim('M54 45L57 45.300M55.500 24L58.500 24.300', OLD_GOLD, 1), k.glow(46, -2, 13, soul, 0.35), k.solid('M57.500 -7Q43 -15 29 -1Q25 4 24 11Q34 0 45 -1Q52 -1 58.500 2Z', ['#fbf8ff', '#a9a2bd', '#423b58']), k.line('M26 7Q35 -3 46 -4.500', '#ffffff', 0.9, 0.9), k.rune('M50 -5L47.500 -2.500M45 -6L43 -3.500', soul, 0.8), k.solid('M55.500 -8L61 -9L60.500 4L56 3.500Z', OLD_GOLD, { w: 0.8 }),
        bone(k, 44, 27, 50, 36), bone(k, 50, 36, 55, 34, 1.400), k.solid('M40 24Q48 22 52 28L57 32L54 40L49 41L46.500 36Q41 33 40 29Z', SHROUD), k.trim('M56.500 32.500L53.700 39.500L49 40.500', OLD_GOLD, 0.7), claw(k, 56, 34),
      ]),
      pads: (k) => join([[19.500, 24, -1], [47, 24, 1]].map(([x, y, s]) => join([k.solid(`M${x - 6} ${y + 4}Q${x - 6} ${y - 5} ${x} ${y - 5.500}Q${x + 6} ${y - 5} ${x + 6} ${y + 4}Q${x} ${y + 7} ${x - 6} ${y + 4}Z`, BONE), k.dot(x - 2, y + 1, 1.300, '#120a1c'), k.dot(x + 2.200, y + 1, 1.300, '#120a1c'), k.line(`M${x - 2} ${y + 4.500}H${x + 2.500}`, BONE[2], 0.8), k.solid(taper(x + 3 * s, y - 4, x + 7 * s, y - 11, 1.700, 0.4), BONE, { w: 0.8 })]))),
      wound: fissure(34, 32, soul, 'M24 25L28 28L25 32M44 25L40 29L43 33M34 40L30 43M34 23L36 27'),
    },
  };
};

const MARBLE = ['#e8f3ec', '#8fa89c', '#374b43'];
const rock = (k, mat, pts, w = 1) => k.solid(poly(pts), mat, { w });
const shard = (k, x, y, tx, ty, w, mat) => {
  const [dx, dy] = [tx - x, ty - y];
  const len = Math.hypot(dx, dy);
  const [nx, ny] = [(-dy / len) * w, (dx / len) * w];
  const [mx, my] = [x + dx * 0.7, y + dy * 0.7];
  return join([k.solid(poly([[x + nx, y + ny], [mx + nx * 1.200, my + ny * 1.200], [tx, ty], [mx - nx * 1.200, my - ny * 1.200], [x - nx, y - ny]]), mat, { w: 0.9 }), k.line(`M${x} ${y}L${(mx + tx) / 2} ${(my + ty) / 2}`, '#ffffff', 0.7, 0.8)]);
};

// Colosso squadrato: blocchi di marmo e bronzo verde, scudo a torre davanti, cristalli sulle spalle, testa a feritoia
export const titan = (c) => {
  const gem = ['#f2fff8', '#5fe0ac', '#0f6b48'];
  return {
    rig: 'brute', size: HALL, peak: -9, front: ['armB'], aimB: 0.12, waist: [32, 46], light: '#7dffc8', pivots: { ...HEAVY, armB: [14, 24], armF: [51, 24], head: [36, 18] },
    points: { crest: [37, 1], head: [37, 9], chest: [36, 32], shoulders: [[14, 18], [52, 18]], back: [12, 26], focus: [61, 47] },
    parts: {
      cape: (k) => join([k.glow(30, 8, 22, '#5fe0ac', 0.35), shard(k, 20, 20, 9, -3, 3.400, gem), shard(k, 28, 16, 24, -8, 3.800, gem), shard(k, 46, 16, 51, -8, 3.600, gem), shard(k, 53, 20, 64, 0, 3.200, gem)]),
      legB: (k) => join([rock(k, c.d, [[14, 40], [31, 40], [31, 48], [33, 56], [12, 56], [14, 48]]), k.trim('M14.500 48H31', c.gold, 1.300), k.line('M22 50V55', c.d[2], 1)]), legF: (k) => join([rock(k, MARBLE, [[34, 40], [51, 40], [51, 48], [54, 56], [32, 56], [34, 48]]), rock(k, c.m, [[36, 41], [49, 41], [47.500, 47], [37.500, 47]], 0.8), k.trim('M34 48.500H51.500', c.gold, 1.300), k.line('M42.500 50.500V55.500', MARBLE[2], 1)]),
      torso: (k) => join([
        rock(k, MARBLE, [[13, 15], [24, 10], [47, 10], [56, 15], [57, 27], [50, 37], [49, 44], [18, 44], [16, 37], [10, 27]], 1.100), k.flat('M15 17L25 12L46 12L44 17L20 22Z', MARBLE[0], 0.45), k.line('M10.500 27H22M57 27H49M18 37H27M50 37H44', MARBLE[2], 1, 0.8),
        rock(k, c.m, [[23, 15], [49, 15], [51, 26], [43, 38], [29, 38], [21, 26]]), k.trim('M23 15H49L51 26L43 38H29L21 26Z', c.gold, 0.9), k.glow(36, 26, 13, '#5fe0ac', 0.7), rock(k, gem, [[36, 18], [42, 25], [36, 34], [30, 25]], 0.9), k.flat('M36 20.500L36 31L32 25Z', '#ffffff', 0.6), k.rune('M26 20L24.500 25.500M46 20L47.500 25.500', '#9dffd9', 0.8),
        rock(k, c.d, [[19, 40], [48, 40], [47, 48], [38, 47], [34, 53], [29, 47], [20, 48]]), k.trim('M19 41.500H48', c.gold, 1.300),
      ]),
      head: (k) => join([rock(k, MARBLE, [[28, 5], [32, -1], [43, -1], [47, 5], [46, 15], [41, 20], [33, 20], [28.500, 15]]), rock(k, c.m, [[34.500, -5], [40, -5], [41, 6], [38, 14], [34.500, 6]], 0.9), k.trim('M34.500 -5L34.500 6L38 13.500L41 6L40 -5', c.gold, 0.6), k.flat('M30 8.500H46V12H30Z', '#071a12'), k.glare('M31 9.200H36V11.300H31ZM40 9.200H45V11.300H40Z', 38, 10.300, '#7dffc8', 9), k.line('M33 15.500H42M34 17.800H41', MARBLE[2], 0.9), k.line('M30 5L33 0.500', MARBLE[0], 0.9)]),
      armF: (k) => join([
        rock(k, MARBLE, [[47, 18], [58, 18], [62, 26], [59, 34], [49, 32]]), rock(k, c.d, [[50, 31], [62, 31], [64, 38], [50, 38]]), k.trim('M50 34.500H63', c.gold, 1.200), rock(k, MARBLE, [[48, 38], [65, 37], [70, 43], [69, 53], [63, 57], [52, 57], [47, 51]], 1.100), k.flat('M50 40L64 39L67 43L52 45Z', MARBLE[0], 0.45), k.line('M53 57V51M58.500 57V51M64 56V50.500', MARBLE[2], 1.100), k.glow(59, 47, 9, '#5fe0ac', 0.5), k.rune('M56 45L59 42.500L62 45L59 49Z', '#9dffd9', 0.9),
      ]),
      // Scudo a torre: copre mezza figura
      armB: (k) => join([
        rock(k, MARBLE, [[8, 18], [19, 18], [19, 29], [7, 29]]), k.solid('M-9 17L6 11L21 17L22 52L6 60L-10 52Z', IRON), k.solid('M-6 19.500L6 14.500L18 19.500L19 50L6 56.500L-7 50Z', c.m), k.trim('M-6 19.500L6 14.500L18 19.500L19 50L6 56.500L-7 50Z', c.gold, 0.9), k.line('M6 16V55M-6.500 34H18.500', c.m[2], 1.300, 0.8),
        k.glow(6, 34, 13, '#5fe0ac', 0.5), rock(k, OLD_GOLD, [[6, 23], [14, 34], [6, 46], [-2, 34]]), rock(k, gem, [[6, 27.500], [10.500, 34], [6, 41], [1.500, 34]], 0.8), k.flat('M6 29.500V38.500L3 34Z', '#ffffff', 0.6), ...[[-5.500, 22], [17.500, 22], [-6, 47.500], [18, 47.500]].map(([x, y]) => k.ball(x, y, 1.300, c.gold, 0.6)), k.line('M14 50L11 47.500L13 45', IRON[2], 0.9),
      ]),
      pads: (k) => join([rock(k, MARBLE, [[2, 24], [4, 13], [13, 7], [23, 10], [25, 20], [18, 27], [8, 28]]), rock(k, c.m, [[6, 14.500], [13, 9.500], [21, 12], [19, 16], [9, 19]], 0.8), k.trim('M3 23L8.500 26.500L17.500 25.500L24 19.500', c.gold, 1), rock(k, MARBLE, [[43, 19], [46, 9], [56, 7], [65, 14], [66, 25], [58, 29], [48, 26]]), rock(k, c.m, [[48, 12], [55.500, 9.500], [62, 14.500], [59, 19], [50, 16.500]], 0.8), k.trim('M44 19.500L49 24.500L58 27L65 23.500', c.gold, 1)]),
      wound: fissure(36, 27, '#9dffd9', 'M36 26L30 21L24 23L18 18M36 26L42 21L48 23L54 19M30 33L26 38L20 37M42 33L46 39'),
    },
  };
};
