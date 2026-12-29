// Pantaloni e stivali, 64×64: sul personaggio si vedono poco, quindi qui il pezzo si racconta da solo. Ogni classe ha il
// proprio capo (cosciali, gonna di veste, brache da caccia, tabarro), la fascia ne cambia la struttura, la rarità cintura e fregi
import { BONE, DARK_LEATHER, LEATHER, PAPER, SKIN, TROUSERS } from '../../game/render/art/heroes/materials.js';
import { cross, mirror } from '../../game/render/art/heroes/forms.js';
import { gearKit as k } from './gearKit.js';

export const join = (parts) => parts.flat(9).filter(Boolean).join('');
const W = { w: 1.7 };
const pair = (d, mat, o = W) => [k.solid(d, mat, o), k.solid(mirror(d), mat, o)];
const pairLine = (d, color, w = 1.4, o = 1) => k.line(d + mirror(d), color, w, o);
const pairTrim = (d, mat, w = 1.8) => k.trim(d + mirror(d), mat, w);
const legs = (mat, d = 'M17 11H47L51 56H37.5L32 29L26.5 56H13Z') => k.solid(d, mat, { w: 2 });

const PANTS = {
  warrior: [
    ({ metal }) => [legs(TROUSERS.warrior), k.solid('M16 34L25 32L27.5 43L15 45Z', LEATHER, W), k.line('M17.5 36L20 35.5M23 34.5L25 34M17 43L19.5 42.5M23 42L25.5 41.5', metal[0], 1.3), k.line('M39 38L46 36M39.5 42L47 40', LEATHER[0], 2)],
    ({ metal }) => [legs(metal), pairLine('M17 22Q23 26 29.5 22M16.5 28Q22 32 28.5 28M15.5 48Q21 52 26.5 48', metal[2], 1.5, 0.85), pair('M14 35Q21 28.5 28.5 35L27 43Q21 47 14 43Z', metal)],
    ({ metal }) => [legs(TROUSERS.warrior), pair('M16 17L31 18L28.5 34L14.5 33Z', metal), pairLine('M22.5 19L21.5 32', metal[2], 1.5), pair('M13 45L27.5 45L26 57H12Z', metal), pair('M12 37L20.5 31L29 37L27 45L20 48L13 45Z', metal)],
    ({ metal, light }) => [legs(TROUSERS.warrior), pair('M15 17L31 18L30 28L22 37L11 29Z', metal), pair('M11 43L20.5 36L29.5 43L25 58H13Z', metal), pair('M8 32L20.5 29L30 35L20.5 45Z', metal), k.rune(`M20.5 33V41M20.5 47V54${mirror('M20.5 33V41M20.5 47V54')}`, light, 1.7)],
    ({ metal }) => [legs(metal), pairLine('M16 20Q19 24 22 20Q25 24 29 20M15 26Q18 30 21 26Q24 30 28 26M14 50Q17 54 20 50Q23 54 26 50', metal[2], 1.5, 0.95), pair('M28.5 36L20 31L4 27L13 38L5 43L16 44.5L25 46Z', BONE)],
  ],
  mage: [
    ({ cloth }) => [k.solid('M20 11H44L50 45L44 42L39 48L32 43L25 48L20 42L14 45Z', cloth, { w: 2 }), k.solid('M37 27L45 25L46 34L38 35Z', LEATHER, W), k.line('M39 28L40.5 31M43 27L44 30', PAPER[0], 1.2), k.line('M26 18V34', cloth[2], 1.6)],
    ({ main, cloth }) => [k.solid('M20 11H44Q50 34 55 54Q32 61 9 54Q14 34 20 11Z', main, { w: 2 }), pairLine('M25 20Q21 40 18 53', main[2], 1.7, 0.8), k.solid('M36 14L45 13L50 41L41 44Z', cloth, W)],
    ({ main, cloth, trim }) => [k.solid('M22 14H42L46 55H18Z', cloth, { w: 1.8 }), k.line('M25 34L32 27L39 34M24 44L32 36L40 44M23.5 53L32 45L40.5 53', trim[0], 1.6), pair('M19.5 11H31L24 34L22 58L6 54Q13 32 19.5 11Z', main), pairTrim('M7.5 50.5L22.4 54.3', trim, 2)],
    ({ main, cloth, light }) => [k.solid('M17 40H47L58 53L49 52L43 60L32 54L21 60L15 52L6 53Z', cloth, W), k.solid('M18 26H46L55 41L46 40L41 48L32 42L23 48L18 40L9 41Z', main, W), k.solid('M20 11H44L50 28L42 27L38 34L32 29L26 34L22 27L14 28Z', cloth, W), k.rune('M32 33V38M32 46V51M16 37L19 34M48 37L45 34', light, 1.9)],
    ({ main, cloth, metal, light }) => [k.solid('M20 11H44Q52 32 60 47L52 45.5L53 57L44 50L40 61L32 51L24 61L20 50L11 57L12 45.5L4 47Q12 32 20 11Z', main, { w: 2 }), k.solid('M24 12H40L45 42L38 38L32 47L26 38L19 42Z', cloth, W), k.line('M13 45L18 39M22 54L25 45M42 54L39 45M51 45L46 39', light, 2.2), [[25, 22], [38, 27], [30, 33], [35, 17]].map(([x, y]) => k.dot(x, y, 1.2, '#fff')), pair('M20 16L11 10L12 18L7 20L17 24Z', metal)],
  ],
  archer: [
    ({ main }) => [k.solid('M18 11H46L50 33L47 49H37L32 30L27 49H17L14 33Z', main, { w: 2 }), k.solid('M17 47H27.5V55H18.5ZM36.5 47H47L45.5 55H36.5Z', PAPER, W), k.solid('M38 24L46 23L47 31L39 32Z', LEATHER, W)],
    () => [legs(LEATHER, 'M18 11H46L48.5 56H38.5L32 29L25.5 56H15.5Z'), pairLine('M18.5 20L23 24M23 20L18 24M18 29L22.5 33M22.5 29L17.5 33M17 38L21.5 42M21.5 38L17 42', PAPER[1], 1.5), k.solid('M35 27L48 25L48.5 30L36.5 32Z', DARK_LEATHER, W)],
    ({ metal }) => [legs(DARK_LEATHER, 'M18 11H46L48.5 56H38.5L32 29L25.5 56H15.5Z'), k.solid('M33 17L50 15L52 33L44 40L36 34Z', metal, W), k.line('M34 23L51 21M35.5 29L51.5 27', metal[2], 1.5), k.solid('M15 40L25 38L26 47L17 49Z', metal, W), k.line('M17 24L28 22', LEATHER[0], 3), k.solid('M20 21L25 20L26 32L22.5 35Z', PAPER, W)],
    ({ metal, main, light }) => [legs(DARK_LEATHER, 'M18 11H46L48.5 56H38.5L32 29L25.5 56H15.5Z'), pair('M19 15Q9 22 10 38Q22 35 25 17Z', main), pair('M23 15Q15 28 22 43Q32 32 31 16Z', metal), pair('M15 45Q20 40 26 45L24 56L20 60L16 55Z', metal), k.rune(`M22.5 22V37M20.5 48V54${mirror('M22.5 22V37M20.5 48V54')}`, light, 1.6)],
    ({ metal }) => [legs(metal, 'M18 11H46L49 56H38.5L32 29L25.5 56H15Z'), pairLine('M17 28Q20 32 23 28Q26 32 29 28M16.5 36Q19 40 22 36Q25 40 27 36M16 44Q19 48 22 44Q24 47 26 45', metal[2], 1.6, 0.95), k.solid('M12 20L15 11H49L52 20L48 27L44 21L40 29L35 22L31 28L27 21L22 29L19 22L15 27Z', ['#cbb79a', '#86694a', '#3b2a1c'], W), pair('M14 50L4 44L13 42Z', BONE)],
  ],
  cleric: [
    () => [k.solid('M19 11H45L51 55Q32 60 13 55Z', ['#e0cfae', '#ab936c', '#5f4d33'], { w: 2 }), pairLine('M24 22Q20 40 19 54', '#5f4d33', 1.6, 0.8), k.line('M35 14L38 44M39 14L43 36', PAPER[0], 2.4), k.dot(38, 45, 2.2, PAPER[0])],
    ({ cloth, metal }) => [legs(metal), pairLine('M15 44Q20 48 26 44M14.5 50Q20 54 26 50', metal[2], 1.5), k.solid('M22 11H42L44 50L32 57L20 50Z', cloth, { w: 2 })],
    ({ main, cloth, metal }) => [legs(metal), pair('M8 18H22L23 38L15 47L7 37Z', metal), k.solid('M20 11H44V55H20Z', main, { w: 2 }), pair('M20 11H25.5V55H20Z', cloth)],
    ({ main, cloth, metal, light }) => [k.solid('M17 11H47L52 48H12Z', main, { w: 2 }), pair('M7 17H21V42L14 49L6 42Z', metal), pair('M10 25Q14 18 18 25V38H10Z', [light, '#d69a2c', '#6b430f']), k.solid('M21 11H43L46 48L38 61L32 53L26 61L18 48Z', cloth, { w: 2 })],
    ({ metal, cloth }) => [pair('M20 12Q4 16 4 42Q9 38 11 34Q9 50 14 57Q19 47 19 39Q22 47 26 50Z', metal), pairLine('M9 27Q13 30 16 24M12 40Q16 40 18 33', metal[2], 1.5), k.solid('M20 11H44L47 52L41 49L38 62L32 55L26 62L23 49L17 52Z', PAPER, { w: 2 }), k.line('M25 16L24 45M39 16L40 45', cloth[1], 2.6)],
  ],
};
const CLASS_MARK = { cleric: (f, y) => [k.flat(cross(32, y, 7), f.trim[2]), k.flat(cross(32, y, 5.6), f.r >= 1 ? f.trim[0] : PAPER[0])] };

// Cintura: corda, fibbia, fibbia con pendenti, medaglione, aquila d'oro
const BELTS = [
  () => [k.line('M16 12H48', LEATHER[2], 6), k.line('M16 11.5H48', LEATHER[0], 3), k.ball(32, 12, 3.2, LEATHER)],
  ({ trim, gem }) => [k.solid('M16 7H48L49 16.5H15Z', LEATHER, W), k.solid('M27 6H37V17.5H27Z', trim, W), k.gem(32, 11.7, 2.6, gem)],
  ({ trim, gem }) => [k.solid('M16 7H48L49 16.5H15Z', LEATHER, W), k.trim('M20 17Q21 25 27 19M44 17Q43 25 37 19', trim, 1.6), k.solid('M32 3.5L39 12L32 20.5L25 12Z', trim, W), k.gem(32, 12, 3.4, gem)],
  ({ trim, gem }) => [k.solid('M15 6H49L50 17H14Z', DARK_LEATHER, W), k.trim('M16 8.5H48M15.5 15H48.5', trim, 1.4), k.ball(32, 12, 8, trim, 1.6), k.gem(32, 12, 4.4, gem), k.dot(19, 11.8, 1.8, gem[0]), k.dot(45, 11.8, 1.8, gem[0])],
  ({ trim, gem }) => [k.solid('M15 7H49L50 17H14Z', DARK_LEATHER, W), k.solid('M32 10L20 2L21 6.5L11 4L14.5 9.5L9 11.5L16 15L14 19L27 18L32 23L37 18L50 19L48 15L55 11.5L49.5 9.5L53 4L43 6.5L44 2Z', trim, W), k.gem(32, 13, 4.6, gem)],
];
export function pants(f, classId) {
  return join([
    PANTS[classId][f.b](f),
    CLASS_MARK[classId]?.(f, 34),
    f.r >= 1 && !CLASS_MARK[classId] && classId !== 'mage' && pairTrim('M13.8 53H26.5', f.trim, f.r >= 3 ? 2.6 : 1.8),
    f.r >= 1 && classId === 'mage' && f.b < 3 && k.trim(['M17 40L25 44M39 44L47 40', 'M12 49Q32 56 52 49', 'M20 50.5H44'][f.b], f.trim, 2),
    BELTS[f.r](f),
  ]);
}

// Uno stivale, punta a destra. Suola a y 58
const sole = (mat = DARK_LEATHER, d = 'M17 52H56V58H17Z') => k.solid(d, mat, W);
const BOOTS = {
  warrior: [
    () => [k.solid('M21 20H39V37L51 43Q56 47 55 55H19Z', DARK_LEATHER, { w: 2 }), k.line('M21 28L39 33M39 28L21 33M22 40L41 42', LEATHER[0], 2), sole()],
    ({ metal }) => [k.solid('M20 14H39V36L51 43Q56 47 55 55H19Z', LEATHER, { w: 2 }), k.solid('M27 12H40V37L30 39Z', metal, W), k.solid('M42 38.5L51 43Q56 47 55 55H41Z', metal, W), sole()],
    ({ metal }) => [k.solid('M18 13H41V35L57 46V55H18Z', metal, { w: 2 }), k.solid('M17 16Q29 2 43 16L39 26H21Z', metal, W), k.line('M39 36L37 53M46 40L44 53M51.5 44L50.5 53M19 34H40', metal[2], 1.8), sole(metal, 'M16 53H58V59H16Z')],
    ({ metal, light }) => [k.solid('M17 16L42 14V35L60 48V55H18Z', metal, { w: 2 }), k.solid('M30 1L46 14L32 28L16 15Z', metal, W), k.solid('M42 36L54 38L60 48L45 47Z', metal, W), k.rune('M31 9V20M26 15H36M29 32V48', light, 1.9), sole(metal, 'M15 53H61V59H15Z')],
    ({ metal }) => [k.solid('M19 15H41V35L52 42L56 55H18Z', metal, { w: 2 }), k.line('M20 28Q25 33 30 28Q35 33 40 28M20 36Q25 41 30 36Q35 41 40 37M30 46Q35 50 40 46Q45 50 50 47', metal[2], 1.8, 0.95), k.solid('M17 19L10 4L22 9L31 2L38 10L51 3L43 21L30 26Z', BONE, W), k.solid('M44 52L49 60L51 52ZM52 51L60 60L58 49Z', BONE, W), sole(metal, 'M16 53H47V59H16Z')],
  ],
  mage: [
    ({ cloth }) => [k.solid('M23 30H41L43 39L51 45Q56 49 54 55H21Z', cloth, { w: 2 }), k.line('M23 36L41 34', LEATHER[0], 3), sole(LEATHER, 'M20 53H55V58H20Z')],
    ({ cloth }) => [k.solid('M22 24H40L42 37Q51 41 55 34Q62 30 61 38Q60 52 48 56H20Z', cloth, { w: 2 }), k.solid('M20 21L42 21L44 31L36 28L31 34L26 28L18 31Z', LEATHER, W)],
    ({ main, cloth }) => [k.solid('M22 12H39L41 36Q51 40 54 31Q56 23 62 29Q63 50 49 56H19Z', main, { w: 2 }), k.solid('M17 9H44L41 24L30.5 18L20 24Z', cloth, W), k.line('M31 24V48', cloth[1], 2.4)],
    ({ main, cloth, light }) => [k.solid('M23 21H40L42 37L56 46Q59 51 56 54H20Z', main, { w: 2 }), k.solid('M16 6L31 12L46 6L43 27L31 34L19 27Z', cloth, W), k.rune('M31 17V28M27 22L31 18L35 22M31 40H44', light, 2), k.solid('M20 56H30L27 61H22ZM35 56H48L45 62H38Z', cloth, W)],
    ({ main, cloth, metal, light }) => [k.solid('M22 18H40L42 36Q52 40 55 28Q51 24 47 27Q48 17 57 19Q65 25 60 41Q56 55 48 56H19Z', main, { w: 2 }), k.solid('M14 3L23 10L29 1L36 9L47 2L43 25L31 32L18 25Z', metal, W), k.line('M22 40L26 34L29 42L34 35L37 44', light, 2.2), k.solid('M18 56L23 49L28 55L34 49L39 55L46 50L50 57Z', cloth, W)],
  ],
  archer: [
    ({ main }) => [k.solid('M22 23H39V37L50 43Q56 48 54 55H20Z', LEATHER, { w: 2 }), k.solid('M23 11H38V27H23Z', main, W), k.line('M22 24L39 30M39 24L22 30M22 34L39 39', PAPER[1], 2), sole()],
    () => [k.solid('M20 12H39V36L51 43Q56 47 55 55H19Z', LEATHER, { w: 2 }), k.solid('M15 5L44 7L41 21L33 17L27 24L17 18Z', DARK_LEATHER, W), k.line('M25 28L35 32M25 32L35 28M25 37L36 41M25 41L37 37', PAPER[1], 1.7), sole()],
    ({ metal }) => [k.solid('M20 8H39V36L51 43Q56 47 55 55H19Z', DARK_LEATHER, { w: 2 }), k.solid('M27 5L43 7L42 32L33 41L28 27Z', metal, W), k.line('M19 18H29M19 30H29M20 42H38', LEATHER[0], 3), k.solid('M19 20L12 21L13 36L16 41L20 35Z', PAPER, W), k.solid('M13 14H19V23H13Z', LEATHER, W), sole()],
    ({ metal, main, light }) => [k.solid('M22 16H39V37L53 44L60 41Q59 52 53 55H19Z', DARK_LEATHER, { w: 2 }), k.solid('M33 1Q49 14 40 37Q24 29 33 1Z', metal, W), k.solid('M26 5Q12 14 19 34Q32 27 26 5Z', main, W), k.solid('M40 38Q53 37 58 44Q50 51 40 48Z', metal, W), k.rune('M35 10L37 30M22 13L22 27', light, 1.8), sole()],
    ({ metal }) => [k.solid('M20 14H40V36L52 42L56 55H19Z', metal, { w: 2 }), k.line('M21 28Q25 32 30 28Q35 32 39 28M21 36Q25 40 30 36Q35 40 40 37M27 46Q32 50 37 46Q42 50 47 47', metal[2], 1.8, 0.95), k.solid('M13 18L17 6L22 10L27 3L32 9L38 3L41 9L48 7L44 20L39 17L35 25L30 18L25 25L20 18Z', ['#cbb79a', '#86694a', '#3b2a1c'], W), k.solid('M43 53Q49 47 53 53L55 60L50 57L47 61ZM54 53Q58 49 61 55L62 60L57 58Z', BONE, W), sole(DARK_LEATHER, 'M17 53H44V58H17Z')],
  ],
  cleric: [
    () => [k.solid('M24 14H37V40L49 46Q54 49 52 54H22Z', SKIN, { w: 1.7 }), k.line('M24 20L37 29M37 20L24 29M24 33L37 42M37 34L24 41M41 42L38 53M47 45L44 53', LEATHER[2], 4), k.line('M24 20L37 29M37 20L24 29M24 33L37 42M37 34L24 41M41 42L38 53M47 45L44 53', LEATHER[0], 2.2), sole(LEATHER)],
    ({ main, metal }) => [k.solid('M21 12H39V36L51 43Q56 47 55 55H19Z', main, { w: 2 }), k.solid('M24 14Q31 9 39 14V33L31.5 39L24 33Z', metal, W), k.line('M20 44H42', LEATHER[1], 3.4), sole(LEATHER)],
    ({ metal, main, cloth }) => [k.solid('M20 12H40V35L52 42Q57 47 56 55H18Z', metal, { w: 2 }), k.solid('M20 3H44V23Q43 33 32 38Q21 33 20 23Z', main, W), k.flat(cross(32, 18, 8), cloth[1]), k.line('M42 37L40 53M49 41L47 53', metal[2], 1.8), sole(metal)],
    ({ metal, light }) => [k.solid('M20 16H40V35L52 42Q57 47 56 55H18Z', metal, { w: 2 }), k.solid('M23 21Q12 19 5 6Q18 7 26 13ZM22 31Q12 30 7 20Q17 21 24 24Z', PAPER, W), k.solid('M30 2L42 12V28L30 37L20 28V12Z', metal, W), k.solid('M26 14Q30.5 8 35 14V26H26Z', [light, '#d69a2c', '#6b430f'], W), sole(metal)],
    ({ metal, cloth }) => [k.solid('M20 14H40V35L52 42Q57 47 56 55H18Z', metal, { w: 2 }), k.solid('M24 38Q7 37 1 21Q11 24 14 23Q5 17 3 5Q19 8 27 21Z', PAPER, W), k.line('M7 11Q15 17 22 28M6 25Q14 31 21 33', PAPER[2], 1.5), k.solid('M31 0L36 8L46 6L42 16L48 22L41 27L31 38L23 27L17 20L24 16L20 6L28 8Z', metal, W), k.flat(cross(32.5, 18, 6.5), cloth[1]), k.line('M41 40L38 52M48 43L46 52', metal[2], 1.8), sole(metal)],
  ],
};

// Fregi della rarità sul gambale: orlo, gemma, sperone, ala
const boot = (f, classId) => [
  f.r === 4 && k.solid('M21 40L4 29L8 37L1 39L9 44L5 49L21 50Z', f.trim, W),
  f.r === 3 && k.solid('M21 43L8 39L12 45L6 49L21 50Z', f.trim, W),
  BOOTS[classId][f.b](f),
  f.r >= 1 && k.trim(classId === 'mage' ? 'M22 47.5Q36 51 50 46.5' : 'M20 49.5H54', f.trim, f.r >= 3 ? 2.6 : 1.8),
  f.r >= 2 && [k.trim(classId === 'mage' ? 'M21.5 40Q32 43.5 42 40' : 'M20 41.5Q31 45 41 41.5', f.trim, 2.4), f.r >= 3 && k.ball(31, 42.5, f.r === 4 ? 7.5 : 6.2, f.trim, 1.5), k.gem(31, 42.5, [0, 0, 4.2, 4, 5][f.r], f.gem)],
];
export const boots = (f, classId) => join([
  `<g transform="translate(-6 -2) scale(0.92)">${join([BOOTS[classId][f.b](f)])}</g>`,
  '<g transform="translate(5 3) scale(0.93)">', boot(f, classId), '</g>',
]);
