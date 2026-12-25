// Chierico: tonaca bianca, stola e aureola; martello sacro e tomo su layer separati
import { CLASS_COLORS, SKIN, tint } from '../bible.js';

const { main, cloth } = CLASS_COLORS.cleric;

export const body = (k, o) => {
  const stole = tint(o.armor, cloth);
  const circlet = tint(o.helm, ['#ffd95e', '#b77f14']);
  return [
    k.cel('M23 30C14 35 11 46 12 55L24 52L30 38Z', stole),
    k.cel('M21 52H30V58H20Z', ['#8a5a36', '#4a2c18']),
    k.cel('M35 52H43L45 58H35Z', ['#8a5a36', '#4a2c18']),
    // Tonaca
    k.cel('M22 31Q32 27 43 31L47 54Q32 59 17 54Z', main),
    k.cel('M26 31L31 31L30 52L24 51Z', stole, { w: 1.800, drop: 2 }),
    k.cel('M36 31L41 31L43 51L37 52Z', stole, { w: 1.800, drop: 2 }),
    k.path('M20.500 42Q32 46 44 42V45.500Q32 49.500 20.500 45.500Z', k.mat('gold'), 1.800),
    k.path('M32 33H35V35.500H38V38.500H35V43H32V38.500H29V35.500H32Z', k.mat('gold'), 1.400),
    // Volto e capelli
    k.cel('M22 19C22 9 46 9 46 20Q46 33 34 33Q22 32 22 19Z', SKIN),
    k.cel('M20 24C16 6 34 4 41 8Q49 12 47 20Q40 13 34 14Q28 15 28 22Q28 28 25 31Q20 29 20 24Z', ['#d9984a', '#8a5420']),
    k.disc(36.500, 22, 1.700, '#14141c', 0),
    k.disc(42.500, 22, 1.700, '#14141c', 0),
    k.line('M38 27.500Q40 29 42.500 27.500', '#14141c', 1.500),
    k.cel('M23 14Q33 9 45 14L45.500 17Q33 13 22.500 17.500Z', circlet, { w: 1.400, drop: 1.500 }),
    // Aureola
    k.halo(32, 5, 13, '#ffdf6b'),
    `<ellipse cx="32" cy="4.500" rx="11" ry="3.200" stroke="#14141c" stroke-width="4.200"/>`,
    `<ellipse cx="32" cy="4.500" rx="11" ry="3.200" stroke="#ffdf6b" stroke-width="2"/>`,
  ].join('');
};

// Impugnatura in (9, 14), testa del martello verso +x
export const hammer = (k, o) => {
  const head = tint(o.weapon, ['#ffe89a', '#b8821c']);
  return [
    k.path('M3 11.800H30V16.200H3Z', k.mat('wood'), 2),
    k.path('M6 11H14V17H6Z', k.mat('leather'), 1.600),
    k.disc(3.500, 14, 2.600, k.mat('gold'), 1.800),
    k.cel('M27 4H39Q42 5 42 8V20Q42 23 39 24H27Z', head),
    k.path('M31 3H35.500V25H31Z', k.mat('steel'), 1.800),
    k.disc(33.200, 14, 2.600, k.mat('ice'), 1.400),
  ].join('');
};

export const tome = (k, o) => {
  const cover = tint(o.armor, ['#a0522d', '#5c2a12']);
  return [
    k.path('M4 4L17 3L19 19L6 21Z', '#f4ecd4', 2),
    k.cel('M2 3L15 2L17 18L4 20Z', cover),
    k.path('M8 6H11V9H14V12H11V16H8V12H5.500V9H8Z', k.mat('gold'), 1.200),
  ].join('');
};
