// Abitanti dei villaggi, nello stile degli eroi: figura intera sulla griglia 64×60, piedi a y = 56
import { arm, hand, join, legs, taper, LEATHER, DARK_LEATHER, HIDE, WOOD } from '../foes/palette.js';
import { SKIN } from '../heroes/materials.js';
import { tone, GOLD, STEEL, IRON, FUR } from '../mobKit.js';

const OLD_SKIN = ['#ffe8d2', '#e8bd9a', '#a87552'];
const DUSK_SKIN = ['#efbd92', '#c08457', '#70422a'];
const WHITE_HAIR = ['#ffffff', '#cdd2e2', '#7a8199'];

function stand(k, trousers, boot, extra) {
  const l = legs(trousers, boot, extra);
  const put = (part, x, y) => `<g transform="translate(${x} ${y}) translate(-8 -4)">${l[part](k)}</g>`;
  return [put('thigh', 27.5, 39), put('shin', 26.5, 47.5), put('thigh', 37, 39), put('shin', 37.5, 47.5)];
}
const face = (k, skin, brow) => [
  k.solid('M24.5 14C24.500 5 44.500 4 45 14.500Q45 23 36.500 25.500Q26 23.500 24.500 14Z', skin), k.solid('M24.500 13.500Q21.800 13 22.500 16Q23.300 18.500 25.500 17.500Z', skin, { w: 0.8 }),
  k.dot(34, 15.800, 1.250, '#21120e'), k.dot(41, 15.600, 1.200, '#21120e'), k.dot(33.600, 15.300, 0.400, '#ffffff'), k.dot(40.600, 15.100, 0.400, '#ffffff'),
  k.line('M31.500 13.300L36 13M39 13L43 13.100', brow, 1.200), k.line('M38 16.500L39 18.700L37.700 19', skin[2], 0.900, 0.8),
];
const smile = (k) => k.line('M35.500 21.300Q38 22.600 40.500 21.200', '#6b2f22', 1);
const belt = (k, y = 38.500) => [k.solid(`M22.500 ${y}Q32 ${y + 4} 42 ${y}V${y + 3.500}Q32 ${y + 7.500} 22.500 ${y + 3.500}Z`, DARK_LEATHER), k.solid(`M30.500 ${y + 1.700}H35.500V${y + 6.200}H30.500Z`, GOLD, { w: 0.8 })];

// Anziano Aldo: veste viola, barba lunga e bastone col globo
export const elder = (k) => {
  const robe = ['#a98ae0', '#5d3aa6', '#28144f'];
  return join([
    k.solid('M27 22Q17 30 14 54L21 52L25 56L33 40Z', tone('#3c2670')),
    k.solid('M23 27Q32 22 41 27L44 42L47 55.500Q32 59.500 18 55.500L21 42Z', robe), k.line('M24 42L21.500 54M29 45L28 56M41 42L43.500 54', robe[2], 1.200, 0.7), k.trim('M18.500 54Q32 58 46.500 54', GOLD, 1.200),
    k.solid('M34.500 26H40L43 55.500L36.500 57Z', tone('#e8dcc0'), { w: 0.8 }), k.gem(39.300, 48, 2, GOLD), belt(k),
    arm(k, [[24, 28], [19, 35], [26, 38]], robe, robe, 3.200), hand(k, [27, 38.200], OLD_SKIN, 2.200),
    face(k, OLD_SKIN, '#f4f5fb'), k.solid('M23.500 15C22 4 33 1 38 3C45 4 47 10 45 14.500Q44 8.500 38 7.500Q30 7 27.500 12L26 19Q23 18 23.500 15Z', WHITE_HAIR),
    k.solid('M27 19Q32 22.500 37 20Q42 22.500 44.800 18Q46 29 40.500 37L38 43L35 38.500Q27 32 27 19Z', WHITE_HAIR), k.line('M33 24Q33.500 32 37 38M39 24Q39.500 31 38.500 37', WHITE_HAIR[2], 0.900, 0.7), k.line('M35 22.300Q38 23.600 41 22.200', '#8a5a48', 1),
    k.solid(taper(51, 56, 51.500, 11, 1.500, 1.300), WOOD), k.solid('M51.500 13Q44.500 9 47.500 1.500Q49 6 51.500 7Q54 6 55.500 1.500Q58.500 9 51.500 13Z', WOOD, { w: 0.9 }), k.glow(51.500, 3.500, 9, '#ffe08a', 0.7), k.ball(51.500, 3.500, 3.600, GOLD),
    arm(k, [[40, 28], [45, 35], [50, 33]], robe, robe, 3.300), k.trim('M46.500 31L48 36.500', GOLD, 1.100), hand(k, [51, 33], OLD_SKIN, 2.400),
  ]);
};

// Guardia Brina: elmo col pennacchio, tabarda azzurra, scudo e lancia
export const guard = (k) => {
  const blue = ['#8fd0f2', '#2f86bd', '#124566'];
  return join([
    k.solid(taper(52, 56, 52, 4, 1.300, 1.200), WOOD), k.solid('M52 -8L56 2L52 8L48 2Z', STEEL), k.solid('M49 6.500H55.500L54.500 9H50Z', GOLD, { w: 0.8 }),
    stand(k, IRON, STEEL), k.solid('M22.500 26Q32 21 41.500 26L42.500 38L44 50L36 48L32.500 51L28 48L20.500 50L22 38Z', blue), k.line('M27 42L26 48M38 42L38.500 48', blue[2], 1.100, 0.7),
    k.solid('M23 25.500Q32 21 41 25.500L42 33Q32 38.500 22.500 33Z', STEEL), k.line('M32.500 23.500V35.500', STEEL[2], 0.900), k.gem(32.500, 29, 2.200, tone('#38bdf8')), belt(k, 37.500),
    face(k, SKIN, '#5a3a26'), smile(k), k.solid('M26 9L23.500 22L28 24.500Q26.500 17 28 11Z', ['#c98a52', '#8a4f26', '#43220e'], { w: 0.9 }),
    k.solid('M22 14.500C21 -1 46.500 -2.500 47 13.500L43.500 11.500L39 10.500L38 14.500L36 10.300Q29 10 26.500 12.500L26 20L22.500 19Z', STEEL), k.trim('M23 13Q34 7 46.500 12', GOLD, 1.100), k.solid('M35 0Q28 -9 16 -6Q7 -2 9 9Q14 2.500 22 3.500Q29 3 35 3Z', blue), k.line('M32 -1Q22 -5 13 3', blue[0], 1, 0.8),
    k.solid('M8 31Q17 27.500 25 31V40Q24 48.500 16.500 53Q8.500 48.500 8 40Z', STEEL), k.solid('M10.300 33Q17 30.300 22.700 33V40Q22 46.500 16.500 50Q11 46.500 10.300 40Z', blue, { w: 0.8 }), k.solid('M16.500 33L18.200 39H21.500L18.500 42L16.500 48L14.500 42L11.500 39H14.800Z', GOLD, { w: 0.7 }),
    k.solid('M37.500 24Q46 22.500 46 31Q41 34 37 31Z', STEEL), arm(k, [[41, 29], [46, 35], [50.500, 33]], blue, STEEL, 2.900), hand(k, [51.500, 32.500], STEEL, 2.500),
  ]);
};

// Esploratrice Nives: mantella verde acqua, treccia, arco in spalla e cannocchiale
export const scout = (k) => {
  const teal = ['#74d6c4', '#218c7c', '#0c4038'];
  const hair = ['#c97f4c', '#824322', '#3e1b0c'];
  return join([
    k.trim('M10 12Q0 30 15 50', WOOD, 2.200), k.line('M10 12L15 50', '#efe4cc', 0.700), k.solid('M28 23Q15 28 12.500 53L20 50L24 54.500L34 36Z', tone('#1b6458')),
    stand(k, ['#7d6a55', '#4a3a2c', '#211811'], LEATHER, (p) => p.solid('M4 4Q8 2.500 12 4L11.500 7Q8 8.500 4.500 7Z', FUR, { w: 0.7 })),
    k.solid('M23.500 26Q32 21.500 41 26L42 38L43.500 47.500L37 46L32.500 49.500L28 46L21.500 47.500L23 38Z', teal), k.trim('M22.500 46L28 44.500L32.500 48L37 44.500L42.500 46', GOLD, 0.800), k.trim('M25 25L40 40', LEATHER, 2), belt(k), k.solid('M23 40L28 41V47L23 46Z', LEATHER, { w: 0.8 }),
    k.solid('M27 10Q18 13 19 24Q20 31 16 37Q23 36 24 29Q25 20 29 15Z', hair), k.line('M22 17Q20 26 20.500 33', hair[2], 1, 0.7), k.trim('M18.500 31.500L23.500 32.500', teal, 1.400),
    face(k, SKIN, '#6a3820'), smile(k), k.line('M42.500 18.500L44 19', '#d97b66', 1.300, 0.6), k.solid('M23.500 16C21 3 34 0 40 3Q47 6 45.500 14Q41 11.500 38.500 7.500Q33 12.500 28 12.500Q27.500 17 26 20Z', hair), k.trim('M24 11Q34 6.500 45 11', teal, 1.500),
    k.solid('M20.500 31Q21 23.500 32 22Q43.500 23.500 44 31L39 32.500L36 29L32 33L28 29L25 33Z', teal), k.trim('M21 30.500L25 32L28.200 28.300L32 32L35.800 28.300L39 31.500L43.700 30.500', GOLD, 0.700),
    arm(k, [[24, 29], [21, 36], [27, 40]], teal, LEATHER, 2.600), hand(k, [27.500, 40.300], SKIN, 2),
    k.solid('M45 35L58 28.500L60 32.500L47 39Z', GOLD), k.solid('M56 28L61 25.500L64 31.500L59 34Z', DARK_LEATHER, { w: 0.9 }), k.dot(62.500, 28.500, 1.500, '#b9f2ff'), arm(k, [[41, 29], [44, 37], [48.500, 37.500]], teal, LEATHER, 2.700), hand(k, [49.500, 37], SKIN, 2.300),
  ]);
};

// Nomade Zaira: turbante cremisi, veli di sabbia e bastone con la goccia d'acqua
export const nomad = (k) => {
  const sand = ['#fbe3ad', '#d3a55c', '#7a5423'];
  const red = ['#e07a5f', '#a8372c', '#4d1214'];
  return join([
    k.solid('M27 22Q16 31 15 54L22 51.500L26 55L34 38Z', tone('#8a4a26')),
    k.solid('M23.500 27Q32 22 41 27L43.500 41L48 55.500Q32 59 17 55.500L21.500 41Z', sand), k.line('M24 42L20.500 54M41 42L45 54', sand[2], 1.200, 0.7), k.solid('M29 25.500H37L40 57L27 57.300Z', red), k.trim('M29.300 27L27.500 56.500M36.800 27L39.500 56.300', GOLD, 0.800), k.gem(33.200, 47, 2.200, GOLD), k.gem(33.500, 52.500, 1.700, GOLD),
    k.solid('M21.500 37.500Q32 42 43 37.500L44 41.500Q32 46.500 21 41.500Z', red), k.solid('M22 41L27 43L24 52L19 50Z', red, { w: 0.9 }), k.ball(26, 43, 1.500, GOLD, 0.6),
    arm(k, [[24, 28], [19, 35], [26, 38.500]], sand, sand, 3.100), hand(k, [27, 38.700], DUSK_SKIN, 2.100),
    face(k, DUSK_SKIN, '#2c1710'), k.solid('M25.500 19Q35 17 45 18.500Q45 26 38 30L33 36L29 30Q25.500 26 25.500 19Z', sand), k.trim('M26 19.500Q35 17.500 44.800 19', GOLD, 0.900),
    k.solid('M22.500 15C18 2 30 -4 38 -2.500Q49 -1 47 12Q34 7 22.500 15Z', red), k.line('M25 9Q33 0 45 4M24 13Q33 5 46.500 8.500', red[2], 1.100, 0.8), k.solid('M23.500 11L17 20L20 31L25.500 27L26 16Z', red), k.glow(36, 4, 5, '#7dd3fc', 0.5), k.gem(36, 4, 2.400, ['#dff6ff', '#38bdf8', '#0d4a75']),
    k.solid(taper(52, 56, 52, 10, 1.400, 1.200), WOOD), k.trim('M46.500 5Q46 13 52 13Q58 13 57.500 5', GOLD, 1.500), k.glow(52, 4, 9, '#38bdf8', 0.7), k.solid('M52 -3Q56.500 4 52 9Q47.500 4 52 -3Z', ['#e2f8ff', '#38bdf8', '#0d4a75']),
    arm(k, [[40.500, 28], [45.500, 35], [50.500, 33.500]], sand, sand, 3.200), k.trim('M47 31.500L48 36.500', GOLD, 1.100), hand(k, [51.500, 33.500], DUSK_SKIN, 2.300),
  ]);
};

// Capitano Ghiro: pelliccia sulle spalle, barbone e alabarda
export const warden = (k) => {
  const navy = ['#7fa8dc', '#30609c', '#142b4c'];
  const beard = ['#c98a55', '#87502a', '#3f210f'];
  return join([
    k.solid('M27 22Q13 27 10 54L18 50.500L22 55.500L28 50L36 32Z', ['#94a6bf', '#4a5a73', '#1f2938']), k.line('M20 32L16 48M26 34L22 50', '#1f2938', 1.100, 0.7),
    stand(k, ['#5f6a7e', '#38404f', '#191d26'], DARK_LEATHER, (p) => p.solid('M3.800 3.500Q8 2 12.200 3.500L11.700 7Q8 8.500 4.300 7Z', FUR, { w: 0.7 })),
    k.solid('M21.500 26Q32 20.500 43 26L43.500 38L46 50L37 47.500L32.500 51.500L28 47.500L19.500 50L21.500 38Z', navy), k.solid('M25 27H40L41 39H24.500Z', STEEL), k.line('M32.500 27V39M25 33H40.500', STEEL[2], 1), belt(k), k.trim('M20.500 48.500L28 46L32.500 50L37 46L45 48.500', GOLD, 0.900),
    arm(k, [[23, 29], [18, 36], [23, 41]], navy, DARK_LEATHER, 3.200), hand(k, [23.500, 41.300], DARK_LEATHER, 2.500),
    k.solid('M15.500 32L17 25L21 23L25 20.500L32 22L39 20.500L44 23L48 25.500L49 32.500L44.500 31L42 35L37 31.500L32.500 36L28 31.500L23.500 35L21 31Z', FUR), k.line('M20 26L20 31M27 24L27.500 30M38 24L37.500 30M45 26L45 31', FUR[2], 1, 0.7),
    face(k, SKIN, '#6a3e20'), k.solid('M25.500 17Q28 21 33 19.500Q38 17.500 41 19.500Q44 20 45.500 16.500Q47 27 40.500 32L36 36L32 32Q25 27 25.500 17Z', beard), k.line('M31 23L33 30M36 22V32M41 23L39 29', beard[2], 1, 0.7), k.line('M34 22.500Q37.500 21.500 40.500 22.500', '#4c1f16', 1.100),
    k.solid('M22 12.500C21.500 -3 47 -4 47.500 11.500Q35 6 22 12.500Z', STEEL), k.solid('M33.500 -4H37.500L37 8H34Z', GOLD, { w: 0.8 }), k.solid('M21 13L23 9L27 10L31 7.500L35 9L39 7L43 9L47 8.500L48.800 12.500L45 14.500L40 12.500L34.500 14L29 13L24 16.500Z', FUR, { w: 0.9 }),
    k.solid(taper(53.500, 56.500, 53.500, 2, 1.400, 1.200), WOOD), k.solid('M53.500 -10L56.500 0L53.500 5L50.500 0Z', STEEL), k.solid('M54.500 1Q63 -1 64.500 9Q60 14 54.500 11Z', STEEL), k.solid('M52.500 3L45.500 5L52.500 10Z', STEEL, { w: 0.9 }), k.trim('M51 13H56', GOLD, 1.500),
    arm(k, [[42.500, 29], [47.500, 36], [52, 34]], navy, DARK_LEATHER, 3.300), hand(k, [53, 33.700], DARK_LEATHER, 2.600),
  ]);
};

// Fabbro Brace: braccia nude, grembiule di cuoio e martello ancora caldo
export const smith = (k) => {
  const shirt = ['#c97a52', '#80391f', '#381409'];
  const coal = ['#6a6270', '#2f2a35', '#100d14'];
  const tan = ['#f6c8a2', '#cc9168', '#7a4a30'];
  return join([
    stand(k, ['#6a5a52', '#3c302b', '#1a1411'], DARK_LEATHER),
    k.solid('M20.500 26Q32 20 44 26L44 38L42 46H23L20.500 38Z', shirt), k.solid('M25.500 28.500H40L42.500 51Q33 55 23 51Z', HIDE), k.line('M26.500 45Q33 47 41 45M29 32H37', HIDE[2], 1.100), k.trim('M26 28.500L23 24.500M39.500 28.500L42 24.500', HIDE, 1.700), belt(k, 37.500), k.solid('M36 41.500H41.500L42 47.500H36.500Z', LEATHER, { w: 0.8 }), k.trim('M38 40L40 34.500', IRON, 1.200),
    k.solid(taper(12, 28, 17, 41, 1, 1), IRON), k.solid(taper(16.500, 27, 16.500, 41, 1, 1), IRON), k.solid('M9.500 21L14 19.500L17.500 28L14.500 30Z', ['#fff0b8', '#ff8f2a', '#9a2c08'], { w: 0.8 }), k.glow(13, 24, 8, '#ff8a1f', 0.5),
    k.solid(taper(23, 28, 18, 35, 4.200, 3.500), tan), k.solid(taper(18, 35, 17, 40, 3.400, 2.900), DARK_LEATHER), hand(k, [17, 41.500], DARK_LEATHER, 2.900),
    face(k, tan, '#201a20'), k.line('M26.500 9Q33 5.500 40 6.500', '#ffffff', 1.200, 0.5), k.trim('M24.500 11.500Q34 8 45 11', DARK_LEATHER, 1.500), k.solid('M25.500 17Q28 21 33.500 20Q38 18 41 20Q44 20.500 45.500 16.500Q46.500 26 40.500 31.500L36 34L31.500 31Q25 26 25.500 17Z', coal), k.line('M31 24L33 29M36 23.500V31M40.500 24L39 28.500', coal[0], 0.900, 0.6), k.line('M35 22.700Q38 23.700 40.500 22.500', '#7c4636', 1.100),
    k.solid(taper(50, 44, 55, 19, 1.500, 1.300), WOOD), k.solid('M47 7L63 10L61.500 20.500L45.500 17Z', STEEL), k.solid('M59 9.200L63 10L61.500 20.500L57.500 19.600Z', ['#ffd9a0', '#e06a24', '#6e1c08'], { w: 0.8 }), k.glow(61, 15, 7, '#ff8a1f', 0.45),
    k.solid(taper(42, 28, 47, 35, 4.300, 3.600), tan), k.solid(taper(47, 35, 50.500, 36, 3.400, 2.900), DARK_LEATHER), hand(k, [51.500, 36], DARK_LEATHER, 3), k.line('M42 27L45 31', tan[0], 1.200, 0.7),
  ]);
};
