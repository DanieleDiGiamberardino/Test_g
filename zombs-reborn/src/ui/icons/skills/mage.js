import { art, shape, flat, line, disc, glow, spark, grad } from '../base.js';

export const MAGE_SKILL_ART = {
  // Meteora infuocata con la sua coda
  fireball: art('fire', [
    glow('fire', 38, 30),
    shape('M3 58C12 46 10 40 18 30C18 36 21 38 23 36C20 22 30 12 44 9C40 14 42 17 46 16C58 20 62 32 57 43C50 56 34 58 26 50C20 56 12 58 3 58Z', grad('fire')),
    disc(40, 34, 14, grad('holy')),
    flat('M30 30C32 22 42 20 49 26C42 25 36 27 30 30Z', '#fff', 0.85),
    line('M8 52C16 48 20 44 24 40', '#fff3a6', 2.5, 0.8),
    spark(12, 18, 5, '#ffd27a'), spark(55, 54, 4, '#ffd27a'),
  ].join('')),
  // Stella di cristalli di ghiaccio che esplode dal centro
  frostnova: art('frost', [
    glow('ice'),
    `<circle cx="32" cy="32" r="22" stroke="#bff0ff" stroke-width="2" stroke-opacity="0.6" stroke-dasharray="7 6"/>`,
    ...[0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a} 32 32)">${shape('M32 3L38 17L32 30L26 17Z', grad('ice'), 2)}${flat('M32 6L32 28L28 17Z', '#fff', 0.7)}</g>`),
    ...[30, 90, 150, 210, 270, 330].map((a) => `<g transform="rotate(${a} 32 32)">${shape('M32 12L35 19L32 26L29 19Z', grad('ice'), 1.5)}</g>`),
    disc(32, 32, 7, grad('bolt'), 2),
    spark(32, 32, 7),
  ].join('')),
  // Fulmine che salta tra tre sfere
  chain: art('storm', [
    glow('bolt'),
    line('M12 14L26 22L20 30L40 38L33 44L52 52M26 22L46 14L44 20L54 24', '#5b5bd6', 7, 0.8),
    line('M12 14L26 22L20 30L40 38L33 44L52 52M26 22L46 14L44 20L54 24', '#e8f0ff', 2.8),
    disc(12, 14, 7, grad('bolt'), 2),
    disc(54, 25, 7, grad('bolt'), 2),
    disc(51, 52, 8, grad('bolt'), 2),
    spark(12, 14, 6), spark(54, 25, 6), spark(51, 52, 7),
    spark(20, 48, 4, '#c4d6ff'),
  ].join('')),
  // Scudo runico esagonale
  arcaneshield: art('arcane', [
    glow('arcane'),
    shape('M32 4L55 17V43L32 60L9 43V17Z', grad('arcane'), 3),
    shape('M32 12L48 21V40L32 51L16 40V21Z', grad('shadow'), 1.5),
    line('M32 18L43 36H21ZM32 45L21 27H43Z', '#f6e3ff', 2),
    disc(32, 32, 5, grad('bolt'), 1.5),
    flat('M32 6L53 18V30C46 20 40 14 32 12Z', '#fff', 0.3),
    spark(52, 10, 5), spark(12, 52, 4),
  ].join('')),
};
