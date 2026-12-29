// Mago: solo stoffa e magia, mai piastre. Vesti lunghe che con la fascia si aprono, si stratificano e bruciano sull'orlo;
// la rarità aggiunge ricami, talismani e costellazioni. Qui veste e focus; il resto in mageArmor.js
import { armorOf, weaponOf, LEATHER, PAPER, join } from './materials.js';
import { jewel, pair, pairLine, pairTrim } from './forms.js';
import { setChest, setHang } from './setGear.js';

const TORSO = 'M26 21.5Q32.5 19 39.5 21.5L40.5 27L39 35H26L24.5 27Z';
const folds = (k, mat, low) => pairLine(k, `M28 37Q25.5 45 24 ${low}`, mat[2], 1.1, 0.7);

const BODY = [
  // Saio corto rattoppato con sciarpa e corda
  (k, f) => [
    k.solid('M26 33H39.2L42 49.5L38.5 48L35.5 50.5L31.5 48.5L27.5 50.5L22.5 49.5Z', f.cloth), folds(k, f.cloth, 48),
    k.solid('M36 41L40 40.2L40.8 45L36.8 45.5Z', LEATHER, { w: 0.8 }), k.line('M37 41.8L38 43.5M39.5 41.5L40 43.5', PAPER[0], 0.7),
    k.solid(TORSO, f.cloth), k.line('M26 34.5Q32.5 37 39.3 34.5M36 36L37.5 43', LEATHER[0], 1.9),
    k.solid('M25.5 19.5Q33 24.5 40 19.5L41 23Q35 27.5 31.5 26.5L30 36.5L26 35.5L27.5 26Q25 24.5 24.5 23Z', f.main, { w: 1 }),
  ],
  // Veste da viandante a campana, fusciacca e grembiule
  (k, f) => [
    k.solid('M26 33H39.2Q42.5 43 45 53Q33 56 20 53Q23.5 43 26 33Z', f.main), folds(k, f.main, 52),
    k.solid('M30 34H36L36.8 47L33.3 50L29.3 47Z', f.cloth), k.solid(TORSO, f.main),
    k.solid('M27 20L33.2 30L39 20L41 22L35 35H31L25 22Z', f.cloth, { w: 1 }),
    k.solid('M25.5 33L39.5 32L40 36.5L25 37Z', f.cloth, { w: 1 }), k.solid('M26 36L30 36.5L27.5 47.5L23.5 46Z', f.cloth, { w: 1 }),
  ],
  // Veste aperta davanti sulla fodera ricamata, collo alto
  (k, f) => [
    pair(k, 'M29.5 24L25.5 12.5L22 15.5L24 23Z', f.main),
    k.solid('M27 34H38.5L41 53H25Z', f.cloth), k.line('M33 38V52M29 44L33 40L37 44M29 50L33 46L37 50', f.trim[1], 0.9, 0.85),
    pair(k, 'M25.8 33H33L28.5 46L27 55L17.5 53Q22.5 43 25.8 33Z', f.main), pairLine(k, 'M26 37Q22.5 45 21.5 52', f.main[2], 1.1, 0.7), pairTrim(k, 'M18.5 50.8L27.3 52.6', f.trim, 1.4),
    k.solid(TORSO, f.main), k.solid('M29 20L33.2 34L37.2 20Z', f.cloth, { w: 1 }), pairTrim(k, 'M28.8 21L33 33.5', f.trim, 0.9),
    k.solid('M25.5 32.5L33.2 35L39.7 32.5V36L33.2 39.5L25.5 36Z', f.cloth, { w: 1 }),
  ],
  // Tre balze sovrapposte, colletto a ventaglio e colonna di rune
  (k, f) => [
    pair(k, 'M30 24L27 9.5L23 14L18.5 12.5L23.5 23.5Z', f.main), pairLine(k, 'M29 22L26 12M27 22.5L21.5 14.5', f.trim[1], 0.8, 0.9),
    k.solid('M25.5 38H40L47 51L42 50L39 55.5L33.2 52.5L27.5 55.5L24 50L18.5 51Z', f.cloth), k.solid('M25.5 34H40L45 45L40 44.2L37 49L33.2 46.5L29.5 49L26 44.2L20.5 45Z', f.main), k.solid('M25.7 32H39.5L42.5 39.5L38 39L33.2 43L28.5 39L23.5 39.5Z', f.cloth),
    k.solid(TORSO, f.main), k.solid('M30 20H36.5L35.8 34L33.2 37.5L30.5 34Z', f.cloth, { w: 1 }),
    k.rune('M33.2 22.5L34.8 24.5L33.2 26.5L31.6 24.5ZM33.2 28V34M31.8 31H34.6M33.2 45.5V50', f.light, 1), pairLine(k, 'M22 50L24.5 48', f.light, 1.1),
  ],
  // Veste stellata che brucia sull'orlo, colletto a fiamme
  (k, f) => [
    pair(k, 'M30 24L28.5 13L25.5 16L23 8.5L21 14.5L16.5 11.5Q18.5 19.5 24.5 24Z', f.metal),
    k.solid('M25.5 33H39.7Q43.5 41 48.5 50L44.5 49.5L45 55.5L40.5 51.5L37.5 57L33.2 52L29 57L26 51.5L21 55.5L22 49.5L16.5 50Q22.5 41 25.5 33Z', f.cloth),
    k.line('M20 49L23 46.5M24.5 52L26.5 48.5M31.5 53L33.2 49L35 53M40 48.5L42 52M43.5 46.5L46 49', f.light, 1.3, 0.95),
    k.solid('M29 33H37.5L41.5 47L36.5 45.5L33.2 50L30 45.5L25 47Z', f.main), [[25, 41], [30, 39.5], [36.5, 42.5], [42, 45], [33.3, 44.5]].map(([x, y], i) => k.dot(x, y, 0.6 + (i % 2) * 0.3, '#fff', 0.9)),
    k.solid(TORSO, f.cloth), k.solid('M26 21.5Q30 26 33 34.5Q36.5 26 39.5 21.5L41 27L38.5 36L33.2 39L27 36L24.5 27Z', f.main, { w: 1 }), k.rune('M29.5 25Q33.2 32 37 25', f.light, 1),
  ],
];
const HEMS = ['M23 46.5L42 46.5', 'M21 50Q33 53 44 50', 'M29.5 51H37', 'M21.5 43.5L26 42.8L29.5 47L33.2 44.5L37 47L40 42.8L44.2 43.5', 'M26 44.5L30 43.2L33.2 47.5L36.5 43.2L40.5 44.5'];

export function body(k, o) {
  const f = armorOf(o, 'mage');
  const { b, r, trim } = f;
  return join([
    BODY[b](k, f),
    r >= 1 && k.trim(HEMS[b], trim, r >= 3 ? 1.6 : 1),
    r === 0 ? k.ring(33.2, 35, 1.8, 1.8, trim, 0.8) : k.solid('M33.2 31.8L36.5 35L33.2 38.6L30 35Z', trim, { w: 0.9, core: 0 }),
    r >= 2 && [k.solid('M38 36L42 35L43 42.5L39.5 43.2Z', PAPER, { w: 0.9 }), k.line('M39.5 38L41.5 37.6M39.8 40.2L42 39.8', PAPER[2], 0.7)],
    // Catenelle di talismani, poi la costellazione del Leggendario
    r >= 3 && [k.trim('M25.5 36Q28.5 42 33.2 38', trim, 0.8), k.dot(28.8, 40.2, 1.2, f.gem[0]), k.trim('M27 22Q33.2 28.5 39.3 22', trim, 1)],
    r === 4 && !f.set && [k.trim('M22.5 47L25.5 42L29 45.5M44 46.5L41.5 41', trim, 0.7), [[22.5, 47], [25.5, 42], [29, 45.5], [44, 46.5], [41.5, 41]].map(([x, y]) => k.gem(x, y, 1.2, trim))],
    f.set ? [setHang(k, f), setChest(k, f)] : jewel(k, f, 33.2, 25.5, 1.05),
  ]);
}

// Focus sospeso, 20×20: scheggia, gemma, occhio con anello, corona di schegge, astrolabio
export function focus(k, o) {
  const f = weaponOf(o, 'mage');
  const mat = f.r || f.accent ? f.gem : ['#d8f1ff', '#6fb4dc', '#2a5678'];
  return join([
    f.r >= 3 && k.glow(10, 10, 9.5, f.glow, 0.4),
    [
      () => k.solid('M8 6L12.5 5L13.5 11L10 15.5L6.5 11.5Z', mat, { w: 1 }),
      () => k.gem(10, 10, 4, mat),
      () => [k.ball(10, 10, 3.6, mat), k.ring(10, 10, 8, 2.8, f.trim, 1)],
      () => [k.gem(10, 10, 3.6, mat), [[10, 2.5], [17, 10], [10, 17.5], [3, 10]].map(([x, y]) => k.gem(x, y, 1.5, f.trim))],
      () => [k.ring(10, 10, 8.3, 8.3, f.trim, 1), k.ring(10, 10, 8, 3, f.trim, 0.8), k.ball(10, 10, 3.8, mat), k.gem(10, 1.8, 1.4, mat), k.gem(10, 18.2, 1.4, mat)],
    ][f.r](),
  ]);
}
