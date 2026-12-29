// Arciere: uno spallaccio solo, mantelli sfrangiati, cappucci e maschere da caccia; poi i sette Set
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { armorOf, helmOf, BONE, LEATHER, DARK_LEATHER, PAPER, SKIN, CLASS_METAL, join } from './materials.js';
import { eyes, jewel, under, VOID } from './forms.js';
import { setHem } from './setGear.js';

const STEEL = CLASS_METAL.warrior[2];
const { gold: GOLD, fire: FIRE, leaf: LEAF } = MATERIALS;
const FUR = ['#cbb79a', '#86694a', '#3b2a1c'];

// Collo della mantella: l'altra spalla resta di stoffa
const cowl = (k, mat) => [k.solid('M22 25.5Q22.5 18.5 32 18.5Q39 18 41 21.5Q36 26.5 30 25.5Q25.5 28.5 22 25.5Z', mat), k.line('M25 22.5Q31 24.5 37.5 21.5', mat[2], 0.9, 0.7)];
const fur = (k) => k.solid('M19 28L20 24L18 22.5L21.5 20.5L22.5 17.5L26 18.5L29 17.5L32 20L31 24L28 25.5L27 29L24 26.5L22 29.5Z', FUR);

const PADS = [
  (k, f) => [cowl(k, f.cloth), k.solid('M37 20Q42 19 44.5 25L39 25.5Z', DARK_LEATHER, { w: 1 })],
  // Cappe di cuoio cucite
  (k, f) => [cowl(k, f.cloth), k.solid('M36 24.5L45.5 23.5L46 29L38 29.5Z', LEATHER, { w: 1 }), k.solid('M35.5 23Q36.5 17 42 17.5Q46.5 19.5 46.5 25Q40.5 27 35.5 23Z', LEATHER), k.line('M38 20L39 23.5M41 19.2L42 24M44 20.5L44.8 24.2', PAPER[1], 0.8)],
  // Lame che risalgono verso il collo
  (k, f) => [cowl(k, f.cloth), k.solid('M38 26.5L48 25.5L46.5 31.5L40 31Z', f.metal, { w: 1 }), k.solid('M36.5 23L48.5 21L48.5 26.5L38 27.5Z', f.metal, { w: 1 }), k.solid('M35 13.5L39.5 16.5Q46.5 15.5 48 22.5Q41 25.5 35.5 22.5Z', f.metal)],
  // Foglie runiche a ventaglio
  (k, f) => [cowl(k, f.cloth), k.solid('M37 22Q47 22 49.5 31.5Q39.5 31.5 37 22Z', f.metal, { w: 1 }), k.solid('M36.5 21Q46.5 14.5 52.5 21Q45.5 27.5 36.5 21Z', f.metal, { w: 1 }), k.solid('M35.5 21Q36.5 11.5 46 8.5Q47.5 18 35.5 21Z', f.metal), k.rune('M38 19L44 12M39 21.2H48', f.light)],
  // Pelliccia da un lato, artiglio di drago dall'altro
  (k, f) => [fur(k), k.solid('M36 22L48 22.5L46 30L43 27.5L41 31.5L38.5 27Z', f.metal, { w: 1 }), k.solid('M41 18Q41.5 9.5 48.5 5.5Q46.5 12 48 17.5Z', BONE), k.solid('M46 18.5Q48 13.5 53.5 12.5Q51 17 51.5 21.5Z', BONE, { w: 1 }), k.solid('M35 22Q36 15 43 15.5Q50 17 50 24.5Q42 26.5 35 22Z', f.metal), k.line('M38 19Q40.5 21.5 43 19Q45.5 21.5 48 20', f.metal[2], 1, 0.9)],
];
const RIMS = ['M39.5 24.6L44 24', 'M36.5 23.3Q41 25.8 46 24.2', 'M36 21.8Q41.5 24.2 47.4 21.8', 'M37.5 20.6Q45 24.5 51 21', 'M36 22Q42.5 25.2 49.4 23.7'];

const SET_PADS = {
  ratkin_king: (k, f) => [cowl(k, f.main), k.solid('M41 18L40.5 8L43 11.5L45 7L46.5 11.5L49.5 9L47 19Z', STEEL, { w: 0.9 }), k.ball(42, 21.5, 6, f.metal), k.ring(42, 21.5, 3.4, 3.4, STEEL, 0.9)],
  ashen: (k, f) => [cowl(k, f.main), k.solid('M35.5 24L37 14L41 18L43.5 9L46 17L51.5 14.5L48.5 24.5L45 31L41.5 26Z', f.metal), k.line('M39.5 19L43 23L42 28M46.5 19L45.5 23', '#ff8a1f', 1.2)],
  sage: (k, f) => [cowl(k, f.main), k.solid('M36 17Q42 12.5 49.5 16.5L49 24.5Q42.5 20.5 36.5 24.5Z', PAPER), k.line('M38.5 18.5Q42.5 16 47.5 18M38.7 21Q43 18.5 47.3 20.5', PAPER[2], 0.8), k.solid('M36.5 24.5Q42.5 20.5 49 24.5V27.5Q42.5 23.5 36.5 27.5Z', f.metal, { w: 0.9 })],
  seeker: (k, f) => [cowl(k, f.main), k.solid('M36.5 22Q46 21 49 30.5Q39 31 36.5 22Z', LEAF, { w: 1 }), k.solid('M35 20.5Q43.5 10.5 53 19Q45 28.5 35 20.5Z', f.metal), k.ball(44, 19.5, 2.9, BONE, 0.8), k.dot(44.4, 19.5, 1.3, '#0e4a3a')],
  conqueror: (k, f) => [cowl(k, f.main), k.solid('M36 15H39V17H42V15H45V17H48V15H51L50 22.5H47.5L46.5 29H39.5L38.5 22.5H36Z', f.metal), k.trim('M36.8 22H49.8', GOLD, 1.2)],
  eclipse: (k, f) => [cowl(k, f.main), k.glow(45, 17, 9, '#ffb36b', 0.4), k.solid('M36 22Q36.5 9.5 51.5 8Q43 13 45.5 18.5Q47.5 23 53 22.5Q45 30 36 22Z', f.metal), k.trim('M38.5 20Q39.5 13 46 10.5', GOLD, 0.9)],
  void: (k, f) => [k.glow(45, 18, 10, '#b553d6', 0.4), cowl(k, f.cloth), k.solid('M36 23L38 14.5L43 18L48 8L49 17.5L53 19L46 28.5L42.5 24.5Z', f.metal), k.line('M43 18L42.5 24.5M43 18L49 17.5', f.metal[2], 1), k.dot(46, 20.5, 1.3, f.metal[0])],
};

export function pads(k, o) {
  const f = armorOf(o, 'archer');
  if (f.set) return join([SET_PADS[f.set](k, f)]);
  const { b, r, trim } = f;
  return join([
    // Penne di trofeo dietro lo spallaccio, una in più a ogni grado
    r >= 2 && [['M41 20Q46.5 14.5 47 7.5Q40.5 11 39 19Z', r >= 4 ? trim : PAPER], r >= 3 && ['M42 21Q49.5 18 52 11.5Q44.5 12.5 40.5 20Z', r >= 4 ? trim : f.gem], r >= 4 && ['M42 22Q50 22.5 54.5 17.5Q47 15.5 41 20Z', trim]].filter(Boolean).map(([d, mat]) => k.solid(d, mat, { w: 0.9 })),
    PADS[b](k, f),
    r >= 1 && k.trim(RIMS[b], trim, 1),
    r >= 1 && k.ball(33.5, 23, r >= 3 ? 2.2 : 1.7, trim, 0.8),
    r >= 3 && k.gem(33.5, 23, 1.3, f.gem),
    b !== 3 && r >= 2 && jewel(k, f, 42.5, 20.8, 0.8),
  ]);
}

const CAPES = [
  ['M26 20.5Q20 23.5 18.5 34L22 32L24.5 36L28 33L36 23Z', null],
  // Di traverso, più lungo da un lato
  ['M26 20.5C18.5 23 13 34 10.5 47L15.5 44L18 46.5L21.5 41L25.5 42L28 37L37 23Z', 'M12.3 41.5L17 40L22 37.5L28 34'],
  ['M26 20C17 23 13 35 10 50L15.5 46.5L18 51L21.5 44L23 36L26 47L30 43.5L32 46L38 23Z', 'M11.8 45L16 42.5L20.5 40M25.8 42.5L30 39.5L32.5 41'],
  // Foglie lunghe
  ['M26 20Q15 22 7.5 39Q16 38 20 33Q12 43 11 55Q20 50 24 40Q23 49 26 55Q32 47 32 36L38 23Z', 'M9.5 37.5Q15.5 36 19 31.5M12.5 52.5Q19 47.5 22 40'],
  // Pelle lacera
  ['M26 19.5C15 21 10.5 32 7 45L12 41L11.5 51L16.5 44.5L18 55L22 46L25.5 53L28 43.5L32 48L39 23Z', 'M10 38.5L15.5 37.5L21 40.5L27 39.5'],
];
export function cape(k, o) {
  const f = armorOf(o, 'archer');
  const [shape, hem] = CAPES[f.b];
  const cloth = f.set ? f.main : f.b === 4 ? [FUR[1], '#4c3b25', '#1c150d'] : f.b === 3 ? f.main : f.cloth;
  return join([
    k.solid(shape, cloth), k.line('M24 25Q18.5 30 16 38M29 26Q26 31 25.5 37'.replace(/3[78]/g, (y) => (f.b === 0 ? '31' : y)), cloth[2], 1.1, 0.65),
    f.b === 3 && k.line('M22 25Q14 30 10.5 37M23 30Q15 41 13.5 51M29 30Q28 42 27 50', f.light, 0.8, 0.7),
    f.r >= 1 && hem && k.trim(hem, f.trim, f.r >= 3 ? 1.4 : 0.9),
    f.r >= 3 && !f.set && [[17, 32], [21, 28.5], [f.b ? 25 : 24, 32]].map(([x, y]) => k.solid(`M${x} ${y - 2.5}Q${x + 2.5} ${y} ${x} ${y + 3}Q${x - 2.5} ${y} ${x} ${y - 2.5}Z`, f.r === 4 ? f.trim : f.gem, { w: 0.7, core: 0 })),
    f.set && setHem(k, f),
  ]);
}

const HOOD = 'M41 9C41 2.5 36 0 31.5 1.5Q26 0.5 20 4.5Q24.5 6 25 12Q25.5 19 32 20.5C38.5 20.5 41 15 41 9Z';
const dark = (k) => k.flat('M30.5 9.5Q32.5 4.8 37.5 5.5Q40.5 7.5 40.3 12Q38.5 17 33.5 16.8Q30 14.5 30.5 9.5Z', VOID);
const look = (k, f, o) => [dark(k), !o.solo && k.flat('M32 11.5Q36 9 40 11Q39.5 15 36 16.2Q32.5 15.5 32 11.5Z', SKIN[1]), f.light ? eyes(k, f.light, 11) : !o.solo && [k.dot(35, 11.7, 0.8, '#1b1216'), k.dot(38.3, 11.7, 0.75, '#1b1216')]];
const mask = (k, mat) => k.solid('M31 12.6Q36 14.6 40.6 12L40 16.5L36 20L32 17.5Z', mat, { w: 0.9 });
const hood = (k, mat, d = HOOD) => [k.solid(d, mat), k.line('M29 4Q26.5 9 28.5 16', mat[2], 1, 0.6)];

const HELMS = [
  // Cappello da bracconiere, a punta davanti
  (k, f, o) => [under(k, o, 'archer', 4), k.solid('M27 6.5Q25 -1.5 32 -3.5Q39 -3 39.5 4.5Z', f.main), k.solid('M23.5 5Q24 9.5 30 7.8L47 6.5Q40 1.5 31 3.5Q26 4 23.5 1Z', f.main)],
  // Cappuccio e fazzoletto
  (k, f, o) => [hood(k, f.main), look(k, f, o), mask(k, LEATHER)],
  // Cappuccio con visiera a becco e guanciale
  (k, f, o) => [hood(k, f.main), look(k, f, o), mask(k, f.cloth), k.solid('M28.5 8.5Q31 0 38 1.5L46.5 8L39 8.5Q34 6.5 30.5 11Z', f.metal), k.solid('M27.5 10L31 9.5L32 16L28.5 18Z', f.metal, { w: 0.9 })],
  // Cappuccio alto a foglia, visiera a ramo
  (k, f, o) => [hood(k, f.main, 'M41 9Q40.5 1 33 -3Q24 -8.5 14.5 -7Q21.5 -2 23.5 5Q24 17 32 20.5C38.5 20.5 41 15 41 9Z'), look(k, f, o), mask(k, f.cloth), k.solid('M30 9.5Q31 3.5 36.5 5.5L42 2.5L40.5 8.5L36.5 9L35 11.5L33 8.8Z', f.metal, { w: 0.9 }), k.trim('M31 5Q28.5 -2 31 -8.5M29.7 -2L26 -6M36.5 4Q38 -2 43 -6.5M39.2 -2L44 -2', f.metal, 1.4)],
  // Teschio di belva calato sul cappuccio
  (k, f, o) => [k.solid('M28 4Q17.5 4.5 15 -7.5Q21 -4.5 31 -2Z', BONE), k.solid('M33 1Q29.5 -7.5 34 -13Q39.5 -6 38.5 1Z', BONE, { w: 1 }), hood(k, f.main), look(k, f, o), mask(k, f.metal), k.solid('M27 7Q28 -2 35.5 -1.5Q41 0 42.5 4.5L49 8L46 10.5L41.5 9.3L38.5 7.5L36 9L33.5 7L30.5 10.5Z', BONE), k.flat('M36 3.2L40 4L38.5 6.5L36.5 5.8Z', VOID), k.dot(38.2, 4.8, 0.8, f.light), k.solid('M44.5 9.5L44 14L42.3 9.5ZM40.5 9L39.8 12.5L38.5 8.5Z', BONE, { w: 0.6, rim: 0, core: 0 })],
];

const ears = (k, mat) => [k.solid('M29 3Q20.5 1.5 20.5 -7.5Q29 -8.5 32.5 0Z', mat), k.solid('M34 1.5Q33 -8 39.5 -10.5Q43.5 -4 39.5 3Z', mat, { w: 1 })];
const SET_HELMS = {
  // Cappuccio con le orecchie, maschera a muso di topo, forchette per piume
  ratkin_king: (k, f, o) => [k.solid('M25 6L15 0L18.5 0L14.5 -3.5L19 -3L17 -7L27.5 2Z', STEEL, { w: 0.9 }), ears(k, f.main), hood(k, f.main), look(k, f, o), k.solid('M31 12L39 11L48 14L44.5 17.5L36 19.5L32 17.5Z', f.metal, { w: 1 }), k.dot(47, 14, 1.3, VOID), k.line('M43 16.5L48.5 19M42 17.5L46 21', '#e9e2d2', 0.7), k.trim('M28.5 7Q34 1.5 40.6 5.8', f.metal, 1.6)],
  ashen: (k, f) => [k.solid('M28 4Q18 4 16.5 -4Q21 -2.5 22.5 -4.5Q22 -9 26 -11.5Q26.5 -6 30 -5Q32 -7 31.5 -10Q38.5 -5.5 37 2Z', FIRE), hood(k, f.main), dark(k), eyes(k, '#ffb14a', 10.5), k.solid('M31 12.5Q36 13.5 41 11.8L43 15L39 20L32.5 18Z', f.metal, { w: 1 }), k.line('M35 15V18.5M38 14.8V18.3', '#ff8a1f', 1.1)],
  // Cappello piumato da esploratore, monocolo e penne d'oca
  sage: (k, f, o) => [under(k, o, 'archer', 4), k.solid('M27 3Q14.5 3 11.5 -9Q23 -10 30 -1Z', PAPER), k.line('M15 -6Q22 -4 28 1.5', PAPER[2], 0.8), k.solid('M27 6.5Q26 -3.5 33 -4.5Q39.5 -4 40 4Z', f.main), k.solid('M20.5 6.5Q27 2.5 34 2.8Q42 2.5 48 7.5Q41 9.8 34 7.8Q27 9.5 20.5 6.5Z', f.main), k.trim('M27.3 3.6Q34 0.8 39.8 2.8', GOLD, 1.5), k.ring(38, 11.2, 2.6, 2.6, GOLD, 0.9), k.trim('M35.5 12.5Q33 16 34 19', GOLD, 0.6)],
  seeker: (k, f, o) => [k.solid('M29 3Q19 1 15.5 -10Q27 -8 32.5 0Z', LEAF), k.solid('M32 0.5Q26.5 -6.5 30 -13.5Q37 -7.5 36 0.5Z', LEAF, { w: 1 }), hood(k, f.main), look(k, { light: '' }, o), mask(k, LEAF), k.solid('M29.5 9.5Q36 1.5 44.5 8.5Q38 15 29.5 9.5Z', f.metal, { w: 1 }), k.ball(37, 8.6, 2.6, BONE, 0.8), k.dot(37.6, 8.6, 1.2, VOID)],
  // Mezza maschera d'oro e merli sulla fronte
  conqueror: (k, f, o) => [k.solid('M27 5Q15.5 7 12 -4.5Q23 -6.5 31 1Z', f.metal), hood(k, f.main), look(k, f, o), k.solid('M31 9.5L41 8.5L41.5 12L38.5 13L37.5 15.5L36 13L31.8 13.5Z', GOLD, { w: 0.9 }), k.flat('M33.5 10.8L36 10.5V12L33.8 12.2ZM38 10.4L40.2 10.2V11.7L38 11.9Z', VOID), k.solid('M28.5 7.5L27.5 0.5H30V2.5H32V0H34.5V2.3H36.8V0H39.3V2.5H41.5L41 6.5Q34.5 4 28.5 7.5Z', GOLD, { w: 0.9 })],
  // Falce coricata sulla fronte, velo sul viso
  eclipse: (k, f) => [k.glow(34, -2, 12, '#ffb36b', 0.45), hood(k, f.main), dark(k), eyes(k, '#ffb36b', 11), mask(k, f.cloth), k.solid('M27.5 6.5Q22 -4 28.5 -13Q28.5 -3.5 35 -2Q42.5 -2.5 45 -11.5Q48 0 41 6Q34 2.5 27.5 6.5Z', GOLD), k.ball(35, 1.5, 2.3, FIRE, 0.8)],
  // Cappuccio da assassino, più affilato: solo due occhi
  void: (k, f) => [k.glow(37, 10, 8, '#b553d6', 0.45), hood(k, f.cloth, 'M43.5 8Q39 -1 31 -3Q22 -4 16 1.5Q22.5 3.5 23 11Q22.5 20 27.5 25L33 20.5C39 20 41.5 14 43.5 8Z'), dark(k), eyes(k, '#f0a8ff', 10.8), k.solid('M31 13L36 14.5L41 12.4L38.5 17L34.5 24L32.5 18Z', f.main, { w: 0.9 }), k.trim('M29.5 11Q32 4 43 7.6', f.metal, 1), k.solid('M24 -3L21.5 -12L29 -4Z', f.metal, { w: 0.9 })],
};

export function helm(k, o) {
  const f = helmOf(o, 'archer');
  const { b, r, trim } = f;
  if (f.set) return SET_HELMS[f.set](k, f, o);
  const feathers = ['M28 5Q19 5 15.5 -3Q24.5 -4.5 30.5 2.5Z', 'M28 4Q17 1.5 16 -9Q26 -7 31 1.5Z', 'M29 3Q22.5 -5 25 -13Q32.5 -8 32.5 1Z'];
  return [
    feathers.slice(0, Math.min(r, 3)).map((d, i) => k.solid(d, r === 4 ? trim : i === 1 ? f.gem : PAPER, { w: 0.9 })),
    HELMS[b](k, f, o),
    r >= 1 && k.trim(b === 0 ? 'M26.8 4.3Q33 2.4 39.4 2.6' : 'M28.6 8.5Q34 3.2 40.6 6.6', trim, r >= 3 ? 1.5 : 1),
    // Cerchietto a rametti, solo Leggendario
    r === 4 && k.trim('M31.5 4Q30 0 32.5 -4M31.2 0.5L28.5 -2M37 3Q38.5 -0.5 42 -2.5M38.5 0L38 -3', trim, 1.1),
    r >= 2 && jewel(k, f, 35.5, b === 0 ? 2.5 : 5, 0.95),
  ];
}
