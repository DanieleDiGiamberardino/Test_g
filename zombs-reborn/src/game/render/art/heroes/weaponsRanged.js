// Bastoni del Mago e archi dell'Arciere. La rarità dà il tipo d'arma (come il nome dell'oggetto), la fascia la struttura.
// Impugnatura in (14, 0) e (15, 0)
import { weaponOf, LEATHER, DARK_LEATHER, BONE, PAPER, WOOD } from './materials.js';
import { centered, stone, twin } from './weaponsMelee.js';

export const STAFF_SIZES = [[50, 24], [54, 26], [56, 32], [58, 34], [66, 36]];
export const BOW_SIZES = [[26, 48], [30, 52], [32, 56], [38, 62], [40, 64]];
// Dove si aggancia la corda, rispetto all'impugnatura: la disegna HeroSprite.js, così si tende davvero
export const BOW_TIPS = [[-9.5, 20], [-10, 22.5], [-11.5, 23], [-11, 26], [-10.5, 27]];

// Aste per fascia: ramo storto, asta fasciata, tornita, spirale runica, vertebre
const POLES = [
  (k, f, to) => k.solid(`M2 -0.6L9 -1.8L16 -1L24 -2.2L${to} -1.2L${to} 1.6L25 1L17 2L9 1L2 1.6Z`, WOOD, { w: 0.9 }),
  (k, f, to) => [k.solid(`M2 -1.4H${to}V1.4H2Z`, f.wood, { w: 0.9 }), k.trim('M25 -1.5V1.5M29 -1.5V1.5', f.metal, 1.4)],
  (k, f, to) => [k.solid(`M2 -1.2H${to}V1.2H2Z`, f.wood, { w: 0.9 }), k.solid('M22 -1.3Q25 -3.6 28 -1.3V1.3Q25 3.6 22 1.3Z', f.metal, { w: 0.9 }), k.ball(2.8, 0, 2, f.metal)],
  (k, f, to) => [k.solid(`M2 -1.6H${to}V1.6H2Z`, f.wood, { w: 0.9 }), k.rune(`M19 -1.3L22 1.3L25 -1.3L28 1.3L${to - 3} -1`, f.light, 1), k.solid('M0 0L3 -2.6L6 0L3 2.6Z', f.metal, { w: 0.8 })],
  (k, f, to) => [k.solid(`M2 -1.3H${to}V1.3H2Z`, f.wood, { w: 0.9 }), [21, 25, 29].map((x) => k.solid(`M${x} 0L${x - 1.5} -3.6L${x + 2.5} -1.4V1.4L${x - 1.5} 3.6Z`, BONE, { w: 0.8, rim: 0 })), k.solid('M5 -1.5L0.5 -3L2 0L0.5 3L5 1.5Z', BONE, { w: 0.8 })],
];
const pole = (k, f, to) => [POLES[f.b](k, f, to), k.solid('M10.5 -2.2H18V2.2H10.5Z', f.b >= 3 ? DARK_LEATHER : LEATHER, { w: 0.9, rim: 0 }), f.r >= 1 && k.trim('M19.5 -1.8V1.8', f.trim, 1.2)];

const QUARTZ = ['#f1ecff', '#a99ac8', '#574a78'];
const jewelOf = (f) => (f.r >= 1 || f.accent ? f.gem : QUARTZ);
const heart = (k, f, x, r, y = 0) => [(f.r >= 3 || f.accent) && k.glow(x, y, r * 2.6, f.glow, 0.5), k.ball(x, y, r, jewelOf(f))];
const crystal = (k, f, x1, x2, w, y = 0) => { const m = x1 + (x2 - x1) * 0.6; return [k.solid(`M${x1} ${y}L${m} ${y - w}L${x2} ${y}L${m} ${y + w}Z`, jewelOf(f)), k.flat(`M${x1} ${y}L${m} ${y - w}L${x2} ${y}Z`, jewelOf(f)[0], 0.45)]; };

const STAVES = [
  // Ramo con una pietra grezza: forcella, legatura, ricciolo, pietra sospesa, radice spinata
  (k, f) => [pole(k, f, 36), [
    () => k.solid('M33 -1.2Q36 -5 39 -9L41 -8Q40 -4 39.5 0L43 4.5L41.5 6L34 1.6Z', WOOD, { w: 1 }),
    () => [k.solid('M34 -1.5L38 -6L45 -5L45 5L38 6L34 1.5Z', f.wood, { w: 1 }), k.trim('M37 -5.5V5.5', f.metal, 1.6)],
    () => k.solid('M34 1.4Q42 9 47.5 2Q50 -6 42.5 -9.5Q35 -10 35.5 -5Q40 -7.5 43.5 -4.5Q45.5 -0.5 43 2Q39 3.5 34 -1.4Z', f.metal, { w: 1 }),
    () => [twin(k, 'M34 -1.5L37 -8L43 -10.5L39.5 -5L38.5 -1.5Z', f.metal, { w: 1 }), k.glow(43, 0, 7, f.light, 0.5)],
    () => [twin(k, 'M33 -1Q35 -9 45 -10.5Q41 -7 42.5 -4.5L38 -1Z', f.metal, { w: 1 }), twin(k, 'M36 -7L34 -11.5L39.5 -9Z', BONE, { w: 0.8 })],
  ][f.b](), k.solid('M39.5 -2.5L42.5 -3.8L45.5 -1.5L45 2.2L41.5 3.5L39 1Z', jewelOf(f), { w: 0.9 })],
  // Cristallo tagliato: uno, a lancia, grappolo, con schegge libere, fra zanne
  (k, f) => [pole(k, f, 36), [
    () => [crystal(k, f, 34, 46, 4), k.line('M35.5 -2.5L38 2.5M38 -3L36 2.8', LEATHER[2], 1.6)],
    () => [crystal(k, f, 34, 50, 4.5), twin(k, 'M33 -1.5L35 -6.5L40.5 -6L37.5 -1.5Z', f.metal, { w: 1 })],
    () => [crystal(k, f, 35, 46, 3, -6), crystal(k, f, 35, 46, 3, 6), crystal(k, f, 34, 52, 4.6), k.solid('M32.5 -5.5L37 -8.5V8.5L32.5 5.5Z', f.metal, { w: 1 })],
    () => [k.glow(44, 0, 10, f.light, 0.4), crystal(k, f, 38, 53, 5), [[40, -9], [46, -10.5], [40, 9], [46, 10.5]].map(([x, y]) => k.gem(x, y, 1.9, jewelOf(f))), k.solid('M32 -4L36.5 -5.5L35 0L36.5 5.5L32 4Z', f.metal, { w: 1 })],
    () => [crystal(k, f, 36, 52, 5.5), twin(k, 'M32 -1Q33 -12 46.5 -11.5Q39.5 -8 38 -2.5Z', BONE)],
  ][f.b]()],
  // Anello e mezzaluna: cerchio di legno, falce, doppia falce, anello spezzato, falce cornuta
  (k, f) => [pole(k, f, 33), [
    () => [k.ring(42, 0, 8.5, 8.5, WOOD, 2.6), k.line('M35 -5L37.5 -4M35.5 5.5L38 4', LEATHER[2], 1.7)],
    () => k.solid('M33 0Q33.5 -13 48 -13.5Q39.5 -7.5 39.5 0Q39.5 7.5 48 13.5Q33.5 13 33 0Z', f.metal),
    () => [k.solid('M32 0Q32 -14.5 48.5 -15Q38.5 -8 38.5 0Q38.5 8 48.5 15Q32 14.5 32 0Z', f.metal), k.solid('M53.5 0Q53 -8 45.5 -9Q49.5 -5 49.5 0Q49.5 5 45.5 9Q53 8 53.5 0Z', f.metal, { w: 1 })],
    () => [k.glow(43, 0, 12, f.light, 0.4), twin(k, 'M34 -2.5Q34.5 -8.5 39.5 -11.5L41.5 -8Q38.5 -6 38 -2.5ZM43.5 -13L49.5 -10.5L47.5 -7.5L43.5 -9ZM51.5 -8.5L54.5 -2L50.5 -2L49 -5.5Z', f.metal, { w: 1 })],
    () => [k.solid('M32 0Q31 -13.5 44 -15.5L42.5 -11.5L51 -12.5Q39.5 -7 39.5 0Q39.5 7 51 12.5L42.5 11.5L44 15.5Q31 13.5 32 0Z', f.metal), twin(k, 'M34 -8L29 -13L37.5 -12Z', BONE, { w: 0.9 })],
  ][f.b](), heart(k, f, f.b === 2 ? 44 : 43, [3.2, 3.5, 3.4, 4, 3.8][f.b]), f.b !== 3 && k.trim('M34 -2V2', f.trim, 1.6)],
  // Artigli attorno alla gemma: radici, due unghie, tre, falangi sospese, zampa di drago
  (k, f) => [pole(k, f, 34), [
    () => [heart(k, f, 45, 4.4), twin(k, 'M32 -1Q34 -8 42 -8.5L49.5 -5L41.5 -5.5Q37.5 -5 36.5 -1Z', WOOD, { w: 1 })],
    () => [heart(k, f, 45, 4.6), twin(k, 'M32 -1.5Q32 -12 44 -12Q50.5 -10.5 52.5 -4.5Q46.5 -8.5 41 -7Q37 -5.5 37 -1.5Z', f.metal)],
    () => [heart(k, f, 45, 5), twin(k, 'M31 -1.5L34 -13L44 -15.5L55 -7L45 -9.5L39 -7.5L37 -1.5Z', f.metal), k.solid('M35 -1.5L42 -1L44 0L42 1L35 1.5Z', f.metal, { w: 0.8 })],
    () => [k.glow(46, 0, 13, f.light, 0.4), heart(k, f, 46, 4.8), twin(k, 'M32 -1.5L33 -8L38.5 -11L38 -5ZM40 -12L48 -15L47 -11L41.5 -9ZM50 -14L56 -7.5L53.5 -5.5L49.5 -10Z', f.metal, { w: 1 })],
    () => [heart(k, f, 45, 5), k.solid('M31 -3L34 -13L40 -15L43 -10L49.5 -13.5L51 -8L38.5 -6L37 0L38.5 6L51 8L49.5 13.5L43 10L40 15L34 13L31 3Z', f.metal), twin(k, 'M49 -13.5L57.5 -8.5L50.5 -8ZM39 -15L45 -16.5L42.5 -11Z', BONE, { w: 0.9 })],
  ][f.b](), k.trim('M33 -2.5V2.5', f.trim, 2)],
  // Fiamma sospesa: braciere, spirale, lanterna, vortice, testa di drago che la soffia
  (k, f) => {
    const flame = (x, s) => [k.glow(x + 5 * s, 0, 13 * s, f.glow, 0.5), k.solid(`M${x} 0Q${x + 1 * s} ${-7 * s} ${x + 8 * s} ${-7 * s}Q${x + 6 * s} ${-4.5 * s} ${x + 9.5 * s} ${-3.5 * s}Q${x + 13 * s} ${-2.5 * s} ${x + 17 * s} ${-3.5 * s}Q${x + 13.5 * s} ${3.5 * s} ${x + 9 * s} ${4.5 * s}Q${x + 7 * s} ${7 * s} ${x + 4 * s} ${6 * s}Q${x + 0.5 * s} ${4.5 * s} ${x} 0Z`, [f.gem[0], f.gem[1], f.gem[2]]), k.flat(`M${x + 2.5 * s} 0Q${x + 4 * s} ${-3.5 * s} ${x + 9 * s} ${-1.5 * s}Q${x + 7 * s} ${3 * s} ${x + 4 * s} ${2.8 * s}Z`, '#fff6d8', 0.9)];
    return [pole(k, f, 35), [
      () => [flame(41, 0.95), k.solid('M33 -2L39 -8L42 -6.5L40.5 0L42 6.5L39 8L33 2Z', f.trim)],
      () => [flame(42, 0.95), k.trim('M34 0Q36 -11 46 -10.5Q54 -9 55 -3M34 0Q36 11 46 10.5Q52 9.5 53.5 6', f.metal, 2.2)],
      () => [flame(40.5, 0.85), twin(k, 'M33 -2L36 -12L48 -14L58 -4.5L56 -2L47 -10.5L38.5 -9L37 -2Z', f.metal), k.solid('M55 -2.5L61 0L55 2.5Z', f.trim, { w: 0.9 })],
      () => [k.trim('M36 -4Q37 -15 48 -14.5Q59 -12.5 58.5 -2M36 4Q37 15 48 14.5Q55 13.5 57.5 8', f.metal, 2.4), flame(42, 0.9), [[52, -15.5], [60, 3], [41, 14.5]].map(([x, y]) => k.gem(x, y, 1.8, f.trim)), k.solid('M32 -3.5L38 -5L36.5 0L38 5L32 3.5Z', f.trim, { w: 1 })],
      () => [twin(k, 'M35 -6Q28 -5.5 24 -11.5Q33 -13 38 -8Z', BONE, { w: 0.9 }), k.solid('M31 -2.5L34 -6.5L38 -9L42 -7.5L51.5 -8.5L55 -5.5L51 -4.5L44 -3.2L42 0L44 3.2L51 4.5L55 5.5L51.5 8.5L42 7.5L38 9L34 6.5L31 2.5Z', f.metal), k.line('M37 -5.8L40.5 -4.4M37 5.8L40.5 4.4', f.light, 1.9), k.line('M33.5 0H39M43 -6L49 -6.6M43 6L49 6.6', f.metal[2], 1), twin(k, 'M52 -4.8L50.5 -2L49 -4.3ZM47.5 -4L46.3 -1.6L45 -3.6Z', BONE, { w: 0.6, rim: 0, core: 0 }), flame(45.5, 0.85), k.trim('M31.5 -3.5V3.5', f.trim, 1.6)],
    ][f.b]()];
  },
];

export const staff = (k, o) => {
  const f = weaponOf(o, 'mage');
  return centered(STAFF_SIZES[f.r][1], [STAVES[f.r](k, f)]);
};

const LIMBS = [
  // Un solo ramo piegato
  'M4.5 -21Q17.5 -13 17 0Q17.5 13 4.5 21L5.5 18Q13.5 11 13.5 0Q13.5 -11 5.5 -18Z',
  // Composito da caccia: gomiti marcati
  'M4 -23.5L13 -20Q21.5 -12 17.5 0Q21.5 12 13 20L4 23.5L6 19.5L11 16.5Q17 9 13 0Q17 -9 11 -16.5L6 -19.5Z',
  // Ricurvo: punte rovesciate in avanti
  'M2.5 -20.5Q4 -28 14.5 -26L12 -21.5Q27 -14 18.5 0Q27 14 12 21.5L14.5 26Q4 28 2.5 20.5Q6.5 23 8 17.5Q20 10.5 13 0Q20 -10.5 8 -17.5Q6.5 -23 2.5 -20.5Z',
  // Lungo e sottile, regge le ali
  'M3 -27Q15 -24.5 18 -12Q19.5 -5 19 0Q19.5 5 18 12Q15 24.5 3 27L5.5 23.8Q12.5 17 14 8Q14.6 3 13.5 0Q14.6 -3 14 -8Q12.5 -17 5.5 -23.8Z',
  // Grande arco a doppia curva
  'M3 -28.5Q15 -30.5 18.5 -20Q23 -10 19 0Q23 10 18.5 20Q15 30.5 3 28.5Q9.5 25.5 11.5 18Q15.5 9 13 0Q15.5 -9 11.5 -18Q9.5 -25.5 3 -28.5Z',
];
// Ali piumate dell'arco lungo, lame dorate del grande arco
const CRESTS = {
  3: (k, f) => [twin(k, 'M17 -9L25.5 -8L23.5 -10.5L30 -11.5L26.5 -13.5L33 -17L28 -17.5L33 -23.5L24.5 -21.5L26 -28.5L15 -20.5Z', f.b >= 3 ? f.metal : PAPER), k.line('M18.5 -12.5L29 -16.5M17 -17L26 -22.5M18.5 12.5L29 16.5M17 17L26 22.5', f.b >= 3 ? f.metal[2] : PAPER[2], 0.9, 0.8), twin(k, 'M14 -21L20.5 -8.5L17 -7.5Z', f.trim, { w: 0.8 })],
  4: (k, f) => [twin(k, 'M17 -22.5L28.5 -30L25 -21.5L36.5 -21L21 -11.5Z', f.trim), twin(k, 'M20 -9L30 -7L19.5 -3.5Z', f.trim, { w: 1 })],
};
// Ciò che la fascia monta sui bracci, a metà altezza
const FITTINGS = [
  (k, f, x) => [k.line(`M${x - 3} -10L${x} -8.5M${x - 3} 10L${x} 8.5`, WOOD[2], 1.2), twin(k, `M${x - 1} -12L${x + 4.5} -15.5L${x + 1} -10Z`, WOOD, { w: 0.8 })],
  (k, f, x) => twin(k, `M${x - 4.5} -8L${x + 1} -9.5L${x + 1.2} -13L${x - 4} -11.5Z`, f.metal, { w: 0.9 }),
  (k, f, x) => [twin(k, `M${x - 3.5} -5L${x + 1.5} -5L${x + 3} -10L${x} -16L${x - 3} -14Z`, f.metal, { w: 1 }), k.solid(`M${x} -2H${x + 7}V2H${x}Z`, f.metal, { w: 0.9 }), k.ball(x + 7, 0, 2, f.metal, 0.8)],
  (k, f, x) => [twin(k, `M${x} -5Q${x + 9} -7 ${x + 7.5} -16.5Q${x - 1} -14 ${x} -5Z`, f.metal, { w: 1 }), k.rune(`M${x + 1.5} -7L${x + 6} -14M${x + 1.5} 7L${x + 6} 14`, f.light, 1.1)],
  (k, f, x) => [twin(k, `M${x - 1} -4.5L${x + 9.5} -4L${x + 2} -9L${x + 7} -14.5L${x - 2} -11.5Z`, BONE, { w: 1 }), k.line(`M${x - 3} -14L${x - 5} -18M${x - 3} 14L${x - 5} 18`, f.light, 1.4)],
];

export const bow = (k, o) => {
  const f = weaponOf(o, 'archer');
  const { b, r, metal, wood, trim } = f;
  const [tx, ty] = BOW_TIPS[r];
  const x = 15 + tx;
  return centered(BOW_SIZES[r][1], [
    o.solo && r >= 3 && [k.glow(20, -13, 11, f.glow, 0.28), k.glow(20, 13, 11, f.glow, 0.28)],
    o.solo && [k.line(`M${x} ${-ty}V${ty}`, '#2a2118', 1.6), k.line(`M${x} ${-ty}V${ty}`, '#f1e9d2', 0.8)],
    k.solid(LIMBS[r], b >= 3 ? metal : wood),
    CRESTS[r]?.(k, f),
    r === 1 && k.line('M14 -17.5L18 -14.5M12.5 -19L16.5 -16.5M14 17.5L18 14.5M12.5 19L16.5 16.5', LEATHER[2], 1.5),
    FITTINGS[b](k, f, [17, 18, 19, 18.5, 19.5][r]),
    r >= 1 && k.trim(`M${x - 0.5} ${-ty + 1.5}L${x + 3.5} ${-ty + 3}M${x - 0.5} ${ty - 1.5}L${x + 3.5} ${ty - 3}`, trim, 1.7),
    k.solid('M12 -5H19V5H12Z', b >= 2 ? DARK_LEATHER : LEATHER, { w: 0.9, rim: 0.4 }), k.line('M12.5 -2.5H18.5M12.5 2.5H18.5', DARK_LEATHER[2], 0.8),
    stone(k, f, 17.5, 0, 1.05),
  ]);
};
