// Chierico: tonaca bianca, stola e aureola; martello sacro e tomo su layer separati
import { CLASS_COLORS } from '../bible.js';
import { colorsOf } from './palette.js';
import { pauldrons, bandCape } from './armor.js';
import { setPauldrons, setCape } from './setGear.js';

const { main, cloth } = CLASS_COLORS.cleric;

export const cape = (k, o) => (o.aset ? setCape(k, o.aset)
  : bandCape(k, o.aband || 0, colorsOf(o.armor, null, cloth), 'M23 30C14 35 11 46 12 55L24 52L30 38Z')).join('');

export const body = (k, o) => {
  const stole = colorsOf(o.armor, o.aset, cloth);
  return [
    k.cel('M21 52H30V58H20Z', ['#8a5a36', '#4a2c18']),
    k.cel('M35 52H43L45 58H35Z', ['#8a5a36', '#4a2c18']),
    // Tonaca
    k.cel('M22 31Q32 27 43 31L47 54Q32 59 17 54Z', main),
    k.cel('M26 31L31 31L30 52L24 51Z', stole, { w: 1.800, drop: 2 }),
    k.cel('M36 31L41 31L43 51L37 52Z', stole, { w: 1.800, drop: 2 }),
    k.path('M20.500 42Q32 46 44 42V45.500Q32 49.500 20.500 45.500Z', k.mat('gold'), 1.800),
    k.path('M32 33H35V35.500H38V38.500H35V43H32V38.500H29V35.500H32Z', k.mat('gold'), 1.400),
    ...(o.aset ? setPauldrons(k, o.aset) : pauldrons(k, o.armor, o.aband || 0)),
  ].join('');
};

export const tome = (k, o) => {
  const cover = colorsOf(o.armor, o.aset, ['#a0522d', '#5c2a12']);
  return [
    k.path('M4 4L17 3L19 19L6 21Z', '#f4ecd4', 2),
    k.cel('M2 3L15 2L17 18L4 20Z', cover),
    k.path('M8 6H11V9H14V12H11V16H8V12H5.500V9H8Z', k.mat('gold'), 1.200),
  ].join('');
};
