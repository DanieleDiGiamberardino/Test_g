// Ostacoli naturali e rovine, griglia 80×80 centrata sul nodo (raggio di riferimento 32).
// I colori arrivano dal tema di zona e difficoltà
import { shade } from '../bible.js';

export function tree(k, { c1, c2 }) {
  return [
    k.cel('M34 52L33 70Q28 74 26 73L40 71L52 73Q48 72 46 68L45 52Z', ['#8a5a36', '#4a2c18']),
    // Chioma a lobi
    k.cel('M10 42Q2 30 14 23Q14 8 30 11Q40 0 52 10Q68 8 66 25Q78 33 69 45Q73 58 57 60Q48 70 36 62Q20 68 16 56Q4 52 10 42Z', [c1, shade(c1, -0.45)], { w: 3, drop: 6 }),
    k.cel('M18 34Q14 22 26 21Q30 10 42 15Q54 13 53 24Q64 30 55 38Q52 46 40 41Q28 48 25 40Q16 42 18 34Z', [c2, c1], { w: 0, drop: 4 }),
    k.line('M16 50q6 3 10-2M50 52q7 2 9-5M55 22q6 2 6 8M32 52q6 3 12-1', shade(c1, -0.55), 2),
    k.line('M24 24q3-5 8-4M38 17q5-2 9 1', shade(c2, 0.35), 2.4),
  ].join('');
}

export function stone(k, { c1, c2 }) {
  return [
    k.cel('M8 52L12 30L28 14L50 12L68 28L73 52L60 68L24 70Z', [c2, shade(c1, -0.3)], { w: 3, drop: 7 }),
    k.cel('M28 14L50 12L55 30L38 40L22 30Z', [shade(c2, 0.25), c2], { w: 1.8 }),
    k.line('M38 40L42 56L36 68M55 30L68 42M22 30L12 44', '#14141c', 1.8),
    k.cel('M54 58Q62 48 72 56L70 66L58 68Z', [c2, c1], { w: 2.4 }),
  ].join('');
}

export function column(k, { c1, c2, c3 }) {
  return [
    k.cel('M12 62H68V74H12Z', [c1, shade(c1, -0.4)], { w: 3 }),
    k.cel('M21 24L30 18L35 26L45 14L51 24L59 20V64H21Z', [c2, c1], { w: 3 }),
    k.line('M30 28V60M40 30V60M50 28V60', shade(c1, -0.45), 2.2),
    k.line('M45 14l-4 14l7 8l-5 9', '#14141c', 1.6),
    k.cel('M14 58H66V65H14Z', [c2, c1], { w: 2.4 }),
    k.path('M21 24Q28 17 30 26Q36 28 33 34Q29 30 27 38Q22 36 21 42Z', c3, 1.6),
    k.path('M12 66q8-5 14 0q-2 6-8 4z', c3, 1.4),
  ].join('');
}

export function rubble(k, { c1, c2 }) {
  return [
    k.cel('M6 46L24 36L42 42L40 62L14 66Z', [c1, shade(c1, -0.45)], { w: 3 }),
    k.cel('M36 24L58 18L72 36L64 52L40 48Z', [c2, c1], { w: 3 }),
    k.cel('M38 54L58 50L70 60L62 72L42 70Z', [c1, shade(c1, -0.45)], { w: 2.6 }),
    k.cel('M18 30L28 20L36 28L28 36Z', [c2, c1], { w: 2.2 }),
    k.line('M46 28l12 8M14 52l14 4', '#14141c', 1.6),
  ].join('');
}
