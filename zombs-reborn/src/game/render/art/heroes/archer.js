// Arciere: cappuccio a punta, giustacuore e mantella; arco, freccia e faretra su layer separati
import { CLASS_COLORS } from '../bible.js';
import { colorsOf } from './palette.js';
import { pauldrons, bandCape } from './armor.js';
import { setPauldrons, setCape } from './setGear.js';

const { cloth } = CLASS_COLORS.archer;

export const cape = (k, o) => (o.aset ? setCape(k, o.aset)
  : bandCape(k, o.aband || 0, cloth, 'M23 29C13 34 9 45 10 54L16 50L19 56L24 49L28 52L30 40Z')).join('');

export const body = (k, o) => {
  const jerkin = colorsOf(o.armor, o.aset, ['#a9724a', '#5e3720']);
  return [
    // Gambe e stivali
    k.cel('M23 45H30V55Q30 58 26 58H20Q20 53 23 52Z', ['#7a5032', '#402514']),
    k.cel('M34 45H41V52Q45 53 45 58H36Q34 58 34 55Z', ['#7a5032', '#402514']),
    // Giustacuore
    k.cel('M22 32Q32 28 42 32L42 49Q32 53 22 49Z', jerkin),
    k.line('M24 33L40 47', '#14141c', 4),
    k.line('M24 33L40 47', '#d8b77a', 1.800),
    k.path('M22 43Q32 47 42 43V46.500Q32 50.500 22 46.500Z', k.mat('leather'), 1.800),
    k.path('M31 44H36V49H31Z', k.mat('gold'), 1.500),
    ...(o.aset ? setPauldrons(k, o.aset) : pauldrons(k, o.armor, o.aband || 0)),
  ].join('');
};

// Cocca in (4, 6), punta verso +x
export const arrow = (k) => [
  k.line('M5 6H28', '#14141c', 4),
  k.line('M5 6H28', '#d8b77a', 1.800),
  k.path('M27 2L35 6L27 10L29 6Z', k.mat('steel'), 1.600),
  k.path('M2 2H8L11 6L8 10H2L5 6Z', '#e9f2e4', 1.400),
].join('');

export const quiver = (k, o) => {
  const band = colorsOf(o.armor, o.aset, ['#d0a03c', '#8a5f14']);
  return [
    k.path('M5 8L3 1L10 4Z', '#e9f2e4', 1.600),
    k.path('M10 7L11 0L16 6Z', '#e25b4a', 1.600),
    k.cel('M4 7L16 5L21 28L11 31Z', ['#8a5a36', '#4a2c18']),
    k.cel('M4.500 10L16.500 8L17.500 12.500L5.500 14.500Z', band, { w: 1.600, drop: 1.500 }),
  ].join('');
};
