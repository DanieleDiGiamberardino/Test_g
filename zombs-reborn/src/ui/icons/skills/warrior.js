import { art, shape, flat, line, disc, glow, spark, grad } from '../base.js';

export const WARRIOR_SKILL_ART = {
  // Ascia da guerra che apre un arco di sangue
  cleave: art('warrior', [
    glow('blood', 34, 30),
    shape('M7 40C8 19 28 5 55 10C36 14 22 26 19 48Z', grad('blood'), 2),
    line('M12 36C17 22 30 13 46 11', '#ffd9cf', 2, 0.85),
    shape('M14 55L43 22L49 27L20 60Z', grad('wood')),
    shape('M36 16C46 8 58 10 61 20C62 30 55 40 44 40C48 33 47 29 43 27L38 31L32 25Z', grad('steel')),
    flat('M42 14C50 11 57 14 59 21C53 17 47 17 42 14Z', '#fff', 0.7),
    disc(43, 27, 3, grad('gold'), 1.5),
  ].join('')),
  // Scudo lanciato in avanti con scie di velocità
  charge: art('warrior', [
    glow('fire', 40, 32),
    line('M4 18H22M2 32H18M5 46H23', '#ffd9a0', 3.5, 0.8),
    shape('M24 12L45 8L60 22L57 46L40 58L26 46C30 34 30 24 24 12Z', grad('steel'), 3),
    shape('M31 18L44 15L53 25L51 42L40 50L33 43C35 34 35 26 31 18Z', grad('blood'), 2),
    shape('M38 24L50 32L38 41L41 32Z', grad('gold'), 1.5),
    flat('M26 13L45 9L57 21L44 14Z', '#fff', 0.6),
    spark(58, 12, 6),
  ].join('')),
  // Due lame in rotazione dentro un vortice
  whirlwind: art('warrior', [
    glow('blood'),
    line('M11 24C18 8 44 6 54 22', '#ffd0c4', 3, 0.7),
    line('M53 40C46 56 20 58 10 42', '#ffd0c4', 3, 0.7),
    line('M19 26C24 17 40 16 45 26', '#fff', 1.5, 0.5),
    shape('M32 27C36 12 48 6 60 8C58 22 48 31 35 33Z', grad('steel')),
    shape('M32 37C28 52 16 58 4 56C6 42 16 33 29 31Z', grad('steel')),
    flat('M37 25C40 16 47 11 56 11C48 15 43 20 37 25Z', '#fff', 0.75),
    flat('M27 39C24 48 17 53 8 53C16 49 21 44 27 39Z', '#fff', 0.75),
    disc(32, 32, 8, grad('gold'), 2.5),
    disc(32, 32, 3.5, grad('blood'), 1),
  ].join('')),
  // Corno da guerra che fa tremare l'aria
  warcry: art('warrior', [
    glow('fire', 44, 24),
    line('M45 8C54 14 58 22 58 31M51 4C61 12 65 22 63 34', '#ffd27a', 3),
    shape('M10 50C6 46 6 42 9 40C22 36 30 26 33 12L50 30C38 32 24 42 17 54C15 56 12 54 10 50Z', grad('bone'), 3),
    shape('M33 10C38 8 52 24 52 31C48 34 31 16 33 10Z', grad('gold')),
    line('M19 36L27 45M27 27L37 38', '#6e4128', 4),
    flat('M13 41C22 37 29 30 33 20C32 31 24 39 13 41Z', '#fff', 0.6),
  ].join('')),
};
