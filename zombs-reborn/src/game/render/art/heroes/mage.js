// Mago: cappello a punta, veste lunga e occhi arcani; bastone e focus su layer separati
import { CLASS_COLORS, SKIN, tint } from '../bible.js';

const { main, cloth } = CLASS_COLORS.mage;

export const body = (k, o) => {
  const hat = tint(o.helm, cloth);
  const trim = tint(o.armor, ['#f3c84a', '#a8701a']);
  return [
    // Punte degli stivali
    k.cel('M21 52H30V58H20Z', ['#5a3a72', '#2c1a3e']),
    k.cel('M35 52H43L45 58H35Z', ['#5a3a72', '#2c1a3e']),
    // Veste svasata
    k.cel('M24 31Q32 28 41 31L49 54Q32 60 15 54Z', main),
    k.cel('M15 54Q32 60 49 54L47.500 49Q32 55 16.500 49Z', trim, { w: 1.8, drop: 2 }),
    k.path('M30 33L34 33L37 55L30 56Z', cloth[1], 1.6),
    k.path('M22 40Q32 44 43 40V44Q32 48 22 44Z', k.mat('leather'), 2),
    k.path('M33 39L37 43.500L33 48L29 43.500Z', k.mat('ice'), 1.6),
    // Volto e barba
    k.cel('M24 21Q34 17 44 21V30Q35 36 25 31Z', SKIN),
    k.cel('M27 29Q35 34 44 28Q43 38 37 45Q29 39 27 29Z', ['#f4f4fb', '#b9b9cf'], { w: 2 }),
    k.disc(36.500, 25, 1.700, '#14141c', 0),
    k.disc(42.500, 25, 1.700, '#14141c', 0),
    k.disc(37, 24.500, 0.700, '#8fe3ff', 0),
    k.disc(43, 24.500, 0.700, '#8fe3ff', 0),
    // Cappello: cono piegato all'indietro, fascia e falda
    k.cel('M22 20C24 11 27 6 20 4C14 3 11 7 8 11C10 1 20 -1 29 2C39 5 43 12 45 20Z', hat),
    k.cel('M22.500 15.500Q33 11 44 15.500L45.500 21Q33 17 21.500 21Z', trim, { w: 1.6, drop: 2 }),
    k.cel('M12 22Q22 15 34 16Q48 16 56 23Q46 27 33 24Q20 23 12 22Z', hat),
    k.spark(29, 9, 3.500, '#ffe9a8'),
    k.disc(8.500, 11.500, 2.800, k.mat('gold'), 1.600),
  ].join('');
};

// Impugnatura in (14, 10), sfera verso +x
export const staff = (k, o) => {
  const gem = tint(o.weapon, ['#d9b3ff', '#7b34c9']);
  return [
    k.path('M2 8H35V12H2Z', k.mat('wood'), 2),
    k.path('M11 7.200H18V12.800H11Z', k.mat('leather'), 1.600),
    k.path('M31 10C32 3 40 0 46 3C39 4 37 7 37 10C37 13 39 16 46 17C40 20 32 17 31 10Z', k.mat('gold'), 2),
    k.cel('M42 4.500A5.500 5.500 0 1 1 41.990 4.500Z', gem, { drop: 2.500 }),
    k.disc(40.500, 8, 1.500, '#fff', 0),
  ].join('');
};

export const focus = (k, o) => {
  const gem = tint(o.weapon, ['#9fe6ff', '#2a7fb8']);
  return [
    k.halo(10, 10, 10, gem[0]),
    k.cel('M10 3.500L15 10L10 16.500L5 10Z', gem, { w: 1.800, drop: 2.500 }),
    k.spark(8.500, 8, 2.500),
  ].join('');
};
