// Arciere: cappuccio a punta, giustacuore e mantella; arco, freccia e faretra su layer separati
import { CLASS_COLORS, SKIN, tint } from '../bible.js';

const { main, cloth } = CLASS_COLORS.archer;

export const body = (k, o) => {
  const hood = tint(o.helm, main);
  const jerkin = tint(o.armor, ['#a9724a', '#5e3720']);
  return [
    // Mantella sfrangiata
    k.cel('M23 29C13 34 9 45 10 54L16 50L19 56L24 49L28 52L30 40Z', cloth),
    // Gambe e stivali
    k.cel('M23 45H30V55Q30 58 26 58H20Q20 53 23 52Z', ['#7a5032', '#402514']),
    k.cel('M34 45H41V52Q45 53 45 58H36Q34 58 34 55Z', ['#7a5032', '#402514']),
    // Giustacuore
    k.cel('M22 32Q32 28 42 32L42 49Q32 53 22 49Z', jerkin),
    k.line('M24 33L40 47', '#14141c', 4),
    k.line('M24 33L40 47', '#d8b77a', 1.800),
    k.path('M22 43Q32 47 42 43V46.500Q32 50.500 22 46.500Z', k.mat('leather'), 1.800),
    k.path('M31 44H36V49H31Z', k.mat('gold'), 1.500),
    // Cappuccio a punta
    k.cel('M46 20C46 10 39 5 31 6C24 7 20 10 12 9C17 13 18 17 19 22C19 30 24 35 33 35C42 35 46 29 46 20Z', hood),
    k.path('M29 20Q33 12 41 14Q46 18 45 26Q40 32 32 31Q28 27 29 20Z', '#14141c', 0),
    k.cel('M31 23Q36 19 44 22Q44 29 38 31Q32 30 31 23Z', SKIN, { w: 0, drop: 2 }),
    k.disc(36.500, 24, 1.600, '#14141c', 0),
    k.disc(42, 24, 1.600, '#14141c', 0),
    k.line('M33 21L38 21.500M40 21.500L44 21', '#14141c', 1.500),
  ].join('');
};

// Impugnatura in (15, 24), ventre dell'arco verso +x
export const bow = (k, o) => {
  const wood = tint(o.weapon, ['#c98f52', '#7a4a20']);
  return [
    k.line('M7 4L7 44', '#14141c', 2.600),
    k.line('M7 4L7 44', '#eee8d6', 1),
    k.cel('M5 2Q24 10 20 24Q24 38 5 46L4 42Q15 34 13 24Q15 14 4 6Z', wood, { w: 2.200, drop: 2 }),
    k.path('M12.500 19.500H20.500V28.500H12.500Z', k.mat('leather'), 1.800),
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
  const band = tint(o.armor, ['#d0a03c', '#8a5f14']);
  return [
    k.path('M5 8L3 1L10 4Z', '#e9f2e4', 1.600),
    k.path('M10 7L11 0L16 6Z', '#e25b4a', 1.600),
    k.cel('M4 7L16 5L21 28L11 31Z', ['#8a5a36', '#4a2c18']),
    k.cel('M4.500 10L16.500 8L17.500 12.500L5.500 14.500Z', band, { w: 1.600, drop: 1.500 }),
  ].join('');
};
