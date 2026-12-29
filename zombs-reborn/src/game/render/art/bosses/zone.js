// Boss del mondo aperto: Re dei Ratkin, Signore delle Ceneri, Cacciatore del Vuoto; più l'Obelisco Corrotto
import { arm, hand, join, taper, BONE, DARK_LEATHER, LEATHER, WOOD, NIGHT } from '../foes/palette.js';
import { ratHead, ratLeg, ratTail, RAT_PIVOTS } from '../foes/beasts.js';
import { FUR, IRON, GOLD, tone } from '../mobKit.js';
import { WORLD, HEAVY, greave, plateArm, fissure } from './bossKit.js';

const PINK = ['#ffcbd6', '#d98a98', '#7c3f4e'];

// Pancione, corona, ermellino e mazza chiodata: lo sciame ha un padrone
export const king = (c) => {
  const royal = c.isVoid ? c.d : ['#c4476a', '#7a1838', '#320716'];
  return {
    rig: 'rat', size: WORLD, aim: 0.5, waist: [32, 48], light: '#ffd24a', pivots: { ...RAT_PIVOTS, cape: [28, 27], head: [36, 27], armF: [47, 37], armB: [25, 34], legB: [24, 47], legF: [39, 47] },
    points: { crest: [35, 5], head: [38, 14], chest: [32, 41], shoulders: [[21, 28], [46, 17]], back: [14, 34], focus: [68, 14] },
    parts: {
      cape: (k) => join([
        k.solid('M29 24Q12 27 6 41L-1 56L7 53.500L11 57L18 52.500L24 56L33 38Z', royal), k.line('M20 31L8 51M25 32L16 51', royal[2], 1, 0.8), k.line('M17 31Q10 37 7 46', royal[0], 0.7, 0.7),
        k.solid('M-1.500 56.500L6 50.800L11 53.500L17.500 49L25 53L24.500 57L18 54.500L11.500 58.500L6.500 55.500Z', FUR), ...[[5, 54], [11.500, 56], [18, 52]].map(([x, y]) => k.flat(`M${x - 0.6} ${y - 1.400}L${x + 0.7} ${y - 1.400}L${x} ${y + 1.200}Z`, '#1a1520')),
      ]),
      tail: ratTail,
      armB: (k) => join([arm(k, [[25, 34], [17, 41], [21, 47]], c.d, c.d, 3.400), k.trim('M17.500 45.500L22.500 44', c.gold, 1.200), hand(k, [21.500, 47.500], PINK, 2.700), k.line('M20 49L19 51.500M22 49.500L22 52M24 49L25 51', BONE[1], 0.9)]),
      legB: ratLeg(24, c), legF: ratLeg(39, c),
      torso: (k) => join([
        k.solid('M13 42C11 28 22 23 34 24C47 25 53 34 50.500 44C48 53 38 55 30 54.500C20 54 14 51 13 42Z', c.m), k.solid('M28 30C41 28 50 36 47.500 45Q42 53 32 52.500Q24 48 24 39Q24 33 28 30Z', tone('#cdb09c'), { rim: 0.4 }),
        k.line('M31 34L33.500 36M36 33.500L38 36M33 39L35.500 41M41 37L42.500 39.500', '#7d6252', 0.9, 0.7), k.line('M16 38L20 39.500M15.500 43L20 43.500M17.500 47.500L21.500 47', c.m[2], 0.9, 0.7),
        k.solid('M13.500 43Q32 50.500 50.500 42L49.500 47Q33 55 15.500 48.500Z', DARK_LEATHER), k.trim('M14 44Q32 51 50 43.300', c.gold, 0.7), k.solid('M28 45L37 44.500L38 52L29 53Z', c.gold), k.gem(33, 48.700, 2, c.a), k.dot(20, 48, 0.8, c.gold[0]), k.dot(45, 47, 0.8, c.gold[0]),
        k.solid('M17 29Q21 21 33 21Q46 22 50 31L45 34L42 31L38 35L33 31.500L28 35L25 31L20 33.500Z', FUR), ...[[23, 28], [30, 27], [37, 29], [44, 29.500]].map(([x, y]) => k.flat(`M${x - 0.6} ${y - 1.300}L${x + 0.7} ${y - 1.300}L${x} ${y + 1.300}Z`, '#1a1520')),
        k.ball(35, 34.500, 2, c.gold, 0.8), k.trim('M31 32.500Q34 36 39 33.500', c.gold, 0.6),
      ]),
      head: (k) => join([
        k.at(-3, 1.500, () => ratHead(k, c, '#ff8a4a')), k.line('M40 19.500L45 25M42.500 19L41 23.500', '#e3a7a2', 0.8),
        k.solid('M24.500 14L21.500 1.500L28 6.500L32.500 -1L36.500 5.500L43 0.500L43.500 12.500Q34 7.500 24.500 14Z', c.gold), k.trim('M24.500 13.500Q34 7 43.500 12', c.gold, 1.200), k.gem(33.500, 7, 1.900, ['#ffc2d0', '#a81d48', '#430619']), k.dot(28, 8.800, 0.9, '#a8e4ff'), k.dot(39.500, 7.200, 0.9, '#a8e4ff'),
      ]),
      armF: (k) => k.at(5, 3, () => join([
        k.solid(taper(50, 50, 61, 17, 1.600, 1.400), WOOD), k.trim('M52 43L55 44M55 33L58 34', c.gold, 1), ...[[62, 1], [70, 5], [72, 12], [68, 19], [55, 5], [54, 13]].map(([x, y]) => k.solid(taper(63, 11, x, y, 2.600, 0.4), c.iron, { w: 0.8 })),
        k.ball(63, 11, 5.800, c.iron, 1), k.trim('M57.800 12.500Q63 15.500 68.500 11.500', c.gold, 1), k.solid(taper(49.500, 50, 49.500, 51, 2, 2), c.gold, { w: 0.8 }),
        arm(k, [[41, 34], [47, 41], [54, 41]], c.m, c.m, 3.600), k.trim('M50.500 38L51.500 44', c.gold, 1.500), hand(k, [54.500, 41], PINK, 2.900), k.ring(55.500, 42.500, 1.100, 0.9, c.gold, 0.7),
      ])),
      pads: (k) => k.at(-1, 6, () => join([k.solid('M37 26Q47 23 50 33Q46 38.500 39 35.500Q35 30 37 26Z', c.iron), k.trim('M38.500 34.500Q45 37 49.500 32.500', c.gold, 0.9), k.solid('M42 26L46.500 19.500L46.500 28Z', c.iron, { w: 0.8 }), k.ball(43, 30.500, 1.300, c.gold, 0.7)])),
      wound: fissure(31, 41, c.light, 'M31 41L25 37L20 38M31 41L37 38L43 40M31 41L29 47L24 49'),
    },
  };
};

const SOOT = ['#7d7672', '#37322f', '#100d0c'];
const MOLTEN = ['#fff0b4', '#ff8a2a', '#8c2606'];

// Armatura annerita su un corpo di brace: spalle a lame, corna, spadone rovente alzato
export const ashLord = (c) => {
  const plate = c.isVoid ? c.m : SOOT;
  const under = c.isVoid ? c.d : ['#5a3a2c', '#2a1812', '#0c0605'];
  const blade = c.isVoid ? ['#fff6cf', '#8f7ff0', '#2f2589'] : MOLTEN;
  const cloth = c.isVoid ? c.d : ['#b4531f', '#5e230d', '#210a04'];
  return {
    rig: 'brute', size: WORLD, aim: 0.32, waist: [32, 44], pivots: { ...HEAVY, armF: [53, 27] },
    points: { crest: [34, 5], head: [34, 14], chest: [32, 34], shoulders: [[14, 24], [51, 24]], back: [11, 32], focus: [70, 9] },
    parts: {
      cape: (k) => join([
        k.solid('M19 21Q6 31 3 57L9.500 51.500L13 58L20 50L26 56.500L33 50L39 57L47 49L46 22Z', cloth), k.line('M17 29L10 49M24 34L20 48M42 32L41 50', cloth[2], 1.100, 0.8),
        k.rune('M3.500 56.500L9.500 51L13 57L20 49.500L26 56L33 49.500L39 56.500L46.500 49', c.light, 0.7), ...[[1, 47], [6, 39], [48, 55]].map(([x, y]) => k.dot(x, y, 0.8, '#ffc27a')),
      ]),
      legB: greave(23, under, plate, c.gold), legF: greave(41, under, plate, c.gold),
      armB: (k) => plateArm(k, [[15, 26], [7.500, 35], [11, 43]], under, plate, c.gold),
      torso: (k) => join([
        k.solid('M17 22Q32 15.500 48 22L50 32L45 44Q32 48 20 44L14.500 32Z', plate), k.solid('M20 41.500Q32 46 45 41.500L48 50L40 48.500L33 55L25.500 48.500L17 50Z', plate), k.line('M25 45L24 49M40.500 45L41.500 49M33 46.500V53', plate[2], 0.9),
        k.glow(32.500, 32, 15, c.light, 0.6), k.solid('M32.500 24.500L38.500 32L32.500 41L26.500 32Z', blade, { w: 0.9 }), k.flat('M32.500 28L35.500 32L32.500 37L29.500 32Z', '#fff6cf', 0.9),
        k.vein('M26 32L20 29.500M39 32L45.500 29.500M27.500 36L21.500 38.500M37.500 36L43.500 38.500', c.light, 0.8), k.line('M18.500 24.500Q32 18.500 46.500 24.500', plate[0], 0.8, 0.6),
        k.trim('M19 42.500Q32 47 46 42.500', DARK_LEATHER, 2.200), k.solid('M29 42L36.500 42L35.500 48H30Z', c.gold, { w: 0.8 }), k.line('M31 44.500H34.500', c.gold[2], 0.8),
      ]),
      head: (k) => join([
        k.solid('M26 12Q14 13 9.500 0.500Q18 5 30 6Z', BONE), k.solid('M42.500 10Q54 10 59 -1.500Q61 12 45 17Z', BONE), k.line('M14 5.500L15.500 9M18 6.500L19.500 11M54 4L55 8M50 7L51 11.500', BONE[2], 0.8),
        k.glow(35, 17, 13, c.light, 0.4), k.solid('M23.500 17C22 5 28 3 34.500 3C42 3 47 6 46 17L45 25L36 30L25 26Z', plate), k.solid('M33 3L37.500 3L39 14L36.500 30L34.500 15Z', plate, { w: 0.8 }), k.flat('M26.500 14.500L35.500 17.500V21L27.500 19ZM38 17.500L45.700 14.500V18.500L38 21Z', '#0a0504'),
        k.glare('M29 16.300L35 18.300V20L29.500 18.800ZM38.500 18.300L44.500 16.300L44 18.500L38.500 20Z', 37, 18, c.light, 8), k.line('M29 22.500V26M31.500 23V27M41 23V27M43.300 22.500V25', '#0a0504', 0.9), k.trim('M24 13.500L35.500 16.500L46 13.500', c.gold, 0.8),
      ]),
      armF: (k) => k.at(6, 1, () => join([
        k.glow(61, 18, 16, c.light, 0.45), k.solid('M53.500 35.500L59.500 7L66 -1L67.500 9L60.500 37.500Z', blade), k.line('M64.500 4L57 35', '#fff8d8', 0.9), k.line('M60.500 9L63 11.500M58.800 17.500L62 19.500M57.200 25.500L60.500 27', blade[2], 0.8),
        k.solid('M48 33Q55 34 65.500 38.500L64 42L56 40L47 37.500Z', c.gold), k.solid(taper(55, 40, 52.500, 49, 1.400, 1.300), DARK_LEATHER), k.ball(52, 50.500, 2, c.gold, 0.8), plateArm(k, [[46, 26], [54, 35], [54, 41]], under, plate, c.gold),
      ])),
      pads: (k) => join([
        k.solid('M4 28L-1 16L8 20L9 10L18 17Q25 21 21.500 29.500Q12 34.500 4 28Z', plate), k.solid('M43 18L52 10L54.500 18.500L64 14L61 29Q52 34.500 43.500 30.500Q39 23 43 18Z', plate), k.rune('M5.500 27Q13 32 21 28.500M44 29.500Q52 32.500 60 27.500', c.light, 0.8),
        k.line('M9 21L10.500 26M52 19L52 25', plate[2], 0.9), k.trim('M17.500 18.500Q22.500 23 20.500 29M43.500 18.500Q40.500 23.500 44 29.500', c.gold, 0.7),
      ]),
      wound: fissure(32, 33, c.light, 'M26 24L22 27L24 31M40 24L43 27L41 31M24 37L21 41M41 37L45 40M32.500 41L30 45'),
    },
  };
};

const DUSK = ['#8d84e0', '#3c3596', '#15113f'];
const BOLT = ['#ffffff', '#ffe98a', '#a87a14'];

// Alto e sottile, cappuccio a due punte e arco di luce: un predatore, non un soldato
export const hunter = (c) => ({
  rig: 'robe', size: 0.8, light: c.light, pivots: { cape: [30, 25], armB: [24, 29], torso: [32, 52], head: [33, 25], armF: [41, 30], pads: [32, 40] },
  points: { crest: [34, 4], head: [32, 13], chest: [32, 37], shoulders: [[21, 28], [43, 28]], back: [16, 36], focus: [58, 30] },
  parts: {
    cape: (k) => join([
      k.solid('M29 22Q14 28 10 42L1 55L9.500 52.500L12 58.500L20 51.500L25 56L36 34Z', c.d), k.line('M22 31L11 51M27 34L19 50', c.d[2], 1, 0.8), k.rune('M1.500 54.500L9.500 52L12 58L20 51', c.light, 0.6),
      ...[[4, 24, 4.500], [10, 10, 3.500], [-2, 39, 3]].map(([x, y, s]) => join([k.glow(x, y, s * 2, '#818cf8', 0.6), k.solid(`M${x} ${y - s * 1.500}L${x + s * 0.8} ${y}L${x} ${y + s * 1.500}L${x - s * 0.8} ${y}Z`, DUSK, { w: 0.8 }), k.line(`M${x} ${y - s * 0.8}V${y + s * 0.8}`, c.light, 0.7)])),
    ]),
    armB: (k) => join([arm(k, [[24, 29], [27, 37], [38, 32.500]], c.m, DARK_LEATHER, 3), k.trim('M32 32.500L34 37', c.a, 0.8), hand(k, [39, 32], NIGHT, 2.300)]),
    torso: (k) => join([
      k.solid('M23.500 26Q32 21 41 26L42 39L49 56L42.500 53L39 58L33.500 52.500L28 58L24 53L15.500 56L22 39Z', c.m), k.line('M25 44L20 53M39 44L43 53M33 44V52', c.m[2], 1, 0.8), k.line('M23.500 40L17.500 54', c.m[0], 0.7, 0.7),
      k.solid('M26 27L39 27L38 40L32.500 45L27 40Z', NIGHT, { w: 0.9 }), k.trim('M26 27L32.500 34L39 27M32.500 34V44', c.a, 0.8), k.solid('M22 38.500Q32 42.500 42.500 38.500V42Q32 46 21.500 42Z', DARK_LEATHER), k.gem(32.500, 42, 2, c.a),
      k.solid('M37 40.500L42 39.500L43 48L38.500 49.500Z', LEATHER, { w: 0.8 }), k.line('M39 41V38M41 40.500V37.500', c.a[1], 0.9),
    ]),
    head: (k) => join([
      k.solid('M46 19C48 8 41 2 33 2.500C25 3 20 7 9 1.500C15 7 14 9 6 10.500C13 13 17 13 19 17C19.500 26 26 30.500 34 29.500C42 29 45 25 46 19Z', c.m), k.line('M14 5.500Q20 8.500 22 14M12 11Q18 11.500 21 17', c.m[2], 0.9, 0.8), k.line('M24 6.500Q30 4 37 5.500', c.m[0], 0.8, 0.8),
      k.flat('M27 15Q34 7.500 42.500 12Q46.500 18 42.500 24Q36 29 30 24.500Q25.500 20 27 15Z', '#05030f'), k.trim('M27 15Q34 7.500 42.500 12Q46.500 18 42.500 24', c.a, 0.8),
      k.glare('M29.500 16L36.500 19L31.500 20.800ZM43.500 16L38.500 19L42.500 20.800Z', 37, 18.800, c.light, 8), k.solid('M36.500 11L38.300 14L36.700 17L35 14Z', BOLT, { w: 0.6 }),
    ]),
    armF: (k) => join([
      k.glow(57, 30, 17, '#6366f1', 0.4), k.solid('M50 -1Q66 7 62.500 24L65.500 30L62.500 36Q66 53 50 61Q59 50 58 37L55.500 30L58 23Q59 10 50 -1Z', DUSK), k.trim('M52 1.500Q63.500 9 60.500 24M60.500 36Q63.500 51 52 58.500', c.a, 0.6),
      k.line('M50.500 0L41 32L50.500 60', '#fff6cf', 0.6), k.solid('M38 31L60 28.800L60 26L69 30L60 33.500V31.300L38 33Z', BOLT, { w: 0.7 }), k.glow(64, 30, 8, c.light, 0.8),
      k.solid('M38 27.500Q43 26 46 29.500L57 28L57.500 33L47 36.500Q39 36 38 32Z', c.m), k.trim('M50 29L51 35', c.a, 0.9), hand(k, [58, 30.500], NIGHT, 2.500),
    ]),
    pads: (k) => join([
      k.solid('M15 33Q14 24 24 23Q29 26 26.500 32L20 35Z', DUSK), k.solid('M15.500 27L8.500 22L18.500 23.500Z', DUSK, { w: 0.8 }), k.solid('M38 23.500Q48 22 48.500 31Q44 35.500 39 32.500Q36 27 38 23.500Z', DUSK), k.trim('M15.500 32.500L20 34L26 31M39 32Q44 34.500 48 30.500', c.a, 0.7),
    ]),
    wound: fissure(32, 34, c.light, 'M32 34L27 31M32 34L38 36L41 34M32 34L30 39L25 41'),
  },
});

// Monolite spaccato, runa pulsante e catene. Fermo: una figura sola
export const obelisk = (k, c) => {
  const rune = 'M32 13L28 21L36 27L29 35L33 45';
  return join([
    k.glow(32, 28, 30, c.light, 0.4), k.solid('M12 51L20 47.500L45 47.500L52 51L56 58H8Z', c.d), k.line('M20 51.500L18 57M44 51L47 57', c.d[2], 1),
    k.solid('M21 52L25 13L31.500 0.500L33.500 1L40 12L44 52Z', c.m), k.flat('M33.500 1L40 12L44 52H35L34 14Z', c.m[2], 0.5), k.line('M26 14L31.500 3.500M24.500 24L23 43', c.m[0], 1, 0.8), k.line('M25.500 20L29 22.500M41 25L37 30L42 34M24 41L28 43.500', c.m[2], 1.100),
    k.vein(rune, c.light, 1.600), k.line(rune, '#ffe3ea', 0.5), k.glow(32.500, 28, 9, c.light, 0.8), k.gem(32.500, 28, 4, c.a),
    k.trim('M12 31Q22 41 30 37.500M35 38.500Q45 42 53 30.500', IRON, 1.300), k.solid('M8 21L13.500 16.500L17.500 29L13 36.500L7.500 30Z', c.m, { w: 0.9 }), k.solid('M48 19L54.500 16.500L58 30L52 37L47 29Z', c.m, { w: 0.9 }), k.vein('M12.500 22L11.500 30M53 22L52.500 31', c.light, 0.8),
    k.solid('M17 47.500Q32 44 47.500 47.500L46.500 51Q32 48 18 51Z', GOLD, { w: 0.9 }),
  ]);
};
