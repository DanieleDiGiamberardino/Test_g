// Manichino d'Allenamento, griglia 64×64, piedi in (32, 56). La versione Boss ha elmo e corazza
import { join, taper, LEATHER, DARK_LEATHER, WOOD } from '../foes/palette.js';
import { GOLD, IRON, STEEL, round } from '../mobKit.js';

const STRAW = ['#fbe9a4', '#d0a641', '#73531a'];
const SACK = ['#efd6ab', '#b8905c', '#66482a'];

export function dummy(k, { boss }) {
  return join([
    k.solid('M17 55.5L22 52.500H42L47 55.500V60H17Z', WOOD), k.solid(taper(32, 57, 32, 30, 3, 2.800), WOOD), k.solid(taper(26, 55, 31, 46, 1.500, 1.300), WOOD), k.solid(taper(38, 55, 33, 46, 1.500, 1.300), WOOD),
    k.solid(taper(6, 32, 58, 31, 2.800, 2.800), WOOD), k.line('M12 31.500H20M46 31H53', WOOD[2], 0.900),
    ...[4, 50].map((x) => join([k.solid(`M${x + 1} 26Q${x + 5} 23.500 ${x + 9.500} 26L${x + 9} 37L${x + 10} 41L${x + 6.500} 39.500L${x + 5} 42.500L${x + 3} 39.500L${x - 0.500} 41L${x + 1.500} 37Z`, STRAW), k.line(`M${x + 3} 29L${x + 3} 37M${x + 7} 29L${x + 7} 37`, STRAW[2], 0.900, 0.7), k.trim(`M${x + 0.800} 28.500Q${x + 5} 30.500 ${x + 9.500} 28.500`, LEATHER, 1.300)])),
    k.solid('M20 25Q32 19 44 25Q46 36 42 46L44 51L39 49L36 53L32 49.500L28 53L25.500 49L20 51L22 46Q18 36 20 25Z', SACK), k.line('M23 40L26 47M41 40L38.500 47M22 30L24.500 33', SACK[2], 1, 0.7), k.solid('M20 51L22 45.500Q32 49.500 42 45.500L44 51L39 49L36 53L32 49.500L28 53L25.500 49Z', STRAW, { w: 0.8 }),
    boss ? [
      k.solid('M18.500 24.500Q32 18.500 45.500 24.500L43.500 41Q32 47 20.500 41Z', STEEL), k.line('M32 22.500V44M20 33Q32 38 44 33', STEEL[2], 1.100), k.trim('M19 25.500Q32 20 45 25.500', GOLD, 1.200), k.solid('M32 26.500L37 32.500L32 39.500L27 32.500Z', ['#ff9d92', '#b3262c', '#4b0a12']), k.trim('M32 26.500L37 32.500L32 39.500L27 32.500Z', GOLD, 0.800),
      ...[-1, 1].map((s) => join([k.solid(`M${32 + 11 * s} 22.500Q${32 + 21 * s} 19 ${32 + 22 * s} 30Q${32 + 16 * s} 34 ${32 + 11 * s} 30Z`, IRON), k.solid(taper(32 + 17 * s, 22, 32 + 23 * s, 13, 2.200, 0.400), IRON), k.trim(`M${32 + 12 * s} 29.500Q${32 + 17 * s} 32 ${32 + 21.500 * s} 29`, GOLD, 1)])),
    ] : [k.solid(round(32, 34, 9), ['#fffdf2', '#e8dcc0', '#8d7b5c']), k.dot(32, 34, 6.300, '#b7352f'), k.dot(32, 34, 3.900, '#f6ecd6'), k.dot(32, 34, 1.800, '#b7352f'), k.line('M25 28Q28 25.500 32 25.300', '#ffffff', 1, 0.8), k.solid(taper(37, 28, 46, 19, 0.700, 0.600), WOOD, { w: 0.7 }), k.solid('M44 20.500L46 14L48 17.500L51.500 19Z', ['#f7a59a', '#b7352f', '#4b0f10'], { w: 0.7 })],
    k.solid('M21.500 43.500Q32 47.500 42.500 43.500V47Q32 51 21.500 47Z', DARK_LEATHER), k.solid('M29.500 45.200H34.500V49.700H29.500Z', IRON, { w: 0.8 }),
    k.solid('M23 14Q23 4 33 3.500Q43 4 42.500 14.500Q41.500 24 33 24.500Q23.500 23 23 14Z', SACK), k.trim('M26 22.500Q33 26 40 22.500', LEATHER, 1.500), k.line('M27.500 12L31.500 16M31.500 12L27.500 16M36 12L40 16M40 12L36 16', '#3b2413', 1.500), k.line('M29 19.500Q34 21.500 39 19.300M31 18.800V21M34 19.500V22M37 18.800V21.300', '#3b2413', 1),
    boss ? [
      k.solid('M21 15Q20 -1.500 33 -1.500Q46 -1.500 45 15.500L40 13.500L38 9L33 11.500L28 9L26 13.500Z', STEEL), k.line('M33 -1V10', STEEL[2], 1), k.solid('M22 5L20 -7L27.500 -1.500L33 -10L38.500 -1.500L46 -7L44 5Q33 0.500 22 5Z', GOLD), k.gem(33, -1, 2.200, ['#ffb3aa', '#c0262c', '#540a14']),
    ] : [k.solid('M20.500 8.500Q25 -1 34 -2Q42 -1 46.500 9L42 7.500L39 9.500L34 7L29 9.500L26 7.500Z', STRAW), k.line('M29 2L27 7M34 0V6M39 2L41 7', STRAW[2], 0.900, 0.7), k.solid('M31 0L29 -7L34 -3L38 -8L37.500 0Z', STRAW, { w: 0.9 })],
  ]);
}
