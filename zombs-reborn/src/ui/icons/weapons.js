import { shape, flat, line, disc, spark, grad } from './base.js';

// Un'arma per classe, in diagonale: `m` materiale, `t` finitura, `gem` colore della gemma
export const WEAPON_SHAPES = {
  // Spada lunga
  warrior: (m, t, gem) => [
    shape('M57 5V17L27 47L17 37L45 7Z', grad(m), 3),
    flat('M56 7L24 39L21 37L47 8Z', '#fff', 0.7),
    line('M51 12L24 40', '#07070b', 1.5, 0.45),
    shape('M9 33L13 29L35 51L31 55Z', grad(t), 2.5),
    shape('M16 42L22 48L13 57L7 51Z', grad('leather'), 2),
    disc(8, 56, 5, grad(t), 2),
    disc(22, 42, 3.5, gem, 1.5),
  ].join(''),
  // Bastone runico con sfera tra due artigli
  mage: (m, t, gem) => [
    line('M9 57L40 24', '#07070b', 10),
    line('M9 57L40 24', grad('wood'), 5.5),
    line('M16 49L20 45M22 43L26 39', grad(t), 7),
    shape('M34 28C28 18 32 6 44 4C40 9 39 13 40 16L48 24C51 25 55 24 60 20C58 32 46 36 36 30Z', grad(m), 2.5),
    disc(47, 17, 10, gem, 2.5),
    flat('M41 13C43 9 49 8 53 11C48 11 44 12 41 13Z', '#fff', 0.85),
    spark(56, 36, 5), spark(28, 12, 4),
  ].join(''),
  // Arco lungo con freccia incoccata
  archer: (m, t, gem) => [
    line('M14 8L56 50', '#e9e2d0', 1.5),
    line('M14 8C40 2 62 24 56 50', '#07070b', 10),
    line('M14 8C40 2 62 24 56 50', grad('wood'), 5.5),
    shape('M10 4L20 6L16 14Z', grad(m), 2),
    shape('M60 54L58 44L50 48Z', grad(m), 2),
    line('M40 13C45 16 48 19 51 24', grad(t), 8),
    line('M13 51L42 22', '#07070b', 5),
    line('M13 51L42 22', '#d8c7a0', 2),
    shape('M50 14L45 28L42 22L36 19Z', grad(m), 2),
    shape('M15 49L6 48L4 56L11 54L10 61L18 59Z', grad('leaf'), 1.5),
    disc(46, 18.5, 3, gem, 1),
  ].join(''),
  // Mazza sacra flangiata
  cleric: (m, t, gem) => [
    line('M10 56L36 30', '#07070b', 10),
    line('M10 56L36 30', grad('wood'), 5.5),
    line('M14 52L22 44', grad('leather'), 7),
    disc(9, 57, 4.5, grad(t), 2),
    shape('M30 20L40 24L44 34L36 36L28 28Z', grad(t), 2),
    shape('M44 2L49 12L60 10L54 20L62 28L51 29L50 40L42 32L32 34L35 23L28 14L39 14Z', grad(m), 2.5),
    disc(45, 21, 7, grad('holy'), 2),
    disc(45, 21, 3, gem),
    spark(58, 45, 5, '#fff3b0'),
  ].join(''),
};
