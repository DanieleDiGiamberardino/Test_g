// Arciere: cuoio aderente, scaglie leggere e tutto asimmetrico. La rarità riempie bandoliera e cintura.
// Qui giubba, freccia e faretra; il resto in archerArmor.js
import { armorOf, BONE, LEATHER, DARK_LEATHER, PAPER, WOOD, CLASS_METAL, join } from './materials.js';
import { belt, jewel } from './forms.js';
import { setChest, setHang } from './setGear.js';

const FEATHER = ['#ffffff', '#d5dbc8', '#7f886f'];
const STEEL = CLASS_METAL.warrior[2];
const JACKET = 'M25.5 21.5Q32 19 39.7 21.5L40.6 27L38.6 35.5H26.6L24.3 27Z';
const vial = (k, x, y, mat) => [k.solid(`M${x - 1.3} ${y}H${x + 1.3}V${y + 4}Q${x} ${y + 5.4} ${x - 1.3} ${y + 4}Z`, mat, { w: 0.8, rim: 0, core: 0 }), k.line(`M${x - 0.9} ${y - 0.7}H${x + 0.9}`, WOOD[1], 1.3)];
const GREEN = ['#d6ffc4', '#5fc25a', '#1d5c2a'];
const AMBER = ['#ffe6a8', '#e0912c', '#6b3a0c'];

const BODY = [
  // Camiciola di lino e corda
  (k, f) => [
    k.solid('M26 33H39L41.5 44.5L37 43L33.5 45.5L29.5 43.5L24 45Z', f.main), k.solid(JACKET, f.main),
    k.line('M33 21.5V30M31.5 24L34.5 26M34.5 24L31.5 26', f.main[2], 0.9), k.solid('M26 20.5L30 20L38.8 34.5L36 36Z', LEATHER, { w: 0.9 }),
  ],
  // Giubba allacciata, falda su un fianco solo, bandoliera di fiale
  (k, f) => [
    k.solid('M32.5 33H39L43.5 47.5L36.5 49.5Z', f.main), k.solid('M26 33H33.5L31.5 42L24 42Z', LEATHER),
    k.solid(JACKET, LEATHER), k.line('M27.5 24L31 26M31 24L27.5 26M27.8 28.5L31 30.5M31 28.5L27.8 30.5', PAPER[1], 0.8),
    k.solid('M36 20.3L40 21.5L29 36.5L25.5 35Z', DARK_LEATHER, { w: 0.9 }), vial(k, 35.6, 25, GREEN), vial(k, 32, 29.5, AMBER),
  ],
  // Brigantina a scaglie d'acciaio, due falde diseguali
  (k, f) => [
    k.solid('M26 33H34L31 45L21.5 48.5L23 40Z', f.main), k.solid('M32.5 33H39L42 42L36 43Z', f.main),
    k.solid(JACKET, DARK_LEATHER), k.solid('M26 21.8Q32 19.5 39 21.8L39.8 27L37.5 32L33 34L28 32L25 27Z', f.metal, { w: 1 }),
    k.line('M26 25Q28 27 30 25Q32 27 34 25Q36 27 39.5 25M26.5 28.5Q29 30.5 31 28.5Q33 30.5 35 28.5Q37 30.5 39 28.5', f.metal[2], 1, 0.9),
    k.solid('M26 20.5L30 20L39.5 33L37 35.5Z', LEATHER, { w: 0.9 }), k.solid('M31.5 27L34 24.8L36 27.5L33.5 29.8Z', STEEL, { w: 0.7 }),
  ],
  // Foglie di metallo che scendono a punta
  (k, f) => [
    k.solid('M26 33L33 34L28.5 52L25.5 43.5L20.5 46.5Z', f.main), k.solid('M32 34L39.2 33L44.5 45L38.5 42.5L37 48.5Z', f.main),
    k.line('M29.5 37L27.5 48M36.5 36L39 41', f.light, 0.9, 0.9), k.solid(JACKET, DARK_LEATHER),
    k.solid('M33 19.5Q41.5 21 40 28.5Q36 27.5 33 19.5Z', f.metal, { w: 1 }), k.solid('M32.5 19.5Q23.5 21 25 28.5Q29.5 27.5 32.5 19.5Z', f.metal, { w: 1 }), k.solid('M26 26Q32.5 24.5 39.5 26Q38 34 33 37.5Q27.5 34 26 26Z', f.metal, { w: 1 }),
    k.rune('M33 27.5V35M33 30.5L30 28.5M33 30.5L36 28.5', f.light, 1),
  ],
  // Scaglie di drago e collana di zanne, falde lacere
  (k, f) => [
    k.solid('M26 33H34L33 43L30 41.5L28 51L25 44L19.5 49L22.5 40Z', f.cloth), k.solid('M32.5 33H39L45 49L40.5 45.5L38.5 49.5L35 42Z', f.cloth),
    k.solid(JACKET, f.metal), k.line('M25.5 28Q27.5 30.5 29.5 28Q31.5 30.5 33.5 28Q35.5 30.5 37.5 28Q39 30 40 28M27 31.5Q29 34 31 31.5Q33 34 35 31.5Q37 34 38.5 31.5', f.metal[2], 1.1, 0.95),
    k.solid('M36 20.3L40 21.5L29 36.5L25.5 35Z', DARK_LEATHER, { w: 0.9 }), k.line('M26 21.5Q32.5 27 39.8 21.5', DARK_LEATHER[2], 1.4),
    [[28, 23], [31, 24.6], [34.5, 24.6], [37.5, 23]].map(([x, y]) => k.solid(`M${x - 1.2} ${y}L${x + 1.2} ${y}L${x} ${y + 4.2}Z`, BONE, { w: 0.7, rim: 0, core: 0 })),
  ],
];
const HEMS = ['M25 42.5L29.5 41L33.5 43L37 40.6L40.5 42', 'M36.8 47L42.3 45.3', 'M22.8 45.7L31.5 42.6M36.2 41L41 40.2', 'M26 43L28.3 48.5M38.4 41L43 43', 'M22 46L25 41.5L27.6 47M38.6 47L40.5 43L43.4 45.4'];

export function body(k, o) {
  const f = armorOf(o, 'archer');
  const { b, r, trim } = f;
  return join([
    BODY[b](k, f),
    r >= 1 && k.trim(HEMS[b], trim, r >= 3 ? 1.4 : 0.9),
    belt(k, f, 33.2),
    k.solid('M25 35L28.5 35.8L28 41L24 40Z', LEATHER, { w: 0.9 }),
    // Pugnale, fiale, poi la filigrana a foglia
    r >= 2 && [k.solid('M38 36.5L40.5 36L42.5 45L41.2 47.5L39.5 45.5Z', DARK_LEATHER, { w: 0.9 }), k.trim('M37.2 36.6L41.4 35.6', trim, 1), k.line('M39 35.8L38.3 32.5', trim[1], 1.8)],
    r >= 3 && [vial(k, 30, 37, f.gem), vial(k, 36.4, 37, f.gem)],
    r === 4 && !f.set && k.trim('M27 23Q25 27 27.5 32M27 26.5L29 25M27 29.5L29.2 28M39 23.5Q40 27 38.3 31.5M39.4 26.5L37.2 25.2', trim, 0.9),
    f.set ? [setHang(k, f), setChest(k, f)] : jewel(k, f, 32.6, 28.2, 0.95),
  ]);
}

// Cocca in (4, 6), punta verso +x
export const arrow = (k) => join([
  k.line('M5 6H29', WOOD[2], 2.4), k.line('M5 5.8H29', WOOD[0], 1),
  k.solid('M28 3L35 6L28 9L29.5 6Z', STEEL, { w: 0.9, core: 0 }),
  k.solid('M2 3H8L10.5 6L8 9H2L4 6Z', FEATHER, { w: 0.8, core: 0 }),
]);

// Faretra, 24×32: sacca di pelo, tubo di cuoio, cassetta d'acciaio, foglia, costole di drago
const QUIVERS = [
  (k) => [k.solid('M5.5 10L16 8.5Q20 18 18 27L13 30Q7 24 5.5 10Z', DARK_LEATHER), k.solid('M4.5 11L6 7.5L8.5 9.5L11 6.5L13.5 8.8L16.5 6L18 10L15.5 13L12.5 11L9.5 14L7 11.5Z', PAPER, { w: 0.8 })],
  (k) => [k.solid('M4.5 9L17 7.5L20.5 28L12 30.5Z', LEATHER), k.line('M6.5 16L18.3 14M8.8 23L19.5 20.7', LEATHER[2], 1.4), k.line('M12 10L15.5 28', LEATHER[0], 0.9, 0.8)],
  (k, f) => [k.solid('M3.5 9L17.5 7L21.5 27.5L18 30.5L10.5 30.5Z', LEATHER), k.solid('M3 8.5L17.8 6.5L18.6 12.5L4.6 14.8Z', f.metal, { w: 1 }), k.solid('M9 25L20.8 22.5L21.5 27.5L18 30.8L10.8 30.8Z', f.metal, { w: 1 })],
  (k, f) => [k.solid('M3 10L10 8L18 5.5Q22.5 17 17.5 31Q6 24 3 10Z', f.metal), k.solid('M17 9Q24.5 9.5 23.5 19Q19.5 17 17 9Z', f.main, { w: 0.9 }), k.solid('M5 17Q0 20 3.5 27Q8 24.5 9 21Z', f.main, { w: 0.9 }), k.rune('M11 11L16 26M13 17.5L16.8 14.5M13 17.5L9 16.5', f.light)],
  (k, f) => [k.solid('M4 9L17.5 7L20.5 24L15.5 31.5L10 26Z', f.metal), k.line('M6 14Q12 16 18.6 12M7.8 19Q13 21 19.6 17M9.5 24Q14 26 20 22', BONE[2], 3), k.line('M6 14Q12 16 18.6 12M7.8 19Q13 21 19.6 17M9.5 24Q14 26 20 22', BONE[0], 1.7), k.solid('M4 10L0.5 4L7 8ZM17 8L22.5 3L19 11Z', BONE, { w: 0.9 })],
];

export function quiver(k, o) {
  const f = armorOf(o, 'archer');
  const shafts = [2, 3, 4, 4, 5][f.b];
  return join([
    Array.from({ length: shafts }, (_, i) => {
      const x = 5 + i * (11 / Math.max(2, shafts - 1));
      const y = 1 + (i % 2) * 1.8;
      return [k.line(`M${x.toFixed(1)} ${y + 3}L${(x + 1.5).toFixed(1)} 11`, WOOD[1], 1.3), k.solid(`M${(x - 1.5).toFixed(1)} ${y}L${(x + 1.3).toFixed(1)} ${y + 0.5}L${(x + 2).toFixed(1)} ${y + 5.5}L${(x - 0.5).toFixed(1)} ${y + 5}Z`, f.r >= 1 && i % 2 ? f.gem : FEATHER, { w: 0.8, core: 0 })];
    }),
    QUIVERS[f.b](k, f),
    f.r >= 1 && k.trim('M5 12.5L17.7 10.8', f.trim, 1.3), f.r >= 2 && k.trim('M10 26.5L19.8 24.3', f.trim, 1.2),
    f.r >= 3 && k.gem(12.8, 18.5, f.r === 4 ? 2.5 : 1.9, f.gem),
    f.r === 4 && k.solid('M18.5 15L24 11L22.5 16.5L24 20L19.5 20.5Z', f.trim, { w: 0.8 }),
  ]);
}
