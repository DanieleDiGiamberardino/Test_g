// Incantatori in veste: Cultista dell'Ombra e Sacerdote Solare. Sagoma alta, fuoco luminoso in cima all'asta
import { arm, hand, join, taper, DARK_LEATHER, WOOD, SKIN, NIGHT } from './palette.js';

const ROBE = { cape: [30, 26], armB: [24, 29], torso: [32, 52], head: [33, 25], armF: [40, 30], pads: [32, 37] };

export const cultist = (c) => ({
  rig: 'robe', pivots: ROBE,
  points: { crest: [33, 3], head: [31, 10], chest: [32, 36], shoulders: [[20, 28], [43, 28]], back: [20, 34], focus: [53, 9] },
  parts: {
    cape: (k) => join([k.solid('M28 23Q17 30 13 47L9 55L16 52.500L18 56.500L25 51L31 40Z', c.d), k.line('M23 33L17 49', c.d[2], 1.100, 0.8)]),
    armB: (k) => join([
      hand(k, [14, 39], ['#c9c2dc', '#7d7199', '#392f50'], 2.300), k.line('M12.500 40.500L10.500 44M14.500 41L14 45M16 40.500L17 44', '#7d7199', 1.200),
      k.solid('M21 27Q27 25 28 31L21.500 41L18.500 47L16.500 42L11 42.500L11.500 37.500Z', c.m), k.trim('M11.500 38.500L17.500 42.500L20 45', c.a, 1),
    ]),
    torso: (k) => join([
      k.solid('M23.500 27Q32 22.500 40.500 27L44 42L48.500 54.500L43 53L40 57L35.500 53.500L31 57.500L26.500 53.500L21.500 57L19.500 53L14.500 55L21 42Z', c.m),
      k.line('M24.500 43L20.500 53M40.500 43L43 53M36 45L37 53', c.m[2], 1.300, 0.8), k.line('M23.500 42L18.500 53', c.m[0], 0.9, 0.7),
      k.solid('M28 26H36L37 49L32 55L27 49Z', c.d, { w: 0.8 }), k.rune('M32 40V50M29.500 43.500L32 41L34.500 43.500M30 47.500H34', c.light),
      k.solid('M22 37Q32 41 42 37L42.500 40.500Q32 44.500 21.500 40.500Z', DARK_LEATHER), k.solid('M36 39.500L41.500 38.500L42.500 46L37.500 47Z', DARK_LEATHER, { w: 0.8 }),
      k.solid('M24 25.500Q32 21.500 40 25.500L36.500 31L32 34L27.500 31Z', c.m), k.trim('M25 27.500L32 33L39 27.500', c.a, 1.100), k.gem(32, 34, 2.300, c.a),
    ]),
    head: (k) => join([
      k.solid('M45 18C46.500 8 39 3 31.500 1.500C25 0.500 19 -7 10 -5C16.500 -1 16 7 18.500 14C18.500 23 25 28.500 33 27.500C41 27 44.500 24 45 18Z', c.m),
      k.line('M14.500 -3.500Q20 1 20.500 9M24 3.500Q21.500 8 22 15', c.m[2], 1.200, 0.8), k.line('M20 -2Q26 4 33 4.500', c.m[0], 1, 0.7),
      k.flat('M27.500 13Q34 6 42 10Q46 16 42 22Q35 26.500 29.500 22Q25.500 18 27.500 13Z', '#08050f'),
      k.trim('M27.500 13Q34 6 42 10Q46 16 42 22', c.a, 1), k.glare('M30.500 14.500L37 17L32 18.800ZM43 14.500L38.700 17L42 18.500Z', 36.500, 16.500, c.light, 8),
    ]),
    armF: (k) => join([
      k.solid(taper(49, 55, 53, 14, 1.300, 1.100), WOOD), k.trim('M50 45L52.500 45.300M51 31L53.800 31.300', c.gold, 1.200),
      k.solid('M53 18Q45.500 13 48 4Q49.500 9 52 11.500Q48 1 56 -3Q54.500 4 56 11Q58.500 8.500 59 4Q62.500 13 55 18Z', NIGHT, { w: 0.9 }), k.glow(53.500, 8.500, 10, c.light, 0.75), k.ball(53.500, 8.500, 4.200, c.a, 0.8),
      hand(k, [51, 37], ['#c9c2dc', '#7d7199', '#392f50'], 2.500), k.solid('M37 27.500Q42 26 45 30L51.500 34L50.500 41L47.500 45L44.500 41Q39 38.500 37 34Z', c.m), k.trim('M50.800 34.500L49.800 40.500L47.500 43.500', c.a, 1),
    ]),
  },
});

const LINEN = ['#fffaf0', '#dccaa6', '#80684a'];
const BRONZE_SKIN = ['#d99a6c', '#96583a', '#4c2718'];
const rays = (k, x, y, r, mat, n = 9) => k.solid(`M${Array.from({ length: n * 2 }, (_, i) => {
  const a = (i * Math.PI) / n - Math.PI / 2;
  const q = i % 2 ? r * 0.68 : r;
  return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
}).join('L')}Z`, mat);

// Paramenti chiari, tiara dorata e disco solare: massiccio e dritto, il contrario del Cultista ricurvo
export const priest = (c) => {
  const red = c.isVoid ? c.d : ['#e0674e', '#a02b22', '#4a0f12'];
  return {
    rig: 'robe', pivots: ROBE,
    points: { crest: [34, -1], head: [33, 8], chest: [32, 34], shoulders: [[20, 27], [44, 27]], back: [20, 33], focus: [54, 6] },
    parts: {
      cape: (k) => join([k.solid('M24 24Q15 36 14.500 54L20 52L25 55L33 40L38 25Z', red), k.trim('M15 53L20 51L24.500 54', c.gold, 1)]),
      armB: (k) => join([hand(k, [16.500, 41], BRONZE_SKIN, 2.400), k.solid('M20 26.500Q27 25 28 31L23.500 42L19 45L12.500 40.500Z', c.m), k.trim('M13 40.300L19 44L23 41.500', c.gold, 1.200)]),
      torso: (k) => join([
        k.solid('M22 27Q32 22 42 27L43.500 42L46 55.500Q32 59 18 55.500L20.500 42Z', c.m), k.line('M23.500 42L22 54M40.500 42L42 54', c.m[2], 1.200, 0.7), k.trim('M18.500 54Q32 57.500 45.500 54', c.gold, 1.300),
        k.solid('M28.500 25H35.500L37.500 53L32 56L26.500 53Z', red), k.trim('M28.700 27L27 52.500M35.300 27L37 52.500', c.gold, 0.8), rays(k, 32, 47, 4.500, c.gold, 8),
        k.solid('M21.500 37.500Q32 41.500 42.500 37.500V41Q32 45 21.500 41Z', c.gold),
        k.solid('M21.500 27Q32 20 42.500 27L39.500 33.500Q32 37 24.500 33.500Z', c.gold), k.line('M25 30Q32 33 39 30', c.gold[2], 1), k.gem(32, 32.800, 2.600, c.a),
      ]),
      head: (k) => join([
        k.glow(33, 11, 17, c.light, 0.45), rays(k, 33, 10.500, 14.500, c.gold, 11), k.ring(33, 10.500, 9.500, 9.500, c.gold, 1),
        k.solid('M25.500 13C25 6 41.500 5 42.500 13Q43 22 35.500 25Q27 23 25.500 13Z', BRONZE_SKIN), k.solid('M31 21Q36 19 41 20Q40 27 36 30Q32 26 31 21Z', NIGHT, { w: 0.8 }),
        k.glare('M30.500 14L35 15.300L34 16.800L31 16.300ZM37.500 15.300L41.500 14.200L41 16.500L38 16.800Z', 36, 15.500, '#ffe08a', 6),
        k.solid('M24 13.500L23.500 2L29 5L34 -4L39 4.500L44 2.500L43.800 12Q34 8.500 24 13.500Z', c.m), k.trim('M24 13Q34 8 43.800 11.700', c.gold, 1.700), k.gem(34.300, 5, 2.400, c.a),
      ]),
      armF: (k) => join([
        k.solid(taper(51.500, 56, 54, 14, 1.300, 1.200), c.gold), k.glow(54.500, 6, 12, c.light, 0.7), rays(k, 54.500, 6, 9.500, c.gold, 8), k.ball(54.500, 6, 4.500, c.a, 0.8),
        hand(k, [53, 37.500], BRONZE_SKIN, 2.500), k.solid('M37 26.500Q43 25 46 30L53 33L52.500 40L47.500 45.500L43.500 40.500Q38 37 37 33Z', c.m), k.trim('M52.500 33.500L52 39.700L47.500 44', c.gold, 1.200),
      ]),
    },
  };
};
