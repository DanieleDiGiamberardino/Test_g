// Chierico: spallacci a scudo e alati, piviale, mitre e nimbi; poi i sette Set
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { armorOf, helmOf, BONE, PAPER, CLASS_METAL, join } from './materials.js';
import { cross, eyes, jewel, pair, pairLine, pairRune, pairTrim, under, VOID } from './forms.js';
import { setHem } from './setGear.js';

const STEEL = CLASS_METAL.warrior[2];
const { gold: GOLD, fire: FIRE, leaf: LEAF, blood: BLOOD } = MATERIALS;
const WOOL = ['#e0cfae', '#ab936c', '#5f4d33'];

const both = (draw) => [draw(23), draw(41.2)];
const wing = (k, mat) => [pair(k, 'M26 27Q17 28 13.5 20Q20 21.5 27 22Z', mat, { w: 1 }), pair(k, 'M26.5 24Q15 23 11.5 13Q20 15.5 28 19Z', mat, { w: 1 })];
const PADS = [
  // Mozzetta di lana
  (k) => [k.solid('M22 27Q22 19.5 32.5 19Q43 19.5 43 27Q38 25 32.5 28.5Q27 25 22 27Z', WOOL), k.line('M27 21Q32.5 25 38.5 21', WOOL[2], 0.9, 0.7)],
  // Rotelle con la croce
  (k, f) => both((x) => [k.ball(x, 22, 5.4, f.metal), k.ring(x, 22, 3.9, 3.9, f.metal, 0.6), k.flat(cross(x, 21.7, 2.4), f.cloth[1])]),
  // Scudetti a goccia
  (k, f) => [pair(k, 'M17 17Q23 13.5 29.5 17.5Q30.5 25 23.8 31Q16.5 26 17 17Z', f.metal), pair(k, 'M19.3 18.7Q23.3 16.4 27.4 19Q27.8 24 23.7 28Q19 24.5 19.3 18.7Z', f.main, { w: 0.8 }), both((x) => k.flat(cross(x + (x < 30 ? 0.6 : -0.2), 21.8, 2.7), f.cloth[1]))],
  // Alucce di perla
  (k, f) => [wing(k, f.main), pair(k, 'M18.5 23Q18 15.5 25 15.5Q30 17 29.5 23.5Q23.5 27 18.5 23Z', f.metal), pairRune(k, 'M24 18V23M22 20H26', f.light)],
  // Ali spiegate d'oro antico
  (k, f) => [pair(k, 'M27 19Q19.5 14.5 18.5 5Q25.5 9 29 17Z', f.metal, { w: 1 }), pair(k, 'M27.5 21.5Q14.5 19 10.5 8Q20.5 9.5 28 17.5Z', f.metal), pair(k, 'M27.5 25Q14 26 9.5 16.5Q19 17 28 20.5Z', f.metal, { w: 1 }), pair(k, 'M20.5 25Q20.5 18.5 26 18.5Q30.5 20 29.5 26Q25 29 20.5 25Z', PAPER, { w: 1 }), both((x) => k.flat(cross(x + (x < 30 ? 2 : -2), 22.8, 2.2), f.cloth[1]))],
];
const RIMS = [null, 'M18.5 24.5Q23 28.8 27.6 24.5', 'M17.8 24Q19.5 28 23.8 30Q28 27 29.2 23', 'M19 22.8Q24 26 29 23.2', 'M20.8 25Q25 28 29.3 25.6'];

const SET_PADS = {
  ratkin_king: (k, f) => [k.trim('M18.5 15V6M16.5 6V10Q18.5 12 20.5 10V6M45.7 15V6M43.7 6V10Q45.7 12 47.7 10V6', STEEL, 1), pair(k, 'M16.5 17Q23 13 29.5 17.5Q30 25 23.6 30.5Q16.5 25.5 16.5 17Z', f.metal), both((x) => k.solid(`M${x - 3} 24.5L${x - 3.4} 19.5L${x - 1.4} 21.5L${x} 18L${x + 1.4} 21.5L${x + 3.4} 19.5L${x + 3} 24.5Z`, BLOOD, { w: 0.8 }))],
  ashen: (k, f) => [pair(k, 'M17 27Q17 18 25 17.5Q30 18.5 29.5 27L26 25L23 30L20.5 25.5Z', f.main), [19.5, 44.7].map((x) => [k.glow(x, 10, 6, '#ff8a1f', 0.6), k.solid(`M${x - 1.8} 18V12.5H${x + 1.8}V18Z`, PAPER, { w: 0.8 }), k.solid(`M${x} 6Q${x + 2.4} 10 ${x} 12.5Q${x - 2.4} 10 ${x} 6Z`, FIRE, { w: 0.7 })])],
  sage: (k, f) => [k.solid('M19.5 28.5Q19.5 19 32.5 18.5Q45 19 45.5 28.5Q38.5 25 32.5 29.5Q26 25 19.5 28.5Z', f.main), k.trim('M20 27.3Q26.5 24.2 32.5 28.4Q38.5 24.2 45 27.3', GOLD, 1.2), pair(k, 'M20 22.5L26.5 20.5V26L20.5 27.5Z', PAPER, { w: 0.8 })],
  seeker: (k, f) => [pair(k, 'M27 26Q16.5 29 12.5 21Q20 19.5 27.5 22Z', LEAF, { w: 1 }), pair(k, 'M28 22.5Q15 22.5 13.5 11.5Q23 12 28.5 18Z', LEAF), pair(k, 'M18.5 21.5Q24 15.5 29.8 21.5Q24 28 18.5 21.5Z', f.metal, { w: 1 }), k.dot(24.2, 21.6, 1.9, BONE[0]), k.dot(40, 21.6, 1.9, BONE[0]), k.dot(24.4, 21.6, 0.9, VOID), k.dot(39.8, 21.6, 0.9, VOID)],
  conqueror: (k, f) => [pair(k, 'M16 14.5H19V16.5H21.8V14.5H25V16.5H27.6V14.5H30.2V22Q29 28 23 31.5Q17 28 16 22Z', f.metal), pairTrim(k, 'M17.5 21.5Q18.8 26.5 23 29.3Q27.5 26.5 28.7 21.5', GOLD, 1.1), both((x) => k.flat(cross(x + (x < 30 ? 0.1 : -0.1), 20.8, 2.6), GOLD[0]))],
  eclipse: (k, f) => [k.glow(21, 18, 9, '#ffb36b', 0.35), k.glow(43.2, 18, 9, '#ffb36b', 0.35), pairTrim(k, 'M23 11V8M16.5 14L14.5 12M14 20.5H11M29 13L30 11', GOLD, 1.2), k.ball(23, 20.5, 7, FIRE), k.ball(41.2, 20.5, 7, FIRE), k.dot(24.5, 19.6, 5.7, '#1d1145'), k.dot(39.7, 19.6, 5.7, '#1d1145')],
  void: (k, f) => [k.glow(18, 18, 9, '#b553d6', 0.4), k.glow(46.2, 18, 9, '#b553d6', 0.4), pair(k, 'M28 21L15 9L18.5 18Z', f.metal, { w: 1 }), pair(k, 'M27.5 24.5L11 18L19 24.5Z', f.metal, { w: 1 }), pair(k, 'M20 27L21.5 20L29 19.5L29 27L25 30Z', f.main), pairLine(k, 'M23.5 22.5L26.5 25.5', '#e3a6f0', 1.1)],
};

export function pads(k, o) {
  const f = armorOf(o, 'cleric');
  if (f.set) return join([SET_PADS[f.set](k, f)]);
  const { b, r, trim } = f;
  return join([
    PADS[b](k, f),
    r >= 1 && (RIMS[b] ? pairTrim(k, RIMS[b], trim, 1.1) : k.trim('M22.6 25.5Q27.3 23.6 32.5 26.8Q38 23.6 42.6 25.5', trim, 1.1)),
    // Spilla del piviale, poi catena e medaglia grande
    r >= 2 && [r >= 3 && k.trim('M24.5 22Q33 30 41 22', trim, 0.9), r === 4 ? k.solid('M33.2 20L35 23L38.2 23.6L35.6 26L36 29.4L33.2 27.6L30.4 29.4L30.8 26L28.2 23.6L31.4 23Z', trim, { w: 0.8 }) : k.ball(33.2, r >= 3 ? 25.5 : 23, 2.5, trim, 0.8), k.gem(33.2, r >= 3 ? 25.3 : 23, 1.4, f.gem)],
  ]);
}

const CAPES = [
  ['M26 21Q19.5 24 18.5 40Q24.5 42.5 31 40.5L37 23Z', null],
  ['M26 20.5Q18 24 16.5 46.5Q24 49 32 47L37 23Z', 'M17 43.5Q24 46 32 44'],
  ['M26 20Q15.5 24 13.5 50.5Q22.5 54 33 51L38 23Z', 'M13.9 47Q22.5 50.5 33 47.5'],
  ['M26 20Q15 23 11.5 45Q12.5 52 11 54.5Q17 52 19 54.5Q23.5 52 27 54.5Q30 52 34 53.5L38 23Z', 'M12.5 48.5Q22 51.5 33.5 48.5'],
  // Piviale a penne
  ['M26 19.5Q12 22 8 45Q11.5 45 12.5 43.5Q11 50 9.5 55Q15.5 53 17.5 49.5Q18.5 54 18 57Q23.5 54 25 50Q27.5 54 28.5 56Q32 51 34 46L39 23Z', 'M10.5 40Q20.5 46.5 34 42'],
];
export function cape(k, o) {
  const f = armorOf(o, 'cleric');
  const { b, r } = f;
  const [shape, hem] = CAPES[b];
  const cloth = f.set ? f.main : b === 0 ? WOOL : b === 3 ? f.main : f.cloth;
  return join([
    k.solid(shape, cloth), k.line('M24 25Q19.5 32 18.5 39M29 26Q26.5 32 26.5 39', cloth[2], 1, 0.6),
    r >= 1 && hem && k.trim(hem, f.trim, r >= 3 ? 2 : 1.1),
    b === 4 && !f.set && k.line('M15 37Q17 40 19.5 38Q22 41 25 38.5Q28 41 31 38.5', cloth[2], 1.1),
    r >= 2 && !f.set && [r < 4 && k.flat(cross(22, 33, 3.6), f.trim[2]), k.flat(cross(22, 32.8, 3), f.trim[1])],
    r === 4 && !f.set && k.ring(22, 33.2, 5.4, 5.4, f.trim, 0.8),
    f.set && setHem(k, f),
  ]);
}

const veil = (k, mat) => [k.solid('M27.5 21Q22 4 31 1Q39.5 -0.5 40.5 7.5Q35 5 31.5 8Q30.5 14 32 21.5Z', mat), k.line('M28 6Q25.8 12 28.5 19.5', mat[2], 0.9, 0.6)];
// Mitra bipartita: `top` punta, larghezza alla sommità
const mitre = (k, mat, band, top, wide = 0) => [k.solid(`M27.5 7Q${25.5 - wide} -1 34 ${top}Q${43 + wide} -1 40.6 6.5Q34 3.6 27.5 7Z`, mat), k.trim(`M34.2 ${top + 2}V3.5`, band, 1.6)];
const halo = (k, f, r, mat = f.trim) => k.ring(33.5, 5, r, r, mat, 1.2);

const HELMS = [
  // Cappuccio da monaco
  (k, f, o) => [under(k, o, 'cleric', 3), k.solid('M41 8Q40 0 33 -0.5Q24.5 0 23 9Q22 17 26 22.5L32.5 20.5Q29 14.5 31.5 8.5Q35.5 4 41 8Z', WOOL), k.line('M27 7Q26 13 28.5 18', WOOL[2], 0.9, 0.7)],
  // Cuffia bianca con cervelliera
  (k, f, o) => [under(k, o, 'cleric', 3), veil(k, f.main), k.solid('M26.8 9Q26.5 0 34 -0.5Q41 0.5 41 7.6Q34 4.4 26.8 9Z', f.metal), k.solid('M26 9.2Q34 3.6 42.5 7.4L42 9.6Q34 6 26.4 11.6Z', f.metal, { w: 0.9 })],
  // Mitra bassa
  (k, f, o) => [under(k, o, 'cleric', 3), k.solid('M28 7L22 13L20.5 24L25.5 22L29.5 12Z', f.cloth, { w: 1 }), veil(k, f.main), mitre(k, f.main, f.cloth, -8), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', f.metal, 2)],
  // Elmo aperto di perla con cresta e alette
  (k, f, o) => [under(k, o, 'cleric', 3), k.solid('M30 0Q31 -10 21 -9.5Q17.5 -3 21 6L25.5 1Z', f.cloth), k.solid('M27.5 18.5Q24 2 34 -2.5Q42 0.5 41.4 8.4L37.5 7L36 9.5L32 8.6L32.5 17L30.5 20Z', f.metal), k.solid('M29 9Q20.5 7.5 17.5 -2Q26 -1 32 5Z', f.main), k.line('M20.5 1Q25.5 2.5 29.5 7', f.main[2], 0.8), k.rune('M34.5 0V4.5M32.8 2.2H36.2', f.light)],
  // Triregno d'oro con ali
  (k, f, o) => [under(k, o, 'cleric', 3), k.solid('M28.5 5Q17 4 13 -8Q24 -7.5 31 -1Z', PAPER), k.solid('M39.5 4Q49 2.5 51 -8Q42.5 -7 37 -1Z', PAPER, { w: 1 }), k.line('M16.5 -5.5Q24 -3.5 29 2M48 -5.5Q43 -3.5 39.5 1', PAPER[2], 0.8), veil(k, f.main), mitre(k, f.metal, f.cloth, -13, 1.5), k.trim('M27.4 1.5Q34 -1.5 41 1M28.5 -4Q34 -6.5 39.5 -4', f.cloth, 1), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', f.metal, 2)],
];

const SET_HELMS = {
  // Mitra d'oro davanti a un nimbo di forchette e cucchiai
  ratkin_king: (k, f, o) => [k.trim('M33.5 -3L22 -10M20.5 -10.5L24.5 -9.5M21 -7.5L23.5 -6.5M33.5 0L46 -9.5M33.5 4H17M33.5 4H50M17 2V6M15 2.2H18M15 5.8H18', STEEL, 1.4), k.ball(46.3, -9.8, 2, STEEL, 0.8), k.ball(50, 4, 2, STEEL, 0.8), under(k, o, 'cleric', 3), veil(k, f.main), mitre(k, f.metal, BLOOD, -9), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', BLOOD, 1.8), k.gem(35, 5.6, 1.8, STEEL)],
  // Velo bruciato e corona di candele
  ashen: (k, f, o) => [k.glow(33.5, -5, 15, '#ff8a1f', 0.45), under(k, o, 'cleric', 3), k.solid('M27.5 25L25 20L22.5 23.5Q21 4 31 1Q39.5 -0.5 40.5 7.5Q35 5 31.5 8Q30.5 14 32.5 23L30 20.5Z', f.main), [[28, 1], [34.3, -1.5], [40, 0.5]].map(([x, y]) => [k.solid(`M${x - 1.5} ${y + 4}V${y - 2}H${x + 1.5}V${y + 4}Z`, PAPER, { w: 0.8 }), k.solid(`M${x} ${y - 9}Q${x + 2.6} ${y - 4.5} ${x} ${y - 2}Q${x - 2.6} ${y - 4.5} ${x} ${y - 9}Z`, FIRE, { w: 0.7 })]), k.trim('M26.8 7.2Q34 3 41 6.4', f.metal, 2.2)],
  // Il libro aperto come mitra
  sage: (k, f, o) => [halo(k, f, 12.5, GOLD), under(k, o, 'cleric', 3), veil(k, f.main), k.solid('M34 4Q29 -0.5 22.5 1L24 -10Q30.5 -11.5 34 -6.5Q38 -11.5 44.5 -10L45.5 1Q39 -0.5 34 4Z', PAPER), k.line('M34 -6V3.5M26 -7Q30 -7.5 32.5 -4M25.7 -3.5Q29.5 -4.2 32.3 -1M42.5 -7Q38.5 -7.5 35.8 -4M42.8 -3.5Q39 -4.2 36 -1', PAPER[2], 0.9), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', GOLD, 2)],
  // Nimbo d'alloro, occhio sulla mitra
  seeker: (k, f, o) => [halo(k, f, 11.5, f.metal), [[22, 2], [23.5, -4], [28, -8], [45, 2], [43.5, -4], [39, -8]].map(([x, y], i) => k.solid(`M${x} ${y + 3}Q${x + (i < 3 ? -4 : 4)} ${y - 1} ${x + (i < 3 ? -2 : 2)} ${y - 5}Q${x + (i < 3 ? 2 : -2)} ${y - 1} ${x} ${y + 3}Z`, LEAF, { w: 0.8 })), under(k, o, 'cleric', 3), veil(k, f.main), mitre(k, f.main, GOLD, -7), k.solid('M28.5 0.5Q34.5 -5 40.5 0.5Q34.5 5 28.5 0.5Z', BONE, { w: 0.9 }), k.ball(34.7, 0.4, 2, f.metal, 0.7), k.dot(34.7, 0.4, 0.8, VOID), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', GOLD, 1.5)],
  // Elmo aperto cremisi, cresta a spazzola e nimbo merlato
  conqueror: (k, f, o) => [halo(k, f, 12, GOLD), k.trim('M33.5 -8.5V-12M25 -5.5L22.5 -8M42 -5.5L44.5 -8M20.5 5H17M46.5 5H50', GOLD, 3), under(k, o, 'cleric', 3), k.solid('M29 0Q26 -11.5 35 -12Q43 -11 41 -0.5L37.5 -1Q38 -5.5 34.5 -6Q31.5 -5.5 32 0Z', PAPER), k.solid('M27.5 18.5Q24 1.5 34 -1Q42 0.5 41.4 8.4L37.6 7L32 8.6L32.5 17L30.5 20Z', f.metal), k.trim('M27.3 6.5Q34 3 41.2 6.4', GOLD, 1.6), k.flat(cross(35, 3.6, 2.2), GOLD[0])],
  // Corona solare attorno al disco nero
  eclipse: (k, f, o) => [k.glow(33.5, 4, 20, '#ffb36b', 0.45), k.trim('M33.5 -9V-13.5M23 -4.5L19 -8.5M44 -4.5L48 -8.5M19 5H13.5M48 5H52.5M23 14.5L20 17.5', GOLD, 1.7), k.ball(33.5, 5, 13, FIRE), k.dot(33.5, 5, 11, '#1d1145'), under(k, o, 'cleric', 3), veil(k, f.main), k.solid('M27.5 7.6Q34 3.4 40.8 6.6V9Q34 6 27.8 10.4Z', GOLD, { w: 0.9 }), k.gem(35.3, 6.4, 1.7, FIRE)],
  // Nimbo spezzato
  void: (k, f, o) => [k.glow(33.5, 0, 16, '#b553d6', 0.45), k.trim('M21.5 9Q19.5 1 25 -4.5M29.5 -8Q36 -11 42 -6.5M46 -2Q48.5 4 45.5 10', f.metal, 1.9), k.solid('M26 -10L28.5 -7L26 -3.5L24 -6.5Z', f.metal, { w: 0.8 }), k.solid('M46.5 -9L48 -5.5L45.5 -3.5L43.5 -7Z', f.metal, { w: 0.8 }), under(k, o, 'cleric', 3), veil(k, f.main), k.trim('M34 1C36 -1 38.2 1.8 35.5 2.6C32 3.5 30.5 0 33.2 -2.4C36.5 -4.8 41 -2.2 40.3 1.5', f.metal, 1.2), k.trim('M27.5 7.8Q34 4.6 40.6 7.2', f.metal, 1.6), !o.solo && eyes(k, '#f0a8ff', 11.2)],
};

export function helm(k, o) {
  const f = helmOf(o, 'cleric');
  const { b, r, trim } = f;
  if (f.set) return SET_HELMS[f.set](k, f, o);
  return [
    // Nimbo: sottile dal Raro, doppio dall'Epico, raggiato sul Leggendario
    r >= 3 && k.glow(33.5, 5, 16, f.glow, 0.35),
    r >= 2 && halo(k, f, 11.5), r >= 3 && k.ring(33.5, 5, 14, 14, trim, 0.7),
    r === 4 && k.trim('M33.5 -10V-13.5M22.5 -5.5L18.5 -9.5M44.5 -5.5L48.5 -9.5M18.5 5H13.5M48.5 5H52.5', trim, 1.5),
    HELMS[b](k, f, o),
    r >= 1 && k.trim('M27.5 7.8Q34 4.6 40.6 7.2', trim, r >= 3 ? 1.7 : 1.1),
    jewel(k, f, 35, 5.4, 0.95),
  ];
}
