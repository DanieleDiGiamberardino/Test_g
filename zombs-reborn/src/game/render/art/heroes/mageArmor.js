// Mago: spalline di stoffa e cristalli sospesi, strascichi, cappelli, cappucci e diademi; poi i sette Set
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { armorOf, helmOf, BONE, LEATHER, PAPER, CLASS_METAL, join } from './materials.js';
import { BARE_HEADS } from './heads.js';
import { eyes, hollow, jewel, pair, pairLine, pairRune, pairTrim, VOID } from './forms.js';
import { setHem } from './setGear.js';

const STEEL = CLASS_METAL.warrior[2];
const { gold: GOLD, fire: FIRE, leaf: LEAF, blood: BLOOD } = MATERIALS;
const VIOLET = '#b553d6';

const PADS = [
  // Sciarpa drappeggiata su una spalla
  (k, f) => [k.solid('M22.5 23Q24 18 32 19Q40 18 42 22Q36 24.5 30 24.5L24 33L20.5 30Z', f.main), k.line('M25 21.5Q31 22 38 21M23.5 25L22.5 30', f.main[2], 0.9, 0.7)],
  // Mantellina corta a punte
  (k, f) => [k.solid('M20.5 27.5Q21.5 19.5 32 19Q43 19.5 44 27.5L39.5 26L36.5 30L32.5 26.5L28 30L25 26Z', f.cloth), k.line('M26 21L25 25.5M38.5 21L39.8 25.5', f.cloth[2], 0.9, 0.7)],
  // Cannoni di stoffa a balze con cristallo
  (k, f) => [pair(k, 'M19 28Q17 23 21 19.5Q26 17.5 29.5 21L28 28.5Q23.5 31 19 28Z', f.main), pair(k, 'M18.5 23.5Q20 18 26.5 18Q30 19.5 29.5 24Q23.5 26.5 18.5 23.5Z', f.cloth, { w: 1 }), pair(k, 'M23.5 19.5L21.5 14.5L24.2 11L26.8 14.5L25.5 19.5Z', f.metal, { w: 0.9 })],
  // Rombi runici sospesi sopra la spalla
  (k, f) => [k.glow(19.5, 14, 7, f.light, 0.4), k.glow(44.7, 14, 7, f.light, 0.4), pair(k, 'M19.5 26L22 20.5L29.5 20L28 27.5L23.5 30.5Z', f.main), pair(k, 'M19.5 7.5L23.5 14L19.5 20.5L15.5 14Z', f.metal), pair(k, 'M26 9.5L28 13L26 16.5L24 13Z', f.metal, { w: 0.9 }), pairRune(k, 'M19.5 11V17M18 14H21', f.light)],
  // Lune di fiamma che si levano
  (k, f) => [k.glow(18, 14, 8, f.light, 0.4), k.glow(46.2, 14, 8, f.light, 0.4), pair(k, 'M28.5 21Q26 28.5 19.5 27.5Q21 20 28.5 21Z', f.cloth), pair(k, 'M27 20.5Q15.5 23.5 14.5 13Q14.5 7.5 19.5 4.5Q17.5 9.5 20 12.5Q21 9 24.5 8Q22.5 14 27 20.5Z', f.metal), pairLine(k, 'M17 10Q17 17 23 19', f.light, 1, 0.9)],
];
const RIMS = ['M22.3 30L25.8 25L30.5 23.6', 'M21 26L25 24.6L28 28.4M43.3 26L39.5 24.6L36.5 28.4', 'M19 23Q23.5 25.6 29 23.2', 'M20 25.5L23.6 28.8L27.7 26.4', 'M20.5 26.3Q25 26.5 27.5 22'];

const SET_PADS = {
  // Sciarpa con cucchiai e monete appese
  ratkin_king: (k, f) => [k.solid('M20 26Q22 19 32.5 19.5Q42.5 19 44.5 26Q38 28 32.5 25Q27 28 20 26Z', f.main), k.trim('M21 25.5Q26.5 27 32.5 24.3Q38 27 43.6 25.5', f.metal, 1.2), [[23, 29.5], [28.5, 28.5], [36.5, 28.5], [42, 29.5]].map(([x, y], i) => [k.line(`M${x} ${y - 3}V${y}`, STEEL[2], 1), k.ball(x, y, 1.9, i % 2 ? STEEL : f.metal, 0.8)])],
  // Scialle consunto con braci in volo
  ashen: (k, f) => [k.solid('M18.5 29L20.5 21Q26 18 32.5 19.5Q40 18 44 21L46.5 29L42.5 27.5L40 31.5L36.5 26.5L32.5 29.5L28.5 26.5L25 31.5L22 27.5Z', f.main), k.line('M22 27L24.5 24.5M28.5 26L30.5 23.5M41 27.5L39.5 24.5', '#ff8a1f', 1.2), k.glow(18, 14, 5, '#ff8a1f', 0.6), k.glow(46, 12, 5, '#ff8a1f', 0.6), k.dot(18, 14, 1.1, '#ffd27a'), k.dot(46, 12, 1.1, '#ffd27a'), k.dot(21.5, 9.5, 0.8, '#ffb35c')],
  // Pagine aperte sulle spalle
  sage: (k, f) => [pair(k, 'M29 21.5Q23 14.5 14 17.5L16 24.5Q23.5 22.5 28.5 27Z', PAPER), pairLine(k, 'M17 19.5Q23 18.5 27.5 22.5M17.6 22Q23 21 27.5 25', PAPER[2], 0.8), k.solid('M23.5 27Q24.5 20 32.5 20Q40.5 20 41.5 27Q37 24.5 32.5 27.5Q28 24.5 23.5 27Z', f.main), k.trim('M24 26.2Q28 24 32.5 26.8Q37 24 41 26.2', GOLD, 0.9)],
  seeker: (k, f) => [pair(k, 'M29 20.5Q18 12 14.5 22Q21 27.5 29 20.5Z', LEAF), pair(k, 'M29 22.5Q21 20.5 17.5 29.5Q26 31.5 29 22.5Z', f.main), pairLine(k, 'M17 21.5L27 20.8M19.5 28.5L27.5 23.5', LEAF[2], 0.8), k.gem(32.8, 22, 2, f.gem)],
  // Drappo imperiale con frange d'oro
  conqueror: (k, f) => [k.solid('M17.5 25Q20 17.5 32.5 19Q45 17.5 47 25L45.5 30L41 26.5Q36.5 23.5 32.5 24Q28 23.5 23.5 26.5L19 30Z', f.main), k.trim('M18.8 28.5L23.5 25Q28 22.3 32.5 22.8Q36.5 22.3 41 25L45.7 28.5', GOLD, 1.4), pairLine(k, 'M19 29.5V32.5M21.5 28V31', GOLD[1], 1.2), k.ball(32.5, 23, 2.4, GOLD, 0.8)],
  // Lune sospese
  eclipse: (k, f) => [pair(k, 'M20 27L22 21L29.5 20.5L28.5 27.5Z', f.main), k.glow(19.5, 13, 8, '#ffb36b', 0.45), k.glow(44.7, 13, 8, '#ffb36b', 0.45), pair(k, 'M23.5 7Q13.5 7.5 14.5 15Q17 21.5 25 18.5Q18.5 17.5 18.5 13.5Q18.5 9.5 23.5 7Z', GOLD, { w: 1 })],
  // Schegge in orbita
  void: (k, f) => [k.glow(18, 16, 9, VIOLET, 0.45), k.glow(46.2, 16, 9, VIOLET, 0.45), pair(k, 'M21 27.5L23 21L29.5 20.5L28 28Z', f.main), pair(k, 'M18.5 6L21.5 13L18.5 19L15.5 12.5Z', f.metal, { w: 1 }), pair(k, 'M14 19L17 22.5L14.5 27L12.5 23Z', f.metal, { w: 0.9 }), pair(k, 'M25 10.5L27 13.5L25 17L23.5 13.5Z', f.metal, { w: 0.8 })],
};

export function pads(k, o) {
  const f = armorOf(o, 'mage');
  if (f.set) return join([SET_PADS[f.set](k, f)]);
  const { b, r, trim } = f;
  return join([
    // Piume e stelle, mai metallo che protegge
    r === 4 && pair(k, 'M24 20Q17 17 12.5 21.5Q15 22 15.5 24Q19 26 24 24Z', trim, { w: 0.9 }),
    PADS[b](k, f),
    r >= 1 && (b === 2 || b >= 3 ? pairTrim(k, RIMS[b], trim, 1) : k.trim(RIMS[b], trim, 1)),
    r >= 2 && [k.solid('M33 19.5L36.3 22.5L33 26L29.7 22.5Z', trim, { w: 0.8, core: 0 }), k.gem(33, 22.6, 1.4, f.gem)],
    r >= 3 && pairLine(k, 'M23 29.5L22.5 34M26 29L26 33', trim[1], 1.3),
  ]);
}

const CAPES = [
  ['M27 21Q22.5 24 21 31L24 30L26.5 33L30 31L36 23Z', null],
  ['M26 20.5C19.5 23 17 34 15.5 47Q22 50 30 48L37 23Z', 'M16 44Q22 46.8 30.5 45'],
  ['M26 20C17.5 23 13.5 38 9.5 54L18 52.5L22.5 41L24.5 55L33 53L38 23Z', 'M10.8 50.5L18.8 49.2M24 51.5L33.3 49.8'],
  ['M26 20Q15 24 14 40Q13 48 7.5 53.5Q17 56 22 47Q22 53 19.5 57Q29 56 32 46L38 23Z', 'M9.5 52.3Q17.5 53 20.8 44.5M21.5 55.5Q28.5 54 31 45'],
  ['M26 19.5Q12.5 24 13.5 36Q9 34.5 7 30Q6.5 42 13 45Q10 51 6.5 52.5Q14.5 56 19 50Q19.5 55 17 58Q28 56.5 31 47L38 23Z', 'M8 51.5Q14.5 53 18 47.5'],
];
export function cape(k, o) {
  const f = armorOf(o, 'mage');
  const [shape, hem] = CAPES[f.b];
  const cloth = f.set ? f.main : f.b === 0 ? f.main : f.b === 4 ? [f.main[1], f.main[2], '#0d0620'] : f.cloth;
  return join([
    k.solid(shape, cloth), k.line('M25 25Q20.5 32 19.5 40M29.5 26Q27 34 27 42'.replace(/4[02]/g, (y) => (f.b === 0 ? '30' : y)), cloth[2], 1.1, 0.6),
    f.b === 4 && [[17, 32], [22, 29], [19, 43], [25, 48], [26, 37]].map(([x, y], i) => k.dot(x, y, 0.6 + (i % 2) * 0.35, i % 2 ? f.light : '#fff')),
    f.r >= 1 && hem && k.trim(hem, f.trim, f.r >= 3 ? 1.5 : 0.9),
    f.r >= 3 && !f.set && [k.trim('M22 33L24 36L22 39L20 36Z', f.trim, 0.9), f.r === 4 && k.trim('M22 30V33M22 39V42M17.5 36H20M24 36H26.5', f.trim, 0.8)],
    f.set && setHem(k, f),
  ]);
}

const face = (k, o, n = 4) => !o.solo && BARE_HEADS.mage(k).slice(0, n);
const beard = (k, o) => !o.solo && BARE_HEADS.mage(k).slice(2, 4);
const HOOD = 'M41 8.5C41 1.5 36 -3 31 -1.5Q23 0.5 22.5 11Q22.5 19 24.5 24.5L31.5 20.5Q29.5 12 32 7.5Q36 4 41 8.5Z';
const shade = (k) => k.flat('M30.5 9.5Q32 4 37.5 4.6Q41 6 40.6 12Q39 17.5 34 17.5Q30.2 15 30.5 9.5Z', VOID);

const HELMS = [
  // Berretto floscio
  (k, f, o) => [face(k, o), k.solid('M27.5 7Q26 -1 34 -1.5Q40 -1 40.5 5.5Q34 3 27.5 7Z', f.cloth), k.solid('M30 -0.5Q22 -4.5 18.5 4.5Q17.5 9.5 21 11Q21.5 5.5 28 4.5Z', f.cloth, { w: 1 }), k.solid('M26.8 7.5Q33.5 2.5 41 6L40.8 8.6Q34 5.4 27.4 10Z', LEATHER, { w: 0.9 })],
  // Cappello a punta con falda larga
  (k, f, o) => [face(k, o), k.solid('M27.5 6.5Q28 -3 25 -7L20 -5.5Q22.5 -12 31 -9.5Q37 -5 40 6.5Z', f.cloth), k.line('M30 4Q31.5 -2 29 -7', f.cloth[0], 0.9, 0.6), k.solid('M20 9.5Q26 3.6 34 4.1Q43 3.8 47 8.8Q42 10.6 34 9Q26 9.6 20 9.5Z', f.cloth), k.trim('M27.4 5Q34 2.2 39.8 4.6', LEATHER, 2)],
  // Diadema alto a ventaglio di cristalli, capelli liberi
  (k, f, o) => [face(k, o, 5), k.solid('M29 4.5L25 -5L30.5 -1L31.5 -10L34.5 -2L39 -9L38.5 -0.5L43.5 -3.5L40.5 5Q34 1.5 29 4.5Z', f.metal), k.solid('M27 8Q34 2.6 41 6.6L40.8 9.2Q34 5.6 27.4 10.6Z', f.cloth, { w: 1 }), k.dot(34.4, 0.5, 1.2, f.trim[0])],
  // Cappuccio profondo sotto una corona di rune sospese
  (k, f, o) => [shade(k), beard(k, o), eyes(k, f.light, 10.8), k.solid('M31 -1.5Q26 -8 19.5 -7.5Q23 -2.5 22.5 8Z', f.main), k.solid(HOOD, f.main), k.trim('M31.6 20Q29.7 12 32.2 7.8Q36 4.4 40.8 8.6', f.metal, 1), k.glow(33.5, -7, 10, f.light, 0.4), [[25.5, -4.5], [31, -9], [37.5, -9.5], [43, -5.5]].map(([x, y]) => k.solid(`M${x} ${y - 3.4}L${x + 1.8} ${y}L${x} ${y + 3.4}L${x - 1.8} ${y}Z`, f.metal, { w: 0.8 }))],
  // Diadema cornuto con la fiamma arcana sopra la fronte
  (k, f, o) => [k.glow(34, -5, 11, f.light, 0.45), face(k, o, 5), k.solid('M29 6Q18 8 16 -4Q18 -10 23.5 -12.5Q20 -5 24 -1.5Q27 0.5 31 0Z', f.metal), k.solid('M38.5 5Q47.5 6 49 -4Q48 -9.5 44 -12Q45.5 -5 42.5 -2Q40.5 0 37 0Z', f.metal, { w: 1 }), k.solid('M34 1Q28.5 -3 32 -8Q33 -6 34 -7Q33 -11 36.5 -13.5Q36 -9 38.5 -6.5Q40.5 -1.5 34 1Z', [f.light, f.metal[0], f.metal[1]], { w: 0.9 }), k.solid('M27 8Q34 2.5 41 6.6L36.5 7.8L35.3 11.5L33 8.2L27.4 10.6Z', f.metal, { w: 1 })],
];

const SET_HELMS = {
  // Cappello storto con orecchie di topo e corona di posate attorno alla falda
  ratkin_king: (k, f, o) => [face(k, o), k.ball(25, -1.5, 4, f.main), k.ball(40.5, -2.5, 3.6, f.main), k.solid('M27.5 6.5Q27 -4 22 -8Q15 -10 13.5 -4.5Q12 -12.5 22 -13Q34 -11.5 40 6.5Z', f.main), k.solid('M28 3L27 -5L29.5 -2L31 -7L33 -2L35.5 -7L37 -2L40 -5L40.5 3.5Q34 0.5 28 3Z', f.metal, { w: 0.9 }), k.solid('M20 9Q26 3.6 34 4.1Q43 3.8 47 8.6Q42 10.6 34 9Q26 9.6 20 9Z', f.main), k.gem(35, 2, 1.8, BLOOD)],
  // Cappuccio carbonizzato con la fiamma dentro
  ashen: (k, f, o) => [k.solid('M25 4Q19 -1 22 -8Q24 -4 26.5 -5Q26 -11 31 -13Q30.5 -7.5 34 -6.5Q36.5 -9 36 -12Q42 -7 40 1Z', FIRE), shade(k), beard(k, o), eyes(k, '#ffb14a', 10.8), k.solid(HOOD, f.main), k.line('M26 5L28 9L26 13M30 -0.5L31 3', '#ff8a1f', 1.1), k.line('M31.6 20Q29.7 12 32.2 7.8Q36 4.4 40.8 8.6', '#ff8a1f', 1.2)],
  // Tocco da erudito, con la penna d'oca
  sage: (k, f, o) => [face(k, o, 5), k.solid('M27.5 8Q26.5 0 34 -0.5Q40.5 0 40.6 7Q34 4 27.5 8Z', f.main), k.solid('M20.5 -0.5L34 -6.5L47 -1.5L33.5 3.5Z', f.main), k.trim('M20.8 0.5L33.5 4.3L46.5 -0.5', GOLD, 0.9), k.trim('M33.5 -1.5L24 1.5V8.5', GOLD, 1), k.ball(24, 9.5, 1.8, GOLD, 0.8), k.solid('M37 -1Q39 -10 47.5 -12.5Q46.5 -4.5 39 -0.5Z', PAPER, { w: 0.9 })],
  // Cappello di foglie con l'occhio sulla falda
  seeker: (k, f, o) => [face(k, o), k.solid('M27.5 6Q26 -5 17.5 -8.5Q29.5 -13.5 40 5Z', LEAF), k.line('M21.5 -8Q31 -6 36 3.5', LEAF[2], 0.9), k.solid('M17 8.5Q24 1.5 34 3Q45 1.5 50 8Q44 11.5 39 9.5L34 11L29 9.5Q23 12.5 17 8.5Z', f.main), k.solid('M29 3.5Q34.5 -2.5 40.5 3Q35 8 29 3.5Z', BONE, { w: 0.9 }), k.ball(35, 3, 2.1, f.metal, 0.8), k.dot(35, 3, 0.9, VOID)],
  // Corona imperiale con velo cremisi: volto scoperto
  conqueror: (k, f, o) => [k.solid('M28 4Q21 8 21.5 25L28 22Q26.5 13 31 6Z', f.main), face(k, o, 5), k.solid('M27 7L25.5 -4.5L29.5 -0.5L30.5 -8L33.5 -2L35.5 -10L37.5 -2L41 -7.5L41 -0.5L44 -3.5L41.2 6Q34 2.5 27 7Z', GOLD), k.trim('M27.2 7.8Q34 3.4 41 6.8', f.metal, 1.8), k.gem(35.5, 1.5, 2.1, BLOOD), k.ball(35.5, -10.5, 1.4, BLOOD, 0.8)],
  // Volto scoperto davanti al disco: falce in fronte
  eclipse: (k, f, o) => [k.glow(33.5, 3, 19, '#ffb36b', 0.45), k.ball(33.5, 3, 13, FIRE), k.dot(35.2, 2, 11.3, '#1d1145'), face(k, o, 5), k.solid('M26.5 9.5Q34 3.5 41.4 7.2L41.2 9.6Q34 6.4 27 11.6Z', f.metal, { w: 1 }), k.solid('M28.5 3.5Q34.5 -9.5 42.5 2Q36.5 -2 28.5 3.5Z', GOLD, { w: 0.9 }), k.gem(35.5, 6.2, 1.8, FIRE)],
  // Cappuccio vuoto, con la spirale al posto della punta
  void: (k, f) => [k.glow(31, -6, 12, VIOLET, 0.5), hollow(k), shade(k), eyes(k, '#f0a8ff', 10.8), k.solid(HOOD, f.main), k.trim('M31.6 20Q29.7 12 32.2 7.8Q36 4.4 40.8 8.6', f.metal, 1.2), k.trim('M30.5 -6C32.5 -8 35 -5 32 -3.8C27.5 -2.5 25.5 -7 29 -10C33.5 -13 39.5 -10 38.5 -5C37.5 -1.5 32 0 28.5 -0.5', f.metal, 1.5), k.solid('M44 -4L46.5 0L44 4L42 0Z', f.metal, { w: 0.8 }), k.solid('M20.5 -7L23 -3.5L21 0L18.5 -3.5Z', f.metal, { w: 0.8 })],
};

export function helm(k, o) {
  const f = helmOf(o, 'mage');
  const { b, r, trim } = f;
  if (f.set) return SET_HELMS[f.set](k, f, o);
  const hood = b === 3;
  return [
    // Piuma, poi scie di stelle attorno al capo
    r >= 2 && k.solid(['M28 5Q18 5 14.5 -4Q24 -6 30 2Z', 'M28 5Q15 6 11.5 -6Q23 -9 31 1Z', 'M28 5Q14.5 7 11 -7Q23 -11 31 1Z'][r - 2], r === 4 ? trim : PAPER, { w: 0.9 }),
    HELMS[b](k, f, o),
    r >= 1 && (hood ? k.trim('M30.8 16.5Q30 11 32.4 7.8', trim, 1.4) : k.trim('M27.6 8.4Q34 4 40.8 7.2', trim, r >= 3 ? 1.5 : 1)),
    r >= 3 && [[16.5, 4], [47.5, 3]].map(([x, y]) => [k.glow(x, y, 5, f.glow, 0.5), k.gem(x, y, 1.9, f.gem)]),
    r === 4 && k.trim('M15.5 7.5Q33 -8.5 49 6', trim, 1),
    jewel(k, f, 35.3, hood ? 2.6 : 6, hood ? 1 : 0.95),
  ];
}
