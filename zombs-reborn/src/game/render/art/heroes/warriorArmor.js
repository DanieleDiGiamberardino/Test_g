// Guerriero: spallacci enormi, mantello corto e strappato, elmi che si chiudono con la fascia; poi i sette Set
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { armorOf, helmOf, BONE, LEATHER, DARK_LEATHER, PAPER, CLASS_METAL, join } from './materials.js';
import { eyes, jewel, pair, pairLine, pairRune, pairTrim, under, VOID } from './forms.js';
import { setHem } from './setGear.js';

const STEEL = CLASS_METAL.warrior[2];
const { gold: GOLD, fire: FIRE, leaf: LEAF, blood: BLOOD } = MATERIALS;

const PADS = [
  // Una sola spalla protetta, dall'altra pelliccia
  (k, f) => [k.solid('M29.5 19L25 17L20.5 18.5L18 22.5L20.5 23L20 25.5L23 24.5L24.5 27L27 24L29.5 24Z', DARK_LEATHER), k.solid('M36 18.5Q43 16.5 46.5 24Q41 27 36.5 24.5Z', LEATHER), k.dot(41.5, 21.5, 1, f.metal[0])],
  // Dischi di ferro su maglia
  (k, f) => [pair(k, 'M19.5 22L29 21L28 28.5L25 27L22.5 29L19 27.5Z', f.metal, { w: 1 }), k.ball(23.6, 20.5, 5, f.metal), k.ball(40.6, 20.5, 5, f.metal), k.ring(23.6, 20.5, 2.4, 2.4, f.metal, 0.7), k.ring(40.6, 20.5, 2.4, 2.4, f.metal, 0.7)],
  // Tre lame sovrapposte
  (k, f) => [pair(k, 'M17.5 24.5L28.5 25.5L27.5 30.5L19 29.5Z', f.metal, { w: 1 }), pair(k, 'M16 21L29 22L28.8 26.8L16.8 26Z', f.metal, { w: 1 }), pair(k, 'M16.5 22.5Q17 14.8 25 15Q30 16 29.5 23Q23 25 16.5 22.5Z', f.metal)],
  // Blocchi squadrati con la guardia del collo
  (k, f) => [pair(k, 'M24 17L25.5 10L29.5 12.5L29 19Z', f.metal, { w: 1 }), pair(k, 'M17.5 24L27.5 25L25.5 31L18.5 29Z', f.metal, { w: 1 }), pair(k, 'M14.5 16L25.5 14L30 18.5L29 25L20 26L14 23Z', f.metal), pairLine(k, 'M14.8 16.2L20.5 19.5L29.5 18.6M20.5 19.5L20 25.5', f.metal[2], 1, 0.8), pairRune(k, 'M22.5 22L25 20L27 22.5', f.light)],
  // Teschio di drago da un lato, scaglie irte dall'altro
  (k, f) => [
    k.solid('M17 19Q10.5 16 11 6.5Q15 12.5 21 14.5Z', BONE), k.solid('M22 15.5Q19.5 10.5 22.5 5.5Q24 10.5 27.5 14Z', BONE, { w: 1 }),
    k.solid('M13.5 21Q15 13.5 23 13.5Q30 14.5 29.5 22L25.5 23.5L24.5 28L21.5 25L18.5 29L17.5 24.5L13 25Z', BONE), k.solid('M17.5 19L21.5 17.8L21 21L18.5 21.8Z', ['#1b1016', '#1b1016', '#1b1016'], { w: 0.6 }), k.dot(19.6, 19.8, 0.9, f.light),
    k.solid('M36 23Q35 15 41 15L43 9.5L45 16L50 13.5L48.5 20L53 21.5L48 25.5L46.5 30L42.5 26.5Z', f.metal), k.line('M38.5 19Q41 21.5 43.5 19Q45.5 21.5 48 20M40 23.5Q42.5 25.5 45 23.5', f.metal[2], 1, 0.9),
  ],
];
const PAD_RIM = ['M20.5 24.5L27 24', 'M19.6 26.8L27.5 27.5', 'M17 22.8Q23 25 29.2 23', 'M14.6 22.8L20 25.4L28.8 24.4', 'M15 23.5L26.5 23'];

const SET_PADS = {
  ratkin_king: (k, f) => [k.solid('M18 18L14.5 8L18 12L20 7L22 18Z', STEEL, { w: 0.9 }), k.ball(22.5, 21, 6.5, f.metal), k.ball(41.7, 21, 6.5, f.metal), k.ring(22.5, 21, 3.6, 3.6, STEEL, 0.9), k.ring(41.7, 21, 3.6, 3.6, STEEL, 0.9)],
  ashen: (k, f) => [pair(k, 'M15 27L13 14L18.5 17.5L20.5 10L24.5 16.5L29 21L25 29Z', f.metal), k.line('M17.5 19L21.5 22L20 26M46.7 19L42.7 22L44.2 26', '#ff8a1f', 1.2)],
  sage: (k, f) => [pair(k, 'M15 16.5Q22 13.5 29.5 17.5V26.5Q22 22.5 15 26.5Z', f.metal), pair(k, 'M16.5 26Q22.5 23 28.5 26.5V29Q22.5 25.5 16.5 28.5Z', PAPER, { w: 0.9 }), pairTrim(k, 'M22 15.5V23.5', GOLD, 1.1)],
  seeker: (k, f) => [pair(k, 'M13 19.5Q21 10.5 29.5 21Q22 29.5 13 19.5Z', f.metal), k.ball(21.6, 20, 2.8, BONE, 0.8), k.ball(42.6, 20, 2.8, BONE, 0.8), k.dot(21.6, 20, 1.2, '#0e4a3a'), k.dot(42.6, 20, 1.2, '#0e4a3a'), pair(k, 'M16 25.5Q21 21.5 27.5 26Q22 31 16 25.5Z', f.metal, { w: 1 })],
  conqueror: (k, f) => [pair(k, 'M16.5 16L17.8 7.5L21.2 15.5Z', STEEL, { w: 0.9 }), pair(k, 'M13 15L16 15L16 17L19 17L19 15L23 15L23 17L26 17L26 15L29 15L28.5 22L26.5 22L26 28.5L16 28L15.5 22L13 22Z', f.metal), k.trim('M14 21.5H28M36.2 21.5H50.2', GOLD, 1.2)],
  eclipse: (k, f) => [pair(k, 'M29 18.5Q14 8 11.5 27.5Q18 19.5 29 26.5Z', f.metal), pairTrim(k, 'M27.5 20.5Q17 14.5 13.5 23', GOLD, 0.9)],
  void: (k, f) => [k.glow(18.5, 17, 9, '#b553d6', 0.4), k.glow(45.7, 17, 9, '#b553d6', 0.4), pair(k, 'M20 9L27.5 17L26 25L19 29L14.5 18.5Z', f.metal), pairLine(k, 'M20 9L20.5 18L19 29M20.5 18L26.8 20', f.metal[2], 1), k.dot(20.6, 18, 1.4, f.metal[0]), k.dot(43.6, 18, 1.4, f.metal[0])],
};

export function pads(k, o) {
  const f = armorOf(o, 'warrior');
  const { b, r, trim } = f;
  if (f.set) return join([SET_PADS[f.set](k, f)]);
  return join([
    // Ali d'oro dietro le spalle: solo sul Leggendario
    r === 4 && pair(k, 'M21 20L9.5 10.5L12 15.5L9 16L13 20L11 22L20 25Z', trim, { w: 0.9 }),
    r === 3 && pair(k, 'M18 18.5L15.5 9.5L22.5 15.5Z', trim, { w: 0.9 }),
    PADS[b](k, f),
    r >= 1 && (b === 0 ? k.trim('M37 24Q41.5 26.3 46 24', trim, 1) : pairTrim(k, PAD_RIM[b], trim, 1)),
    r >= 2 && b !== 4 && [jewel(k, f, b === 0 ? 41.5 : 40.6, 20.5, 0.9), b > 0 && jewel(k, f, 23.6, 20.5, 0.9)],
    r >= 2 && b === 4 && jewel(k, f, 43.5, 21.5, 0.9),
  ]);
}

const CAPES = [
  ['M25 21Q18.5 23.5 17.5 32L21 30L23.5 34L27 30.5L31 33L37 23Z', null, DARK_LEATHER],
  ['M26 20.5C19 23 16.5 32 15.5 42L18.5 39L21 43.5L24.5 39.5L27.5 43L31 40L37 23Z', 'M16.4 37.5L31.5 37.5'],
  ['M26 20C18.5 22 15 33 13.5 46.5L32 47.5L38 23Z', 'M14 44L32 45'],
  ['M26 20L16.5 23.5L11.5 47L17 43L19 51L24 40.5L28.5 50L31 43L38 23Z', 'M13 41.5L18 38L24 36.5L31.5 39.5'],
  ['M26 19.5C13.5 20 9.5 34 7.5 49L12 43.5L14 52L18.5 43L21 53L25 44.5L29.5 51L32 43L39 23Z', 'M9.5 41L18 38.5L32 39.5'],
];

export function cape(k, o) {
  const f = armorOf(o, 'warrior');
  const [shape, hem, fur] = CAPES[f.b];
  const cloth = f.set ? f.main : fur || (f.b === 4 ? [f.cloth[1], f.cloth[2], '#140609'] : f.cloth);
  return join([
    k.solid(shape, cloth),
    k.line('M24 25Q19.5 31 18.5 38M29 26Q26 32 25.5 38', cloth[2], 1.1, 0.6),
    f.r >= 1 && hem && k.trim(hem, f.trim, f.r >= 3 ? 1.6 : 1),
    f.r >= 3 && !f.set && k.solid('M18 27L23 25.5L22 34L19.5 36.5L17 34Z', f.trim, { w: 0.8 }),
    f.set && setHem(k, f),
  ]);
}

// Pennacchi: ciuffo, spazzola di traverso, coda lunga, doppia cresta
const PLUMES = [
  '', 'M31 3Q26 -1 22 3Q25 4 27 7.5Z', 'M27 5Q24 -6 34 -7Q43 -6 41 3.5L38.5 3Q38 -2 34 -2Q30 -1.5 30 4Z',
  'M36 1Q26 -8 17 0Q14.5 9 17.5 18L20 13.5L21 17Q20 9 27 6Z', 'M40 1.5Q36 -13 22 -8.5Q12 -3 14.5 9Q14.5 16 18.5 20L19.5 14L22.5 18Q20.5 9 27 6Z',
];
const SHELL = 'M27 15Q25.5 1.5 34 1.5Q41.5 2 41.3 9.5L42 14L37.5 19Q31 20.5 27.5 17Z';
const slit = (k, f, d = 'M31.5 9.5L40.5 9L40.3 12.2L32 12.8Z') => [k.flat(d, VOID), f.light ? eyes(k, f.light) : [k.dot(34.8, 11, 0.7, '#cfc6b8'), k.dot(38.2, 10.8, 0.7, '#cfc6b8')]];

const HELMS = [
  // Calotta di cuoio con paraorecchie
  (k, f, o) => [under(k, o, 'warrior', 3), k.solid('M27.2 10Q26 1.5 34 1.8Q40.8 2.3 40.8 8Q34 5.8 31.3 8.5L31 14.5L28.5 15.5Z', LEATHER), k.line('M34.5 2V6', LEATHER[2], 1.2)],
  // Elmo a nasale con camaglio
  (k, f, o) => [under(k, o, 'warrior', 3), k.solid('M27.5 8L31.5 9L31.5 16L34 19.5L30 22.5L25.5 20.5L26 13Z', f.metal, { w: 1 }), k.line('M26.5 13L31 14M26 16.5L31.5 17.5M27 19.8L32 20.5', f.metal[2], 0.8, 0.8), k.solid('M26.5 8.8Q27.5 0 34 -3Q40.5 1 41.2 8L38.2 7.5L38 14.5L36.6 15.5L36 7.6Q31 7 26.5 8.8Z', f.metal)],
  // Celata chiusa col becco
  (k, f) => [k.solid(SHELL, f.metal), slit(k, f), k.solid('M31.5 13L41.5 12L45 14.5L37 19Q33 19 31.5 13Z', f.metal, { w: 1 }), k.line('M35.5 15.5L36 17.5M38 15L38.7 16.8', f.metal[2], 1), k.line('M29.5 6Q31 3.2 34 2.9', f.metal[0], 1.1, 0.95)],
  // Grande elmo squadrato con pinne
  (k, f) => [k.solid('M28 8L18.5 -4L21.5 3.5L17.5 4.5L22 9L19.5 11.5L28 14Z', f.metal, { w: 1 }), k.solid('M27 4L30 0L39 0L42.5 4.5L42 17L38 20.5H30L26.5 17Z', f.metal), k.flat('M31 8.5H42V11.5H38.2V18H35.8V11.5H31Z', VOID), eyes(k, f.light, 10), k.line('M30.5 0.5V8M27.5 13H34', f.metal[2], 1.1, 0.8)],
  // Cranio di drago con corna e zanne
  (k, f) => [
    k.solid('M29 7Q18 7.5 14.5 -8Q21 0 31 1.5Z', BONE), k.solid('M38 5Q45 4 49.5 -8Q50.5 5 41 9Z', BONE, { w: 1 }),
    k.solid('M27 16Q25.5 2 33 0.5Q39 0 42 5L47 9.5L44.5 11.5L41.5 11L41 14L38.5 20.5Q31 21.5 27 16Z', f.metal), k.flat('M31.5 8.5L40 9.5L39 12.5L32.5 12.5Z', VOID), eyes(k, f.light, 10.7),
    k.solid('M42.5 11L42.2 15.5L40.2 11.5ZM36 13L36.3 17.5L34 13.2ZM39.5 12.5L39 17L37.3 13Z', BONE, { w: 0.6, rim: 0, core: 0 }), k.line('M29 5Q31 8 33.5 5Q36 8 38.5 5.5', f.metal[2], 1.1),
  ],
];

const SET_HELMS = {
  // Barbuta col muso di topo e corona di posate
  ratkin_king: (k, f) => [
    k.ball(26.8, 2, 4.2, f.main), k.solid('M28.5 0L27 -9L29 -5.5L30.5 -10L31.8 -5.5L33.5 -9L33 0Z', STEEL, { w: 0.9 }), k.solid('M35 -1Q32.5 -7 35.5 -11.5Q39 -7 37 -1Z', STEEL, { w: 0.9 }), k.solid('M38.5 0L40 -9L42.5 -7.5L41.8 1Z', BONE, { w: 0.9 }),
    k.solid(SHELL, STEEL), slit(k, f), k.solid('M33 13L46.5 13.5L44 17L36 19Z', STEEL, { w: 1 }), k.dot(46, 14.2, 1.3, VOID), k.line('M43.5 16L48 19M42 17L45 20.5', '#e9e2d2', 0.7), k.trim('M27.2 3.8Q34 -0.5 41.6 3.8', f.metal, 2.4), k.gem(35, 1.6, 1.8, BLOOD),
  ],
  ashen: (k, f) => [k.solid('M27.5 3L23 -8L29 -3L31 -12L34 -3L39.5 -7L38.5 3Z', f.metal, { w: 1 }), k.solid(SHELL, f.metal), k.flat('M31 9L41 8.5L40.5 12.2L32 12.8Z', VOID), eyes(k, '#ffb14a', 10.6), k.line('M31 2.5L33 6L31.5 8M36 14.5L35 18.5M29 12L30.5 15', '#ff8a1f', 1.1)],
  // Celata con le pagine di un libro come ali
  sage: (k, f) => [k.solid('M30 7Q22 6 16.5 -4Q24 -5.5 32 1Z', PAPER), k.line('M20 -2Q26 0 30 4.5M22 1.5Q26 2.5 29.5 6', PAPER[2], 0.8), k.solid(SHELL, f.metal), slit(k, f), k.trim('M34.5 -1.5V7.5', GOLD, 1.8), k.trim('M27.5 7.8Q34 5 41 7.4', GOLD, 1.4), k.line('M35 14.5V18M38 14V17', f.metal[2], 1)],
  seeker: (k, f) => [k.solid('M30 4Q19 3.5 16 -8Q27 -7 33 1Z', LEAF), k.solid('M33 2Q26 -5 30 -13Q38 -7 37 2Z', LEAF, { w: 1 }), k.solid(SHELL, f.metal), k.solid('M30.5 10Q37 3 44.5 9.5Q38 17 30.5 10Z', GOLD, { w: 1 }), k.ball(37.6, 9.9, 3.1, BONE), k.ball(38.2, 9.9, 1.6, f.metal, 0.6), k.line('M33 15.5L36.5 18', f.metal[2], 1)],
  conqueror: (k, f) => [k.solid('M27 17Q25.5 9 26 5V-5H29.8V-1H32.4V-5H36.2V-1H38.8V-5H42.4V6L42.5 14L37 20Q31 21.5 27 17Z', f.metal), k.flat('M31.5 9H42V12H31.5Z', VOID), k.flat('M36 12H38.5L38 18.5H36.5Z', VOID), k.line('M33.5 10.5H35.5M38.7 10.5H40.7', '#ffd9a0', 1.1), k.trim('M26.6 5.2Q34 3.4 42 5.2', GOLD, 1.6), k.trim('M37.2 0V8', GOLD, 1)],
  eclipse: (k, f) => [k.glow(33.5, 3, 15, '#ffb36b', 0.45), k.solid('M30 5Q17 3 19 -11Q24 -1.5 33.5 -1.5Q43 -1.5 48 -11Q50 3 38 5Z', GOLD), k.solid(SHELL, f.metal), slit(k, { light: '#ffb36b' }), k.ball(34.5, 3.2, 3.2, FIRE), k.dot(35.4, 2.5, 2.5, '#1d1145')],
  // Calotta spezzata: la metà alta galleggia
  void: (k, f) => [k.glow(33.5, 0, 14, '#b553d6', 0.45), k.solid('M26 1L29 -9L33 -4L38 -11L41.5 1.5L34 -0.5Z', f.metal, { w: 1 }), k.solid('M27 16L27.5 5.5L34 3.5L41.5 6L42 14L37.5 19.5L30.5 20Z', f.metal), k.flat('M31 8.5L41 7.8L38.5 13L33 13.5Z', VOID), eyes(k, '#f0a8ff', 10.3), k.line('M29 7L31 14L29.5 17M36 14L35 18.5', '#e3a6f0', 1)],
};

export function helm(k, o) {
  const f = helmOf(o, 'warrior');
  const { b, r } = f;
  if (f.set) return SET_HELMS[f.set](k, f, o);
  const brow = b === 3 ? 'M27.4 5.5H42.2' : 'M27.6 8Q34 4.8 40.8 7.2';
  return [
    r >= 1 && k.solid(PLUMES[r], f.cloth),
    HELMS[b](k, f, o),
    r >= 1 && k.trim(brow, f.trim, r >= 3 ? 1.6 : 1.1),
    r >= 3 && k.trim(b === 3 ? 'M36 0.5V5' : 'M34.5 0.5V6', f.trim, 1.4),
    r === 4 && k.solid('M27.3 7L25.5 0.5L29.5 3L31.5 -3.5L34.5 1.5L38 -3.5L39.5 2.5L43 0L41.3 6.4Q34 3.8 27.3 7Z', f.trim, { w: 0.9 }),
    r >= 2 && jewel(k, f, 35.5, b === 3 ? 4 : 6, 0.95),
  ];
}
