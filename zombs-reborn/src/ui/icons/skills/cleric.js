import { art, shape, flat, line, disc, glow, spark, grad } from '../base.js';

const rays = (cx, cy, inner, outer, color) => Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const p = (r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  return line(`M${p(inner)}L${p(outer)}`, color, 2.5, 0.75);
}).join('');

export const CLERIC_SKILL_ART = {
  // Martello d'oro tra i raggi
  hammer: art('holy', [
    glow('holy', 38, 24),
    rays(40, 22, 19, 28, '#fff3b0'),
    shape('M8 54L30 30L36 36L14 60Z', grad('wood')),
    shape('M26 13L39 2L62 25L49 38Z', grad('gold'), 3),
    shape('M31 15L40 8L56 24L47 32Z', grad('holy'), 1.5),
    flat('M28 13L39 4L45 10L34 19Z', '#fff', 0.55),
    disc(11, 57, 4.5, grad('gold'), 2),
    disc(44, 20, 3.5, grad('ice'), 1.5),
  ].join('')),
  // Cerchio sacro inciso a terra, con croce di luce
  consecrate: art('holy', [
    glow('holy', 32, 40),
    `<ellipse cx="32" cy="46" rx="28" ry="13" fill="url(#glow-holy)" stroke="#ffdf6b" stroke-width="3"/>`,
    `<ellipse cx="32" cy="46" rx="19" ry="8" stroke="#fff6c2" stroke-width="2" stroke-dasharray="5 4"/>`,
    shape('M28 4H36V15H46V23H36V46H28V23H18V15H28Z', grad('holy'), 2.5),
    flat('M29 6H32V44H29Z', '#fff', 0.8),
    spark(10, 26, 5), spark(54, 30, 6), spark(48, 8, 4),
  ].join('')),
  // Croce curativa tra onde di luce
  healwave: art('archer', [
    glow('leaf'),
    line('M13 14C3 24 3 40 13 50M51 14C61 24 61 40 51 50', '#8ff0a4', 4),
    line('M19 21C13 27 13 37 19 43M45 21C51 27 51 37 45 43', '#e9ffe4', 2.5),
    shape('M25 13H39V25H51V39H39V51H25V39H13V25H25Z', grad('leaf'), 3),
    shape('M29 18H35V29H46V35H35V46H29V35H18V29H29Z', grad('holy'), 1.5),
    spark(48, 12, 5),
  ].join('')),
  // Aureola e ali sopra una stella
  blessing: art('holy', [
    glow('holy'),
    `<ellipse cx="32" cy="10" rx="14" ry="5" stroke="#ffdf6b" stroke-width="3.5"/>`,
    shape('M27 30C18 20 9 18 2 22C8 25 8 28 7 30C11 31 12 34 11 37C15 37 17 39 17 43C22 42 26 40 28 37Z', grad('bone'), 2),
    shape('M37 30C46 20 55 18 62 22C56 25 56 28 57 30C53 31 52 34 53 37C49 37 47 39 47 43C42 42 38 40 36 37Z', grad('bone'), 2),
    shape('M32 18L37 31L50 34L37 39L32 60L27 39L14 34L27 31Z', grad('gold'), 2.5),
    disc(32, 35, 5, grad('holy')),
    spark(32, 35, 9),
  ].join('')),
};
