// Castellana Cremisi (Bastione) e Sovrano del Vuoto (Trono): la guardia del castello e il re che lo aspetta
import { arm, hand, join, taper, DARK_LEATHER, NIGHT, SKIN, WOOD } from '../foes/palette.js';
import { STEEL, GOLD } from '../mobKit.js';
import { HALL, HEAVY, greave, plateArm, fissure } from './bossKit.js';

const RUBY = ['#ffb3c0', '#a81d3f', '#430414'];
const PLUME = ['#ffffff', '#efc8cc', '#94525c'];

// Slanciata: elmo alato, corazza stretta in vita, gonna a lame, alabarda più alta di lei
export const chatelaine = (c) => ({
  rig: 'robe', size: HALL, peak: -8, light: '#ffc9b8', pivots: { cape: [29, 25], armB: [24, 28], torso: [32, 52], head: [33, 23], armF: [41, 29], pads: [32, 38] },
  points: { crest: [34, 1], head: [33, 12], chest: [32, 33], shoulders: [[21, 27], [43, 27]], back: [14, 34], focus: [56, 4] },
  parts: {
    cape: (k) => join([
      k.solid('M29 23Q14 26 8 40Q4 49 -4 55L5 54.500L7 59L15 54L21 58L28 50L36 32Z', c.m), k.line('M22 30Q13 40 7 54M27 33Q22 45 16 53', c.m[2], 1, 0.8), k.line('M20 28Q12 33 9 42', c.m[0], 0.9, 0.7), k.trim('M-3 55L5.500 53.500L7.500 58L15 53L21 57L27.500 49.500', c.gold, 0.7),
    ]),
    armB: (k) => join([arm(k, [[24, 28], [16, 34], [19, 42]], STEEL, STEEL, 3), k.solid('M14 35L11 30L18 32Z', STEEL, { w: 0.8 }), k.trim('M16.500 40L21 39', c.gold, 0.9), hand(k, [19.500, 43], DARK_LEATHER, 2.300)]),
    torso: (k) => join([
      k.solid('M27 38H38L40 47L42 55.500H37.500L34 47.500L30 56H23L25.500 47Z', STEEL), k.line('M24 53H29.500M38 53H42', STEEL[2], 0.9),
      // Gonna a lame
      k.solid('M25 37Q32 41 40.500 37L48 53L41.500 51L38.500 57L33 51.500L28 57L24.500 51L17 53Z', RUBY), k.line('M28 42L25 50M37 42L40 50M33 43V50.500', RUBY[2], 1, 0.8), k.trim('M17.500 52.500L25 50L28 55.500L33 50.500L38.500 55.500L41.500 50L47.500 52.500', c.gold, 0.7), k.solid('M20.500 44L25 37.500L30 39.500L28 48L23.500 50Z', STEEL, { w: 0.9 }), k.solid('M45 44L40.500 37.500L36 39.500L38 48L42 50Z', STEEL, { w: 0.9 }),
      k.solid('M22 26Q32 20.500 43 26L42 31L38 36L39.500 39.500Q32 42.500 25.500 39.500L27.500 36L23 31Z', STEEL), k.solid('M29 24L36.500 24L37 30L33 38L29 30Z', RUBY, { w: 0.9 }), k.trim('M23.500 30.500Q28.500 34.500 32.500 30.500Q37 34.500 41.800 30.500', c.gold, 0.8), k.gem(33, 30, 2.200, RUBY), k.solid('M25 37Q32 40.500 40 37L40.500 39.800Q32 43.500 24.500 39.800Z', DARK_LEATHER, { w: 0.9 }), k.solid('M31 38.500H35.500V42.500H31Z', c.gold, { w: 0.7 }),
    ]),
    head: (k) => join([
      // Treccia, ali dell'elmo, visiera aperta
      k.solid('M25 16Q18 20 19 30Q16 34 18 41L21 37.500L22 32Q24 27 27.500 25Z', ['#ffe9ad', '#c78b32', '#5e360c']), k.line('M19.500 26L23.500 25M19 30.500L22.500 30.500M18.500 35L21.500 35', '#5e360c', 0.8),
      k.solid('M27 10Q18 9 9 -8Q8 1 12 6L7 4Q9 11 15 14L11 14.500Q17 20 27 17Z', PLUME), k.line('M12 0Q16 9 25 13M11.500 7.500Q17 13 25 14.800', PLUME[2], 0.8, 0.8), k.solid('M43 9Q51 7 57 -8Q59.500 2 56 7L60 5.500Q58 12 52 14L56 15Q50 19 43 16Z', PLUME), k.line('M55.500 0Q52 9 45 12.500M56 8Q51 12.500 45 14.500', PLUME[2], 0.8, 0.8),
      k.solid('M26 14C26 6.500 43 6.500 43.500 14Q43.500 22 36 26Q27.500 23 26 14Z', SKIN), k.solid('M29 12.500L34.500 14.500L33.500 15.300L29.500 14.200ZM43 12.500L38 14.500L39 15.300L42.500 14.200Z', ['#ffe9ad', '#7a4a1c', '#3a200a'], { w: 0.4 }), k.dot(32.500, 16.500, 1.100, '#fff'), k.dot(39.500, 16.300, 1.100, '#fff'), k.dot(32.900, 16.500, 0.75, '#5a0f24'), k.dot(39.900, 16.300, 0.75, '#5a0f24'), k.line('M34.500 21.500Q36.500 20.800 38.500 21.300', '#8a2a35', 0.9),
      k.solid('M24.500 17C22.500 4 29 0.500 35 0.500C41.500 0.500 46 5 45 16.500L42.500 20L43 12Q38.500 13 36 10.500Q33 13 27.500 12.500L28 21Z', STEEL), k.solid('M33 1L37.500 1L38 8L35.800 14L33 8Z', c.gold, { w: 0.8 }), k.gem(35.500, 6, 1.700, RUBY), k.trim('M25.500 13Q30 12.500 35 10M44.500 12.500Q40 12.500 37 10', c.gold, 0.8), k.line('M28 7Q30 3 33 2.500', '#ffffff', 0.8, 0.8),
    ]),
    armF: (k) => join([
      k.solid(taper(49, 59, 55, 2, 1.500, 1.300), WOOD), k.trim('M50 48L52.800 48.300M52 26L55 26.300M52.700 18L55.500 18.300', c.gold, 1), k.glow(57, 5, 13, '#ffc9b8', 0.4), k.solid('M53.500 3L55.500 -8L59 0L57 6Z', STEEL), k.line('M56 -5L56 3', '#ffffff', 0.7),
      k.solid('M56 2Q64 0 69 -5Q73 6 68 19Q63 14 55 14Z', STEEL), k.line('M69 -1.500Q71 7 67.500 15', '#ffffff', 0.9, 0.9), k.solid('M54 3L46 0L43 9L53.500 11.500Z', STEEL, { w: 0.9 }), k.solid('M52.500 3H58.500L57.500 14.500H51.500Z', c.gold, { w: 0.9 }), k.gem(55, 8.500, 1.900, RUBY), k.solid('M53 17L47 19.500L49 23L45 26L51.500 29L54 21Z', RUBY, { w: 0.8 }),
      arm(k, [[41, 29], [46, 37], [51.500, 36]], STEEL, STEEL, 3.200), k.solid('M44 38L42.500 43L48.500 39.500Z', STEEL, { w: 0.8 }), k.trim('M49 33.500L49.800 38.500', c.gold, 0.9), hand(k, [52.500, 36], DARK_LEATHER, 2.600),
    ]),
    pads: (k) => join([
      k.solid('M13 30Q12 20 23 19.500Q29 22 26.500 29.500Q19 34 13 30Z', STEEL), k.solid('M14.500 24L8 19L18.500 20.500Z', STEEL, { w: 0.8 }), k.solid('M38 20Q50 18 51 29Q45.500 34 39.500 30.500Q35.500 25 38 20Z', STEEL), k.solid('M46.500 20L54 15.500L50.500 25Z', STEEL, { w: 0.8 }), k.trim('M13.500 29.500Q19.500 32.500 26 29M39.500 29.500Q45 32.500 50.500 28.500', c.gold, 0.9), k.line('M16 25.500Q20 27.500 26 25M39 25Q44.500 28 50 25', STEEL[2], 0.8, 0.8),
    ]),
    wound: fissure(32, 33, '#ffb09a', 'M31 33L26 29L24 32M34 33L39 30L41 33M33 38L29 42L30 47M35 40L39 44'),
  },
});

const ABYSS = ['#7d5bc4', '#24104f', '#07030f'];
const VOIDSTEEL = ['#c3b3f2', '#4b3391', '#170b3a'];
const RIFT = ['#fff2ff', '#d977f5', '#5c1a92'];

// Re corazzato e vuoto dentro: corona sospesa, mantello con le stelle, spada del Vuoto piantata in cielo
export const sovereign = (c) => ({
  rig: 'brute', size: HALL, peak: -12, aim: 0.3, waist: [32, 46], light: c.light, pivots: { ...HEAVY, head: [34, 22], armF: [53, 26] },
  points: { crest: [34, -4], head: [34, 12], chest: [32, 32], shoulders: [[13, 22], [52, 22]], back: [6, 32], focus: [71, 5] },
  parts: {
    cape: (k) => join([
      k.glow(30, 32, 34, '#a855f7', 0.3), k.solid('M18 19Q0 28 -7 57L1 52.500L5 59L14 52L22 58.500L32 52L42 58.500L50 52L60 58Q60 30 47 19Z', ABYSS), k.line('M12 30Q4 41 1 52M22 34L15 51M44 34L49 51', ABYSS[2], 1.100, 0.9), k.rune('M-6.500 56.500L1 52L5 58L14 51.500L22 58L32 51.500L42 58L50 51.500L59.500 57.500', c.light, 0.7),
      ...[[4, 44, 0.9], [9, 36, 0.7], [13, 46, 0.8], [0, 50, 0.6], [53, 45, 0.9], [56, 37, 0.6], [18, 41, 0.6]].map(([x, y, r]) => join([k.glow(x, y, r * 4, '#f5d0ff', 0.7), k.dot(x, y, r, '#ffffff')])),
      // Collo alto, a lame
      k.solid('M22 25L12 2L22 10L26 22ZM45 25L56 2L46 10L42 22Z', VOIDSTEEL), k.trim('M13 4L22 11M55 4L46 11', c.gold, 0.7),
    ]),
    legB: greave(23, ABYSS, VOIDSTEEL, GOLD), legF: greave(41, ABYSS, VOIDSTEEL, GOLD),
    armB: (k) => join([plateArm(k, [[15, 25], [7.500, 34], [9.500, 42.500]], ABYSS, VOIDSTEEL, GOLD, 4.700), k.glow(9, 49, 8, c.light, 0.6), k.line('M6.500 46.500L4 51M9.500 47.500L9 52.500M12.500 46.500L14.500 51', VOIDSTEEL[1], 2), k.solid('M9 49L11 52.500L9 57L7 52.500Z', RIFT, { w: 0.7 })]),
    torso: (k) => join([
      k.solid('M15 21Q32 14.500 50 21L51 31L45 44Q32 48 20 44L13.500 31Z', VOIDSTEEL), k.solid('M20 41.500Q32 46 45 41.500L49 53L41.500 50L33 57L24.500 50L16 53Z', ABYSS), k.trim('M16.500 52L24.500 49L33 56L41.500 49L48.500 52', GOLD, 0.7), k.line('M18 23.500Q32 17.500 47 23.500', VOIDSTEEL[0], 0.9, 0.7), k.line('M20 37L25.500 39M45 37L39.500 39', VOIDSTEEL[2], 0.9),
      // Squarcio nel petto
      k.glow(32.500, 31, 15, c.light, 0.65), k.solid('M32.500 21L35 27.500L40 31L35 34.500L32.500 42L30 34.500L25 31L30 27.500Z', RIFT, { w: 0.9 }), k.flat('M32.500 25L34 29.500L36.500 31L34 32.500L32.500 37.500L31 32.500L28.500 31L31 29.500Z', '#ffffff', 0.9), k.trim('M20 24L26 36M45 24L39 36', GOLD, 0.8),
      k.trim('M19.500 42.500Q32 47 45.500 42.500', GOLD, 1.700), k.solid('M29 41.500L33 39.500L37 41.500L36 48L33 50.500L30 48Z', GOLD, { w: 0.8 }), k.gem(33, 45, 1.700, RIFT),
    ]),
    head: (k) => join([
      k.solid('M23.500 15C22.500 5 28 2.500 34.500 2.500C41.500 2.500 46.500 5.500 45.500 15L44 23L35.500 28.500L25.500 24Z', VOIDSTEEL), k.flat('M26 12.500Q35 7 43.800 12.500L42 21.500L35.500 26L27.500 21.500Z', '#04010a'), k.trim('M24.500 12.500Q35 5.500 45.300 12.500L43 22.500L35.500 27.500L26.500 23Z', GOLD, 0.8), k.glow(36, 16.500, 10, c.light, 0.6), k.glare('M29 14.500L35 17L30.500 18.500ZM43 14.500L37.500 17L41.500 18.500Z', 36, 16.500, '#fbdcff', 6), k.dot(35, 22, 0.6, c.light), k.dot(37.500, 21.500, 0.5, c.light), k.dot(32.500, 21, 0.5, c.light),
      // Corona sospesa
      k.glow(34.500, -4, 15, c.light, 0.55), k.at(0, 1.500, () => join([k.solid('M24 0.500L20.500 -10L27.500 -5L30 -13L34.500 -6.500L39 -13L41.500 -5L48.500 -10L45 0.500Q34.500 -3.500 24 0.500Z', GOLD), k.trim('M24.300 0Q34.500 -4 44.700 0', GOLD, 1.100), k.gem(34.500, -4, 2.300, RIFT), k.gem(27.500, -2.500, 1.300, RIFT), k.gem(41.500, -2.500, 1.300, RIFT)])),
    ]),
    armF: (k) => k.at(6, 1, () => join([
      k.glow(63, 12, 20, c.light, 0.4), k.solid('M54 35L56 24L53 21L57.500 18L59 4L64 -9L69 5L67.500 19.500L70.500 23.500L66 25.500L62 37Z', ABYSS), k.solid('M57.500 34L61 10L64 -4L66 10L61 35.500Z', RIFT, { w: 0.8 }), k.line('M63.800 0L59.800 32', '#ffffff', 0.7), k.solid('M47 32L56 35L66.500 37L70 34L68 41L56 39.500L48.500 37Z', GOLD), k.gem(58, 37, 2.200, RIFT), k.solid(taper(57, 40, 55, 48, 1.500, 1.400), NIGHT), k.gem(54.500, 50.500, 2.200, RIFT),
      plateArm(k, [[47, 25], [55, 34], [56, 41]], ABYSS, VOIDSTEEL, GOLD, 4.700),
    ])),
    pads: (k) => join([
      k.solid('M2 26L-4 14L6 17L7 6L15 13Q24 17 21 27.500Q11 33 2 26Z', VOIDSTEEL), k.solid('M43.500 14L51 6L53 16L64 11L62.500 27Q53 33 44 28.500Q40 20 43.500 14Z', VOIDSTEEL), k.trim('M3 25.500Q11.500 30.500 20.500 26.500M44.500 27.500Q53 31 62 26', GOLD, 1.100), k.gem(12, 21, 2, RIFT), k.gem(53, 21.500, 2, RIFT), k.line('M7 9L8.500 16M51.500 9L50.500 15', VOIDSTEEL[2], 0.9),
    ]),
    wound: fissure(32, 31, '#ffd6ff', 'M25 31L20 28L17 32M40 31L45 28L48 33M29 37L25 41M36 37L40 42M28 25L24 21M37 25L41 20'),
  },
});
