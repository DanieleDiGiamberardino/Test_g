import { art, shape, flat, line, disc, glow, spark, grad } from './base.js';

// Una icona per Stella Paragon (stesso id di data/paragon.js)
export const STAR_SVGS = {
  star_attack: art('warrior', [
    glow('blood'),
    shape('M44 8L56 8L56 20L30 46L18 34Z', grad('steel')),
    shape('M12 34L30 52L24 56L20 50L12 56L8 52L14 44L8 40Z', grad('gold')),
    spark(48, 16, 6),
  ].join('')),
  star_hp: art('relic', [
    glow('leaf'),
    shape('M32 54C14 42 8 30 12 20C16 10 28 10 32 20C36 10 48 10 52 20C56 30 50 42 32 54Z', grad('blood')),
    flat('M17 20C20 15 25 15 28 19C24 19 20 21 18 26Z', '#fff', 0.55),
  ].join('')),
  star_dungeon: art('arcane', [
    glow('arcane'),
    shape('M32 6L40 24L58 26L44 39L49 56L32 47L15 56L20 39L6 26L24 24Z', grad('arcane')),
    disc(32, 34, 6, grad('gold'), 1.5),
  ].join('')),
  star_drop: art('archer', [
    glow('leaf'),
    shape('M32 30C20 8 6 20 18 30C6 40 20 52 32 32C44 52 58 40 46 30C58 20 44 8 32 30Z', grad('leaf')),
    line('M32 32Q34 46 42 56', '#d9ffd2', 3),
    spark(50, 14, 6),
  ].join('')),
  star_gold: art('holy', [
    glow('holy'),
    disc(32, 32, 20, grad('gold'), 2.5),
    disc(32, 32, 13, grad('bronze'), 1.5),
    shape('M32 23L35 29L41 32L35 35L32 41L29 35L23 32L29 29Z', grad('holy'), 1),
  ].join('')),
  star_speed: art('storm', [
    glow('bolt'),
    shape('M38 6L16 34H29L24 58L48 27H35Z', grad('bolt')),
    line('M6 22H18M4 32H14M42 46H56M46 38H60', '#dbe6ff', 3, 0.8),
  ].join('')),
};
