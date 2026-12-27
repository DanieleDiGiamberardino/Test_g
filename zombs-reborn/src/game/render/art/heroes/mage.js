// Mago: cappello a punta, veste lunga e occhi arcani; bastone e focus su layer separati
import { CLASS_COLORS, tint } from '../bible.js';
import { colorsOf } from './palette.js';
import { pauldrons, bandCape } from './armor.js';
import { setPauldrons, setCape } from './setGear.js';

const { main, cloth } = CLASS_COLORS.mage;

export const cape = (k, o) => (o.aset ? setCape(k, o.aset) : bandCape(k, o.aband || 0, cloth, null)).join('');

export const body = (k, o) => {
  const trim = colorsOf(o.armor, o.aset, ['#f3c84a', '#a8701a']);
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
    ...(o.aset ? setPauldrons(k, o.aset) : pauldrons(k, o.armor, o.aband || 0)),
  ].join('');
};

export const focus = (k, o) => {
  const gem = colorsOf(o.weapon, o.accent, ['#9fe6ff', '#2a7fb8']);
  return [
    k.halo(10, 10, 10, gem[0]),
    k.cel('M10 3.500L15 10L10 16.500L5 10Z', gem, { w: 1.800, drop: 2.500 }),
    k.spark(8.500, 8, 2.500),
  ].join('');
};
