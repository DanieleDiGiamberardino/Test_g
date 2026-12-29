// Guerriero: piastre pesanti e squadrate. Ogni fascia è una corazza diversa (cuoio, maglia, piastra, lastre runiche,
// scaglie di drago), la rarità aggiunge gorgiera, filigrane e ali d'oro. Qui petto e scudo; il resto in warriorArmor.js
import { armorOf, BONE, LEATHER, DARK_LEATHER, WOOD, join } from './materials.js';
import { belt, jewel, pair, pairLine, pairTrim } from './forms.js';
import { setChest, setHang, setShield } from './setGear.js';

const mail = (k, f, x1, x2, ys) => k.line(ys.map((y) => `M${x1} ${y}Q32 ${y + 3} ${x2} ${y}`).join(''), f.metal[2], 0.9, 0.7);

const BODY = [
  // Casacca di cuoio borchiato e gonnellino strappato
  (k, f) => [
    k.solid('M25.5 34H39.5L41.5 43L37.5 41L34 44L29.5 41L23.5 43Z', DARK_LEATHER),
    k.solid('M25 21.5Q32 18.5 40 21.5L41 27.5L39.2 36H26L23.6 27.5Z', LEATHER),
    k.line('M26.5 21.5L39 35', DARK_LEATHER[2], 3.2), k.line('M26.5 21.5L39 35', LEATHER[0], 1.6),
    [[37, 23.5], [28, 31], [36.5, 27.5]].map(([x, y]) => k.dot(x, y, 0.9, f.metal[0])),
  ],
  // Usbergo di maglia sotto una sopravveste lunga
  (k, f) => [
    k.solid('M25.3 34H39.7L42.8 45L39 43.5L36 46L33 43.8L30 46L27 43.5L22.2 45Z', f.metal),
    mail(k, f, 24.5, 41, [37, 40]),
    k.solid('M24.3 21.5Q32 18 40.6 21.5L41.8 27Q40.5 32 39 36.5H26Q23.6 32 22.6 27Z', f.metal),
    mail(k, f, 24, 41, [24, 27, 30]),
    k.solid('M28 20.5Q33 22.5 38 20.5L37.8 47L33.2 50.5L28.5 47Z', f.main),
    k.line('M33 38V46', f.main[2], 0.9, 0.6),
  ],
  // Piastra bombata, falde a lamelle e scarselle
  (k, f) => [
    k.solid('M30 35H36.5L37.5 46.5L33.4 49L29.2 46.5Z', f.main),
    pair(k, 'M24.2 35.5L31.8 37L30.8 46L27 48.5L21.5 44.5Z', f.metal), pairLine(k, 'M23.8 39L31 41M22.8 42.2L30.5 44', f.metal[2], 1, 0.85),
    k.solid('M23.2 21.2Q32 17 41.4 21.2L43 27Q41.8 32.5 39.6 37H25.6Q22.8 32.5 21.4 27Z', f.metal),
    k.line('M33 21V34M23.6 29Q28.5 32.5 33 29Q38 32.5 41.5 29', f.metal[2], 1.2, 0.85), k.line('M25.3 23.2Q29 21.2 31.6 21.2M34.5 21.4Q38 21.5 40.3 23', f.metal[0], 1.1, 0.95),
  ],
  // Lastre sfaccettate attorno a un nucleo di luce, scarselle a punta
  (k, f) => [
    k.solid('M30.5 36H36L38 45L33.2 53L28.5 45Z', f.metal), k.line('M33.2 38V50', f.light, 0.9, 0.9),
    pair(k, 'M25.2 35.5L30.5 37L27 51L19.5 42.5Z', f.metal),
    k.solid('M22.5 20L32.5 17.8L42.6 20L44.3 27L39 37.5H26.4L20.2 27Z', f.metal),
    k.line('M22.5 20L28 28L20.2 27M42.6 20L38.5 28L44.3 27M28 28L26.4 37M38.5 28L39 37', f.metal[2], 1.1, 0.8), k.line('M23.5 20.8L28.4 27.6H38L41.6 20.8', f.metal[0], 0.9, 0.9),
    k.solid('M33.2 23.5L38 28.3L33.2 34.5L28.6 28.3Z', f.main, { w: 1 }), k.rune('M33.2 25.5V32.5M30.8 28.4H35.8', f.light, 1.1),
  ],
  // Scaglie sovrapposte, costole d'osso e falde a zanna
  (k, f) => [
    k.solid('M29.5 35H37L39 47L36 45.5L33.5 51L31 45.5L27.5 48Z', f.cloth),
    pair(k, 'M24.5 35.5L31 37L29.5 42L27.5 50.5L25 43L19.5 46.5Z', f.metal),
    k.solid('M22 20Q32 16.5 42.5 20L45 26L39.8 32L41 37.5H24.8L25.8 32L19.8 26Z', f.metal),
    k.line('M23 24Q25.5 27 28 24Q30.5 27 33 24Q35.5 27 38 24Q40.5 27 43 24M24.5 28Q27 31 29.5 28Q32 31 34.5 28Q37 31 40 28M27 32Q29.5 35 32 32Q34.5 35 38 32', f.metal[2], 1.1, 0.9),
    pairLine(k, 'M31.5 23.5Q25 23.5 23.8 28.5M31.5 27.5Q27 28 25.8 32', BONE[2], 2.6), pairLine(k, 'M31.5 23.5Q25 23.5 23.8 28.5M31.5 27.5Q27 28 25.8 32', BONE[0], 1.4),
    k.line('M33 21V34', f.light, 1.2, 0.95),
  ],
];

export function body(k, o) {
  const f = armorOf(o, 'warrior');
  const { b, r, metal, trim } = f;
  return join([
    BODY[b](k, f), belt(k, f),
    k.solid(b >= 2 ? 'M27 16.5H39L40.5 21.5Q33 24.5 25.8 21.5Z' : 'M28 17.5H38L39 21.5Q33 24 27 21.5Z', b >= 2 || r >= 2 ? metal : f.cloth, { w: 1 }),
    r >= 1 && k.trim(b === 1 ? 'M28.7 44.5L33.2 48L37.7 44.5' : 'M27 21.8Q33 24.5 39.5 21.8', trim, 1),
    r === 2 && pairTrim(k, 'M24.5 23L27.5 26.5', trim, 1),
    // Filigrana dall'Epico, ali sul petto sul Leggendario
    r >= 3 && pairTrim(k, 'M24.3 23.5Q28 25 27 29.5Q26.5 32.5 29.5 33', trim, 1.1),
    r === 4 && !f.set && pair(k, 'M32 27.5L22 21.5L24 25L21.5 25.8L25 28.3L24 30L32 31Z', trim, { w: 0.8, core: 0 }),
    !f.set && jewel(k, f, 33, 26.8),
    f.set && [setHang(k, f), setChest(k, f)],
  ]);
}

// Impugnato al centro, 28×32: tondo, a goccia, torre, inciso, egida cornuta
const SHIELDS = [
  'M14 5A11 11 0 1 1 13.9 5Z',
  'M14 2Q25 2.5 24.5 11Q23 22 14 31Q5 22 3.5 11Q3 2.5 14 2Z',
  'M3.5 4Q14 0 24.5 4V26.5Q14 32 3.5 26.5Z',
  'M14 1L19 5.5L26 3.5L25 17L20 21L19.5 26L14 31L8.5 26L8 21L3 17L2 3.5L9 5.5Z',
  'M14 5L19.5 3.5L26 7L23.5 13L26 19L20 23L14 31L8 23L2 19L4.5 13L2 7L8.5 3.5Z',
];
const FACE = [
  (k) => k.line('M9.5 8V24M14 6V26M18.5 8V24', WOOD[2], 0.9, 0.8),
  (k, f) => k.flat('M14 5.5V26.5Q7.5 19.5 6.5 11Q6.3 6 14 5.5Z', f.cloth[1], 0.9),
  (k, f) => [k.solid('M11.5 4.5H16.5V27.5H11.5Z', f.metal, { w: 0.8 }), k.line('M6 9.5H22M6 21H22', f.metal[2], 1.2)],
  (k, f) => [k.line('M9 5.5L14 13L19 5.5M8 21L14 13L20 21', f.metal[2], 1.4), k.rune('M14 6V10M14 16V26M6.5 8L8 14M21.5 8L20 14', f.light)],
  (k, f) => [k.solid('M8.5 9L13 13V21L14 27L15 21V13L19.5 9L18.5 18L14 23L9.5 18Z', f.metal, { w: 0.9 }), k.line('M8.8 14L11.8 15.5M19.2 14L16.2 15.5', f.light, 1.6)],
];

export function shield(k, o) {
  const f = armorOf(o, 'warrior');
  const { b, r, metal, trim } = f;
  return join([
    b === 4 && [k.solid('M7 7Q0 6 0.8 -0.5Q4 3.5 11 4Z', BONE, { w: 1 }), k.solid('M21 7Q28 6 27.2 -0.5Q24 3.5 17 4Z', BONE, { w: 1 })],
    k.solid(SHIELDS[b], metal),
    `<g transform="translate(2.8 3.2) scale(0.8)">${k.solid(SHIELDS[b], b === 0 ? WOOD : f.main, { w: 1.1 })}</g>`,
    FACE[b](k, f),
    r >= 1 && k.trim('M8 7.5Q14 5 20 7.5', trim, 1.2),
    r >= 2 && k.trim(b === 0 ? 'M5 16H23' : 'M7.5 17.5L14 23.5L20.5 17.5', trim, 1.2),
    r >= 3 && [k.solid('M3 8L4 3.5L9.5 4.5L6 6.5Z', trim, { w: 0.8 }), k.solid('M25 8L24 3.5L18.5 4.5L22 6.5Z', trim, { w: 0.8 }), k.solid('M11.5 26L14 31L16.5 26L14 27.5Z', trim, { w: 0.8 })],
    r === 4 && !f.set && [k.solid('M13 14L4.5 8.5L6 12L4 13L8 15.5L7 17.5L13 17Z', trim, { w: 0.8 }), k.solid('M15 14L23.5 8.5L22 12L24 13L20 15.5L21 17.5L15 17Z', trim, { w: 0.8 })],
    b !== 4 || r ? k.ball(14, 15, r >= 2 ? 3.4 : 2.7, r >= 1 ? trim : metal) : '',
    !f.set && jewel(k, f, 14, 15),
    f.set && setShield(k, f),
  ]);
}
