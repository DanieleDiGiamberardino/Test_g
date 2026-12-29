// Mastro Ossidiana (Fucina) e Divoratore Abissale (Fornace): il fuoco che lavora e il fuoco che mangia
import { join, poly, taper, BONE, DARK_LEATHER, LEATHER, WOOD } from '../foes/palette.js';
import { IRON } from '../mobKit.js';
import { HALL, HEAVY, fist, fissure, greave } from './bossKit.js';

const GLASS = ['#867b8e', '#2c2632', '#0c090f'];
const LAVA = ['#fff0b4', '#ff8a2a', '#96290a'];
const COPPER = ['#ffc08a', '#a8562a', '#451a0a'];
const BRAWN = ['#8d6a5c', '#4b3029', '#1c0f0c'];

// Fabbro tozzo: incudine sulle spalle, barba di fuoco, grembiule, maglio enorme
export const smith = (c) => ({
  rig: 'brute', size: HALL, aim: 0.26, waist: [32, 46], light: c.light, pivots: { ...HEAVY, head: [37, 26], cape: [28, 22] },
  points: { crest: [38, 7], head: [38, 17], chest: [32, 38], shoulders: [[13, 25], [51, 25]], back: [9, 32], focus: [62, 9] },
  parts: {
    // L'incudine
    cape: (k) => join([
      k.solid('M-6 3L4 5H41L49 0L48 9Q40 14 35 14.500L33 20L37 25H10L14 20L12 14.500Q1 13 -6 3Z', IRON), k.line('M5 7.500H40', IRON[0], 1.200, 0.9), k.line('M13 14.500H34M14.500 20H32', IRON[2], 1.100), k.solid('M2 6H12L11 12.500Q5 11.500 2 6Z', IRON, { w: 0.7 }), k.rune('M18 11L20.500 8.500L23 11M27 8.500V11.500', c.light, 0.8), k.trim('M12 23L10 34M35 23L39 32', DARK_LEATHER, 2),
    ]),
    legB: greave(23, BRAWN, GLASS, COPPER), legF: greave(42, BRAWN, GLASS, COPPER),
    armB: (k) => join([
      k.solid(taper(15, 27, 5.500, 36, 6.200, 5.200), BRAWN), k.solid(taper(5.500, 36, 7, 45, 5.800, 5.500), LEATHER), k.trim('M0 38.500Q5 41 11 38.500M1 43.500Q6.500 46 12.500 43.500', COPPER, 0.9), k.line('M9 28Q6 30 4.500 33', BRAWN[0], 0.9, 0.8), fist(k, 7.500, 48.500, GLASS, 4.600),
    ]),
    torso: (k) => join([
      k.solid('M12 28Q14 18 32 17.500Q50 18 52 28Q53 39 47 47Q32 52 17 47Q11 39 12 28Z', BRAWN), k.line('M17 27Q23 31 30 29M34 29Q42 31 48 27', BRAWN[2], 1, 0.8), k.line('M16 25Q20 21 27 20.500', BRAWN[0], 0.9, 0.8),
      k.solid('M22 27Q32 31 43 27L46 41L48.500 54Q33 59 17 54L19 41Z', LEATHER), k.line('M22 44L20.500 53M43 44L45 53', LEATHER[2], 1, 0.8), k.trim('M22 27L16 21M43 27L49 21', DARK_LEATHER, 1.800), k.trim('M18 53Q33 57.500 47.500 53', COPPER, 0.8), k.solid('M24 45L31 46V52.500L24.500 51.500Z', DARK_LEATHER, { w: 0.8 }), k.solid(taper(27.500, 49, 27, 42, 0.8, 0.8), IRON, { w: 0.6 }), k.solid(taper(29.500, 49, 30.500, 42.500, 1.100, 0.8), WOOD, { w: 0.6 }),
      k.glow(33, 37, 11, c.light, 0.4), k.solid('M33 32L38 35.500L36.500 41.500H29.500L28 35.500Z', COPPER, { w: 0.9 }), k.vein('M31 38.500L33 35L35 38.500M33 35V40', c.light, 0.7), k.solid('M16.500 41.500Q32 47 48 41.500V44.500Q32 50 16.500 44.500Z', DARK_LEATHER), k.ball(40, 45.500, 1.500, COPPER, 0.7),
    ]),
    head: (k) => join([
      k.solid('M27 19C26 9.500 32 7 38 7C44.500 7 49 11 48 19L47 26H29Z', BRAWN), k.solid('M26 15Q27 5.500 38 5.500Q49 5.500 49.500 14.500Q38 10.500 26 15Z', GLASS), k.solid('M36 5.500L40 5.500L40.500 12H36.500Z', COPPER, { w: 0.7 }), k.trim('M26.300 15Q38 10.500 49.300 14.500', COPPER, 1),
      // Occhiali da fuciniere alzati sul fuoco
      k.ring(35, 18.500, 3.200, 3, COPPER, 1), k.ring(43.500, 18.500, 3, 3, COPPER, 1), k.dot(35, 18.500, 2.400, LAVA[1]), k.dot(43.500, 18.500, 2.200, LAVA[1]), k.dot(34.500, 18, 1, '#fff6cf'), k.dot(43, 18, 1, '#fff6cf'), k.solid(taper(39.500, 21, 41.500, 23, 1.700, 1.900), BRAWN, { w: 0.7 }),
      k.glow(39, 31, 14, c.light, 0.55), k.solid('M28.500 21.500Q32 26 38 24.500Q45 26 48.500 21.500L51 31L46.500 30L47 39L42 35.500L39 45L35.500 36L30.500 40L31 31.500L25.500 33Z', LAVA), k.line('M33 27L32.500 34M38.500 27V37M44 27L45 33', LAVA[2], 0.8, 0.7), k.line('M35.500 26.500Q39.500 24.500 43.500 26.500', '#4a1405', 1.300), k.trim('M36.500 38L41.500 38', COPPER, 1.300),
    ]),
    armF: (k) => join([
      k.solid(taper(53, 55, 61, 15, 1.900, 1.700), WOOD), k.trim('M54 48L57 48.600M57 32L60 32.600', COPPER, 1.200), k.glow(62, 9, 17, c.light, 0.45),
      k.solid('M46.500 3.500L71 6.500L74 9L72.500 18L69 20L45 16.500L43.500 13L44.500 5.500Z', GLASS), k.line('M48 5.500L69 8', GLASS[0], 1, 0.9), k.solid('M44.500 5.500L49 4L47.500 16.500L43.500 13Z', LAVA, { w: 0.8 }), k.solid('M69.500 6.500L74 9L72.500 18L68 20Z', LAVA, { w: 0.8 }), k.trim('M53 4.300L51.500 17.300M65.500 6L63.800 19', COPPER, 1.300), k.vein('M55 11L58 8.500L60 13L63 10.500', c.light, 0.9),
      k.solid(taper(49, 27, 57, 36, 6.200, 5.200), BRAWN), k.solid(taper(57, 36, 56.500, 42, 5.600, 5.200), LEATHER), k.trim('M51.500 38Q57 41 62.500 38.500', COPPER, 0.9), k.line('M51 26Q55 28.500 57 31', BRAWN[0], 0.9, 0.8), fist(k, 56.500, 44.500, GLASS, 4.400),
    ]),
    pads: (k) => join([k.solid('M6 29Q6 18 17 18Q25 21 22 30.500Q13 35 6 29Z', GLASS), k.solid('M42 18.500Q56 16.500 58.500 28Q52 35 43.500 31Q39 24 42 18.500Z', GLASS), k.trim('M7 28.500Q14 33 21.500 29.500M43.500 30Q51 32.500 58 27.500', COPPER, 1), k.vein('M11 22L14.500 24.500L13 28M50 21.500L51.500 25L48.500 28', c.light, 0.8)]),
    wound: fissure(32, 34, c.light, 'M24 32L19 30L16 33M42 32L46 29L49 32M20 38L17 42M46 38L48.500 41M26 24L30 26'),
  },
});

const FLESH = (c) => [c.a[1], c.m[1], '#2b0b03'];
const spikes = (k, list, mat) => list.map(([x, y, tx, ty, w]) => k.solid(taper(x, y, tx, ty, w, 0.3), mat, { w: 0.9 }));

// Massa gobba senza collo: la bocca è il ventre, la testa un grappolo d'occhi, tentacoli sulla schiena
export const devourer = (c) => {
  const skin = FLESH(c);
  return {
    rig: 'brute', size: HALL, peak: -8, waist: [32, 46], focusOn: 'torso', light: '#ffb24a', pivots: { ...HEAVY, head: [42, 18], cape: [24, 24], armF: [51, 28], armB: [14, 28] },
    points: { crest: [44, 3], head: [45, 12], chest: [33, 24], shoulders: [[13, 22], [52, 24]], back: [8, 28], focus: [36, 37] },
    parts: {
      cape: (k) => join([
        ...[['M24 26C10 24 0 20 -3 9C-5 0 2 -5 6 -1', 6, -1], ['M26 22C14 14 12 6 15 -3C17 -9 24 -8 24 -3', 24, -3], ['M22 33C8 36 -6 34 -10 25C-12 19 -8 15 -4 17', -4, 17]].map(([d, x, y]) => join([k.tube(d, skin, 5), k.solid(taper(x - 1.500, y - 0.5, x + 1.500, y + 1, 2.800, 2), LAVA, { w: 0.9 }), k.dot(x + 0.5, y + 0.300, 1, '#fff6cf')])),
        ...[[-2.500, 13], [1, 18.500], [7, 22.500], [14.500, 4], [16, 10.500], [-6.500, 27.500], [0, 32]].map(([x, y]) => k.dot(x, y, 1.100, '#ffb77a', 0.9)),
      ]),
      legB: (k) => join([k.solid('M14 41Q23 36 31 42L30 49L33 52.500V56H12L15 50Z', c.d), k.line('M17 56V53M22 56V53M27 56V53', BONE[1], 1.600)]), legF: (k) => join([k.solid('M33 42Q42 37 50 42L49 49L54 52.500V56H32L35 50Z', c.m), k.line('M38 56V53M43.500 56V53M49 56V53', BONE[1], 1.600)]),
      armB: (k) => join([k.solid(taper(14, 28, 4, 38, 6, 5), c.d), k.solid(taper(4, 38, 5, 48, 5, 4.500), c.d), ...[[0, 49, -3.500, 56], [4, 51, 2.500, 58.500], [8.500, 50, 9, 57.500]].map(([x, y, tx, ty]) => k.solid(taper(x, y, tx, ty, 1.800, 0.4), BONE, { w: 0.8 })), k.vein('M6 34L4 38L6.500 42', c.light, 0.8)]),
      torso: (k) => join([
        spikes(k, [[14, 17, 5, 6, 3.500], [22, 12, 17, 0, 3.500], [31, 10, 31, -3, 3.200]], c.d), k.solid('M8 32C6 16 20 8 34 8.500C50 9 60 20 57 34C55 47 46 51 33 51C19 51 10 46 8 32Z', c.m), k.line('M13 25Q17 15 27 12.500', c.m[0], 1, 0.8), k.vein('M16 22L21 19L24 22M48 17L52 21L50 25', c.light, 0.9),
        // Fauci sul ventre
        k.glow(35, 37, 22, '#ff8a2a', 0.5), k.solid('M12.500 34Q22 25.500 35 26Q48 25.500 55 33Q53 48.500 35 50Q17 49.500 12.500 34Z', skin), k.flat('M15 34.500Q24 28.500 35 29Q46 28.500 52.500 34Q49.500 46 35 47Q20 46.500 15 34.500Z', '#210603'), k.glow(35, 39, 13, '#ff9a34', 0.95), k.flat('M27 40Q35 35.500 43 40Q41 45.500 35 46Q29 45.500 27 40Z', LAVA[1], 0.85), k.flat('M31 41Q35 38.500 39 41Q38 44 35 44.500Q32 44 31 41Z', '#fff3bf', 0.95),
        ...[[18, 32.500, 20.500, 39], [23.500, 30.300, 26, 38], [29.500, 29.300, 31, 36], [36, 29.200, 37, 36.500], [42.500, 29.700, 42.500, 37.500], [48.500, 31.500, 46.500, 38.500]].map(([x, y, tx, ty]) => k.solid(poly([[x - 2, y], [x + 2.200, y], [tx, ty]]), BONE, { w: 0.7 })),
        ...[[22, 43.700, 23.500, 38.500], [28, 46, 29, 40.500], [35.500, 46.700, 35.500, 42], [42, 45.700, 41, 40.500], [47.500, 43, 46, 38]].map(([x, y, tx, ty]) => k.solid(poly([[x - 2, y], [x + 2, y], [tx, ty]]), BONE, { w: 0.7 })),
      ]),
      head: (k) => join([
        k.solid('M31 14C31 4 40 1 47 3C55 5 58 12 56 18Q50 25 41 24Q32 22 31 14Z', c.d), spikes(k, [[36, 5, 31, -4, 2.200], [43, 3.500, 43, -6, 2.200], [50, 4.500, 55, -4, 2]], BONE), k.line('M35 9Q39 5 45 5', c.d[0], 0.9, 0.8),
        ...[[41, 12, 2.700], [49, 11.500, 3], [45.500, 17.500, 2.200], [53, 16.500, 1.900], [38, 17.300, 1.600]].map(([x, y, r]) => join([k.glow(x, y, r * 2.400, '#ffb24a', 0.8), k.dot(x, y, r, '#2b0b03'), k.dot(x, y, r * 0.75, '#ffc45a'), k.line(`M${x + 0.300} ${y - r * 0.5}V${y + r * 0.5}`, '#2b0b03', 0.8)])),
      ]),
      armF: (k) => join([k.solid(taper(51, 28, 61, 39, 6.500, 5.500), c.m), k.solid(taper(61, 39, 60, 48, 5.500, 5), c.m), ...[[55.500, 50, 53, 58], [60, 52, 60, 59.500], [64.500, 50.500, 67.500, 57.500]].map(([x, y, tx, ty]) => k.solid(taper(x, y, tx, ty, 2, 0.4), BONE, { w: 0.8 })), k.vein('M57 33L61 37L58.500 42L62 46', c.light, 0.9), k.line('M53 27Q58 30 61 34', c.m[0], 0.9, 0.8)]),
      wound: fissure(33, 20, '#ffd27a', 'M32 19L26 16L20 20M32 19L37 23L42 22M26 16L25 11M14 32L11 37M55 31L52 27'),
    },
  };
};
