// Chierico: paramenti sacri con la croce ben in vista e placche reliquiario ai fianchi. La rarità dora il tabarro.
// Qui paramento e reliquiario in mano; il resto in clericArmor.js
import { armorOf, LEATHER, DARK_LEATHER, PAPER, WOOD, join } from './materials.js';
import { belt, cross, jewel, pair, pairLine, pairTrim } from './forms.js';
import { setChest, setHang, setShield } from './setGear.js';

const TUNIC = 'M25.8 33H39.5L42 48.5Q33 51 22.8 48.5Z';
const TORSO = 'M25 21.5Q32 18.5 40 21.5L41 27.5L39 35H26L23.5 27.5Z';
// Il tabarro centrale: più largo, più lungo e più lavorato con la fascia
const TABARD = [
  'M29.5 30H37L37.6 45L33.3 47L29 45Z', 'M28.5 20.5Q33.2 22.5 38 20.5L38.8 49L33.4 52.5L27.8 49Z', 'M28 20Q33.2 22.5 38.5 20L40 51.5H26.8Z',
  'M28.2 20Q33.2 22.5 38.3 20L40.5 48L37 55L33.4 50.5L29.8 55L26.2 48Z', 'M27.8 20Q33.2 22.5 38.7 20L41.5 50L38 48.5L37 56.5L33.4 52.5L29.8 56.5L29 48.5L25 50Z',
];

const BODY = [
  // Saio di lana col cordone e la croce di legno
  (k, f) => {
    const wool = ['#e0cfae', '#ab936c', '#5f4d33'];
    return [k.solid('M25.8 33H39.5L43 51.5Q33 54 21.5 51.5Z', wool), pairLine(k, 'M28 37Q26 45 25 51', wool[2], 1, 0.7), k.solid(TORSO, wool), k.solid(TABARD[0], f.cloth), k.line('M26 34.5Q32.5 37 39.2 34.5M29.5 36L28.5 46M31 36L30.5 44', PAPER[0], 1.6), k.flat(cross(33.3, 26.5, 3.2), WOOD[2]), k.flat(cross(33.3, 26.3, 2.4), WOOD[0])];
  },
  // Tunica bianca su maglia
  (k, f) => [k.solid(TUNIC, f.main), k.solid('M24 44.5L42 44.5L42.6 48.8Q33 51.4 22.4 48.8Z', f.metal, { w: 1 }), k.solid(TORSO, f.metal), k.line('M24.5 25Q26.5 27 28.5 25.5M24.5 28.5Q26.5 30.5 28.5 29M38 25.5Q39.5 27 41 25M38 29Q39.5 30.5 40.5 28.5', f.metal[2], 0.9, 0.8), k.solid(TABARD[1], f.cloth)],
  // Corazza d'acciaio sotto la stola larga, cosciali a scudo
  (k, f) => [k.solid(TUNIC, f.main), pair(k, 'M23.5 35L28.5 36L28 44L24.8 48L20.8 43Z', f.metal), pairLine(k, 'M24.8 38V44.5M22.8 40.5H27', f.trim[1], 1), k.solid('M24 21Q32 17.5 41 21L42 28L39.5 36H25.5L22.8 28Z', f.metal), k.solid(TABARD[2], f.main), pair(k, 'M27.8 20.3L30.6 21.4L29.8 51.5H26.8Z', f.cloth, { w: 0.9 })],
  // Perla intarsiata: due teche di luce ai fianchi
  (k, f) => [k.solid(TUNIC, f.main), pair(k, 'M22 35L28.5 34.5V46L25 50.5L20.5 46Z', f.metal), pair(k, 'M23 37.5Q24.8 35 26.6 37.5V43.5H22.8Z', [f.light, '#d69a2c', '#6b430f'], { w: 0.8, core: 0 }), k.solid('M23.5 20.5Q32 17 41.5 20.5L43 28L39.5 36.5H25.5L22 28Z', f.metal), pairLine(k, 'M24 24.5Q26 28 25.5 33', f.metal[2], 1), k.solid(TABARD[3], f.cloth)],
  // Oro antico a penne sovrapposte
  (k, f) => [k.solid(TUNIC, f.main), pair(k, 'M22.5 34.5L29 35L28 42L25.8 40.8L25 47L22.4 44.5L19.5 50L19 41Z', f.metal), k.solid('M23 20Q32 16.5 42 20L44 27.5L40 36.8H25L21 27.5Z', f.metal), pairLine(k, 'M23.5 23.5Q26 25.5 28 23.5M23 27Q25.5 29.5 28 27.5M24.5 31Q26.5 33 28 31.5', f.metal[2], 1.1), k.solid(TABARD[4], ['#fff6dc', '#e2cfa0', '#8b7146'])],
];

// Raggi attorno alla croce: solo i gradi alti
const rays = (k, x, y, r, mat) => k.trim([0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos(a * Math.PI / 180); const s = Math.sin(a * Math.PI / 180); return `M${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}L${(x + c * (r + 2.2)).toFixed(1)} ${(y + s * (r + 2.2)).toFixed(1)}`; }).join(''), mat, 0.8);

export function body(k, o) {
  const f = armorOf(o, 'cleric');
  const { b, r, trim } = f;
  const low = [41.5, 42, 43, 42.5, 43][b];
  const mark = b === 0 || b === 2 || b === 4 ? f.cloth[1] : PAPER[0];
  return join([
    BODY[b](k, f),
    r >= 1 && pairTrim(k, b === 0 ? 'M29.6 38L29.4 44.8L33.3 46.4' : 'M29.3 38L28.4 48.5L33.3 50.8', trim, r >= 3 ? 1.3 : 0.9),
    f.set ? '' : [k.flat(cross(33.3, low, 4.1), r >= 1 ? trim[2] : f.cloth[2], 0.9), k.flat(cross(33.3, low - 0.2, 3.4), r >= 1 ? trim[1] : mark)],
    r >= 3 && !f.set && k.ring(33.3, low + 0.3, 4.3, 4.3, trim, 0.8), r === 4 && !f.set && rays(k, 33.3, low + 0.3, 5, trim),
    belt(k, f, 33.2),
    // Sigilli di preghiera, poi la teca appesa alla catena
    r >= 2 && [k.solid('M38 36L41.5 35.5L42 44L40.2 42.8L38.6 44.4Z', PAPER, { w: 0.8 }), k.ball(39.6, 36, 1.5, ['#ff9a8a', '#b03a34', '#5c0d12'], 0.7)],
    r >= 3 && [k.trim('M27 36Q26 39 27 41', trim, 0.7), k.solid('M24.5 41L27 39L29.5 41V46H24.5Z', trim, { w: 0.9 }), k.gem(27, 43.4, 1.4, f.gem)],
    k.solid(b >= 3 ? 'M27 16Q33 19.5 39.2 16L40 21.5Q33 25 26.2 21.5Z' : 'M28 17.8Q33 20.5 38 17.8L39 21.5Q33 24.5 27 21.5Z', b >= 3 ? f.metal : f.main, { w: 1 }),
    r === 4 && !f.set && k.trim('M26.5 21.8L33.3 31L40 21.8', trim, 1.3),
    f.set ? [setHang(k, f), setChest(k, f)] : b > 0 && jewel(k, f, 33.3, 28, 1.05),
  ]);
}

// In mano, 28×32: libro di legno, tomo borchiato, tomo incatenato, scudo reliquiario, scudo alato
const TOME = 'M5 7L20 5.5L22.5 25L7 27.5Z';
const pages = (k) => [k.solid('M8 9L23 7.5L25 26L10.5 28.5Z', PAPER, { w: 1 }), k.line('M23.2 11L24.6 24.5', PAPER[2], 0.7, 0.8)];
const OFFS = [
  (k, f) => [k.solid('M9 9.5L22 8.5L23.5 24L11 26Z', PAPER, { w: 1 }), k.solid('M7 8L19.5 7L21.5 23L9 25Z', WOOD), k.line('M11 9V23.5M15.5 8.5L16.5 22.5', WOOD[2], 0.8, 0.6), k.flat(cross(14, 14.8, 3.6), f.trim[2])],
  (k, f) => [pages(k), k.solid(TOME, f.cloth), k.solid('M19.5 12L24.5 11.5L25 15L20 15.5Z', f.metal, { w: 0.8 }), k.flat(cross(13.4, 14.6, 4.2), f.metal[0])],
  (k, f) => [k.trim('M20 6Q27 1 26 9Q25 14 27 20', f.metal, 1.2), pages(k), k.solid(TOME, f.main), [['M4.5 6.5L10 6L5.2 12Z'], ['M20.3 5.2L20.8 11L15.5 5.8Z'], ['M22.8 25.4L17 26.2L22 19.8Z'], ['M6.7 27.8L6 21.8L12 27Z']].map(([d]) => k.solid(d, f.metal, { w: 0.8 })), k.flat(cross(13.4, 14.6, 4.6), f.cloth[1])],
  (k, f) => [k.solid('M14 1Q18 5 25 4.5V16Q23.5 25.5 14 31Q4.5 25.5 3 16V4.5Q10 5 14 1Z', f.metal), k.solid('M14 5Q17.5 8 21.5 7.8V15.5Q20.5 22.5 14 26.8Q7.5 22.5 6.5 15.5V7.8Q10.5 8 14 5Z', f.cloth, { w: 1 }), k.glow(14, 15, 9, f.light, 0.5), k.solid('M9.8 21V12.5Q14 6.5 18.2 12.5V21Z', [f.light, '#e0a63a', '#6b430f'], { w: 1 }), k.flat(cross(14, 15, 3.8), PAPER[0])],
  (k, f) => [k.solid('M9 11Q3.5 9 0.5 1Q8 2 13 7Z', PAPER), k.solid('M19 11Q24.5 9 27.5 1Q20 2 15 7Z', PAPER), k.solid('M7 15Q2 14 0.5 8Q6 8.5 11 12ZM21 15Q26 14 27.5 8Q22 8.5 17 12Z', PAPER, { w: 0.9 }), k.solid('M14 3L20 7L24.5 12.5Q24 24 14 31.5Q4 24 3.5 12.5L8 7Z', f.metal), k.solid('M14 7L19 11L21 14.5Q20 22 14 27.5Q8 22 7 14.5L9 11Z', f.cloth, { w: 1 }), k.trim('M14 9V24M9 14.5H19', f.metal, 2)],
];

export function tome(k, o) {
  const f = armorOf(o, 'cleric');
  const { b, r, trim } = f;
  const y = b >= 3 ? 14.8 : 14.8;
  const x = b >= 3 ? 14 : 13.4;
  return join([
    OFFS[b](k, f),
    r >= 1 && k.trim(b >= 3 ? 'M7.5 8.6Q11.5 8.6 14 6Q16.5 8.6 20.5 8.6' : b === 0 ? 'M8.3 9L18.6 8.2' : 'M6.5 8.3L18.8 7.1L21 23.7L8.3 25.7Z', trim, 1),
    r >= 3 && k.ring(x, y, 5.6, 5.6, trim, 0.9), r === 4 && !f.set && rays(k, x, y, 6.2, trim),
    f.set ? setShield(k, f, x, y) : jewel(k, f, x, y),
  ]);
}
