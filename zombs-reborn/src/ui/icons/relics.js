import { art, shape, flat, line, disc, glow, spark, grad } from './base.js';

const relic = (halo, body) => art('relic', glow(halo) + body);

// Un'icona per artefatto (stesso id di data/relics.js)
export const RELIC_SVGS = {
  // Calice colmo di sangue
  vampirism: relic('blood', [
    shape('M14 10H50C50 30 42 39 32 39S14 30 14 10Z', grad('gold'), 3),
    `<ellipse cx="32" cy="12" rx="17" ry="5" fill="url(#blood)" stroke="#07070b" stroke-width="2"/>`,
    shape('M28 38H36V49L46 54V58H18V54L28 49Z', grad('gold'), 2.5),
    flat('M18 15C19 26 23 33 29 36C24 30 22 23 22 15Z', '#fff', 0.55),
    disc(32, 27, 4, grad('blood'), 1.5),
  ].join('')),
  // Cuore di cristallo incrinato
  glass_heart: relic('ice', [
    shape('M32 57C12 44 5 34 5 23C5 14 12 8 20 8C25 8 30 11 32 16C34 11 39 8 44 8C52 8 59 14 59 23C59 34 52 44 32 57Z', grad('ice'), 3),
    flat('M11 22C11 16 15 12 21 12C16 16 14 21 15 28Z', '#fff', 0.8),
    line('M32 16L27 28L37 35L30 45L33 55M27 28L16 31M37 35L48 29', '#14435f', 2.5),
    spark(48, 16, 6),
  ].join('')),
  // Teschio gonfio di polvere pronta a scoppiare
  volatile_corpse: relic('leaf', [
    shape('M12 28C12 15 21 8 32 8S52 15 52 28C52 35 48 39 45 41V53H19V41C16 39 12 35 12 28Z', grad('bone'), 3),
    disc(23, 29, 6, '#07070b'), disc(41, 29, 6, '#07070b'),
    disc(23, 29, 2.5, grad('leaf')), disc(41, 29, 2.5, grad('leaf')),
    line('M27 53V46M32 53V46M37 53V46', '#07070b', 2),
    flat('M32 36L28 42H36Z', '#07070b'),
    spark(8, 12, 6, '#d9ffd2'), spark(57, 10, 5, '#d9ffd2'), spark(56, 52, 4, '#ffd27a'),
  ].join('')),
  // Bobina di rame che scarica
  tesla_coil: relic('bolt', [
    shape('M14 58L22 46H42L50 58Z', grad('iron'), 2.5),
    shape('M26 46V26H38V46Z', grad('shadow'), 2),
    line('M23 29L41 33M23 35L41 39M23 41L41 45', grad('bronze'), 4.5),
    disc(32, 18, 10, grad('bolt'), 2.5),
    line('M22 16L12 10L16 20L5 22M42 16L52 8L49 19L60 21', '#e8f0ff', 2.5),
    spark(32, 17, 8),
  ].join('')),
  // Lama ciclopica
  heavy_barrels: relic('fire', [
    shape('M40 3L61 24L32 53L11 32Z', grad('steel'), 3),
    flat('M40 7L48 15L22 41L15 33Z', '#fff', 0.55),
    line('M47 17L25 39', '#414b5e', 4),
    shape('M9 29L35 55L29 59L5 35Z', grad('bronze'), 2.5),
    shape('M14 45L19 50L9 61L3 55Z', grad('leather'), 2),
    disc(21, 43, 4, grad('fire'), 1.5),
  ].join('')),
  // Bottiglia di latte di piombo
  lead_milk: relic('arcane', [
    shape('M22 20L26 14V8H38V14L42 20V54C42 58 39 59 36 59H28C25 59 22 58 22 54Z', grad('steel'), 3),
    shape('M22 33C28 29 36 37 42 33V54C42 58 39 59 36 59H28C25 59 22 58 22 54Z', grad('iron'), 2),
    shape('M25 3H39V10H25Z', grad('leather'), 2),
    flat('M26 22H29V53H26Z', '#fff', 0.6),
    line('M5 28H15M3 38H15M7 48H15', '#d9c2ff', 3, 0.85),
    spark(52, 20, 6),
  ].join('')),
  // Mano che tocca e tramuta in oro
  midas: relic('holy', [
    disc(32, 34, 24, grad('gold'), 3),
    `<circle cx="32" cy="34" r="17" stroke="#7a4a0c" stroke-width="2"/>`,
    shape('M25 48V33L21 27C19 23 24 22 26 25L28 28V17C28 13 33 13 33 17V26V14C33 10 38 10 38 14V27V18C38 14 43 14 43 18V30V24C43 21 47 21 47 24V38C47 46 42 50 36 50Z', grad('holy'), 2),
    spark(50, 12, 8), spark(12, 50, 5),
  ].join('')),
  // Cuore di ferro rivettato
  iron_heart: relic('blood', [
    shape('M32 57C12 44 5 34 5 23C5 14 12 8 20 8C25 8 30 11 32 16C34 11 39 8 44 8C52 8 59 14 59 23C59 34 52 44 32 57Z', grad('iron'), 3),
    flat('M11 22C11 16 15 12 21 12C16 16 14 21 15 28Z', '#fff', 0.55),
    shape('M27 21H37V29H45V39H37V47H27V39H19V29H27Z', grad('blood'), 2.5),
    disc(13, 24, 2.5, grad('gold'), 1.2), disc(51, 24, 2.5, grad('gold'), 1.2),
    disc(32, 52, 2.5, grad('gold'), 1.2),
  ].join('')),
  // Dado d'osso
  d6_dice: relic('arcane', [
    shape('M32 5L56 18V46L32 59L8 46V18Z', grad('bone'), 3),
    flat('M32 5L56 18L32 31L8 18Z', '#fff', 0.45),
    flat('M32 31L56 18V46L32 59Z', '#3b1a5c', 0.3),
    line('M8 18L32 31L56 18M32 31V59', '#07070b', 2.5),
    disc(32, 18, 4, grad('arcane'), 1.2),
    ...[[15, 30], [21, 38], [26, 46]].map(([x, y]) => disc(x, y, 3, '#07070b')),
    disc(40, 45, 3, '#07070b'), disc(49, 31, 3, '#07070b'),
  ].join('')),
};
