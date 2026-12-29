// Braccia e gambe a segmenti, verso il basso dal perno (8, 4) in un riquadro 16×20: le muove sprites/heroPose.js.
// Schinieri del Guerriero, babbucce del Mago, stivaloni fasciati dell'Arciere, gambali dorati del Chierico
import { LEATHER, DARK_LEATHER, SKIN, TROUSERS, PAPER, BONE, armorOf, join } from './materials.js';

const THIGH = 'M4.6 3.6Q8 1.4 11.4 3.6L10.7 13.4Q8 15 5.4 13.4Z';
const SHIN = 'M5.2 3Q8 1.8 10.8 3L10.2 11.4L10 12.6H5.3Q4.9 7.5 5.2 3Z';
const UPPER = 'M4.9 3.6Q8 1 11.1 3.6L10.5 11.8Q8 13.4 5.6 11.8Z';
const FORE = 'M5.4 3Q8 2 10.6 3L10 10.8Q8 11.9 6 10.8Z';
const BOOT = 'M5 8.5Q8 9.5 10.6 8.5L10.5 11.3Q14.3 12 14.6 14.9H5Q4.6 11.5 5 8.5Z';
// Punta squadrata, punta arricciata
const SABATON = 'M4.6 8.5Q8 9.7 11 8.5L11.2 10.5L15.6 12.3V15H4.6Q4.2 11.5 4.6 8.5Z';
const SLIPPER = 'M5 9Q8 10 10.5 9L10.5 11.8Q13 13 15.8 10.2Q16 14.5 13 15H5Z';

export const thigh = (id) => (k, o) => {
  const f = armorOf(o, id);
  return join([
    k.solid(THIGH, TROUSERS[id]),
    id === 'warrior' && f.b >= 2 && k.solid(f.b === 2 ? 'M4.4 4.5Q8 2.6 11.6 4.5L10.6 10.5L7.5 12.8L5 10.5Z' : 'M4 4L11.8 3.6L12.6 7.5L10.4 11.5L7.5 13L4.6 10Z', f.metal, { w: 0.9 }),
    id === 'archer' && f.b >= 1 && k.line('M5 9.5Q8 11 11 9.5', LEATHER[0], 1.4),
  ]);
};

const SHINS = {
  warrior: (k, f) => [
    f.b === 0 ? [k.solid(SHIN, TROUSERS.warrior), k.solid(BOOT, DARK_LEATHER), k.line('M5.3 5L10.5 7M10.5 5L5.3 7', LEATHER[0], 0.9)]
      : [k.solid(f.b >= 2 ? 'M4.4 2.8Q8 1.4 11.6 2.8L10.9 12.6H4.8Z' : SHIN, f.metal), k.solid(SABATON, f.b >= 2 ? f.metal : DARK_LEATHER), f.b >= 2 && k.line('M8 5V11M10.8 11.5L10.5 14.5M12.8 12L12.6 14.5', f.metal[2], 0.8, 0.9)],
    f.b >= 2 && k.solid(f.b === 3 ? 'M4 3L8 -0.6L12.4 3L8 7.6Z' : f.b === 4 ? 'M4.4 2L10 1L14.6 -0.4L12 4L8.5 7.5L4.6 5.5Z' : 'M4.6 2.2Q8 -0.4 11.6 2.2L10.8 6.2Q8 8 5.4 6.2Z', f.b === 4 ? BONE : f.metal, { w: 0.9 }),
  ],
  mage: (k, f) => [k.solid(SHIN, TROUSERS.mage), k.solid(SLIPPER, f.b >= 2 ? f.cloth : DARK_LEATHER), f.b >= 3 && k.line('M6 12.5H10.5', f.light, 0.9)],
  archer: (k, f) => [
    k.solid('M4.6 2.6Q8 1.2 11.4 2.6L10.4 11.4L10 12.6H5.1Z', f.b === 0 ? TROUSERS.archer : f.b === 4 ? f.metal : LEATHER), k.solid(BOOT, f.b >= 2 ? DARK_LEATHER : LEATHER),
    f.b === 0 ? k.line('M5.3 6.5L10.5 8M5.3 9L10.4 10.3', PAPER[1], 1) : k.solid('M4.2 2L11.8 2L11.4 5L8.5 4.2L7 6L4.6 4.6Z', f.b === 4 ? PAPER : DARK_LEATHER, { w: 0.8 }),
    (f.b === 2 || f.b === 3) && k.solid('M6.5 5.5L10.8 5L10.2 10.5L8.5 12Z', f.metal, { w: 0.8 }),
  ],
  cleric: (k, f) => [
    f.b < 2 ? [k.solid(SHIN, f.b ? TROUSERS.cleric : SKIN), k.solid(BOOT, LEATHER), k.line('M5.4 6L10.4 8M10.4 6L5.4 8', LEATHER[2], 1)] : [k.solid(SHIN, f.metal), k.solid(BOOT, f.metal), k.line('M8 4.5V9M6.5 6H9.5', f.b === 4 ? PAPER[0] : f.cloth[1], 1.2)],
    f.b >= 3 && k.solid('M4.6 3L1.5 -0.5L7 0.8L11.6 2.6L8 4.8Z', PAPER, { w: 0.8 }),
  ],
};
export const shin = (id) => (k, o) => {
  const f = armorOf(o, id);
  return join([
    SHINS[id](k, f),
    f.r >= 1 && k.trim('M5.2 9.3Q8 10.3 10.6 9.3', f.trim, f.r >= 3 ? 1.1 : 0.7),
    f.r >= 3 && id !== 'mage' && k.gem(8, 3.4, f.r === 4 ? 1.5 : 1.2, f.gem),
  ]);
};

// Maniche: maglia e piastra, stoffa larga, mantella, camice
export const upper = (id) => (k, o) => {
  const f = armorOf(o, id);
  const plated = (id === 'warrior' && f.b >= 1) || (id === 'cleric' && f.b >= 3);
  const cloth = { warrior: LEATHER, mage: f.b === 4 ? f.cloth : f.main, archer: f.b === 0 ? f.main : f.cloth, cleric: f.main }[id];
  return join([
    k.solid(UPPER, plated ? f.metal : cloth),
    id === 'warrior' && f.b === 1 && k.line('M5.7 6.5Q8 8 10.5 6.5M5.8 9Q8 10.5 10.3 9', f.metal[2], 0.7, 0.7),
    plated && f.b >= 2 && k.line('M5.3 9Q8 10.6 10.7 9', f.metal[2], 1, 0.9),
  ]);
};

// Avambraccio con la mano chiusa in (8, 12)
const SLEEVES = ['M5.4 2.8Q8 1.8 10.6 2.8L11 10Q8 11.6 5 10Z', 'M5.4 2.8Q8 1.8 10.6 2.8L12.4 10.6Q8 12.6 3.6 10.6Z', 'M5.4 2.8Q8 1.8 10.6 2.8L13 9.5L11.5 13Q8 11 3.4 13.5L3 9.5Z', 'M5.4 2.8Q8 1.8 10.6 2.8L13.6 11L9.5 10.6L6 14.5L2.4 10Z', 'M5.4 2.8Q8 1.8 10.6 2.8L14 9L12 14L9.5 10.5L7.5 15.5L5.5 11L2.5 14L2.8 8Z'];
const WRIST = ['M5.2 9.4Q8 10.8 10.8 9.4', 'M4 10Q8 11.8 12 10', 'M3.4 10.5Q8 9.5 12.4 10.6', 'M3.4 9.6L6.2 12.2L9.6 9.2', 'M3.6 9L7.6 11.4L12.6 9.6'];
export const fore = (id) => (k, o) => {
  const f = armorOf(o, id);
  const glove = (id === 'warrior' && f.b >= 2) || (id === 'cleric' && f.b >= 3);
  const hand = glove ? k.ball(8, 12, 2.8, f.metal) : k.ball(8, 12, 2.5, id === 'archer' ? LEATHER : SKIN);
  if (id === 'mage' || (id === 'cleric' && f.b < 2)) {
    // Manica larga che si apre al polso, sempre più ricca
    const cut = id === 'mage' ? f.b : f.b + 1;
    return join([hand, k.solid(SLEEVES[cut], id === 'mage' && f.b === 4 ? f.cloth : f.main), k.trim(WRIST[cut], f.trim, f.r >= 3 ? 1.4 : 1)]);
  }
  const shell = id === 'archer' ? (f.b >= 2 ? f.metal : LEATHER) : f.b >= 1 ? f.metal : LEATHER;
  return join([
    hand,
    k.solid(id === 'warrior' && f.b >= 3 ? 'M4.6 3L11 2.4L13.2 5.5L10.4 10.8Q8 11.9 5.6 10.8Z' : FORE, shell),
    id === 'archer' ? k.line('M5.6 4.5L10.2 6.5M5.7 7L10.1 9', f.b >= 2 ? f.metal[2] : PAPER[1], 0.8) : k.line('M5.7 5.5Q8 6.6 10.3 5.5M5.9 8.5Q8 9.6 10.1 8.5', shell[2], 0.7, 0.8),
    f.r >= 1 && k.dot(8, 7, f.r >= 3 ? 1.3 : 0.9, f.gem[0]),
  ]);
};
