// Pezzi con una sagoma solo da icona, 64×64: anello, Reliquia e arma in diagonale. Pantaloni e stivali in legwear.js.
// Stesso linguaggio del gear indossato: `f` viene da materials.js
import { BONE, LEATHER, WOOD } from '../../game/render/art/heroes/materials.js';
import { drawWeapon } from '../../game/render/art/heroManifest.js';
import { gearKit as k } from './gearKit.js';
import { boots, join, pants } from './legwear.js';

// Fascia dell'anello: legno e spago, ferro inciso, doppia treccia, segmenti runici, drago che si morde la coda
const BANDS = [
  () => [k.ring(32, 43, 13.5, 13.5, WOOD, 5.5), k.line('M19 48L24.5 45.5M20.5 51.5L26 48.5M45 48L39.5 45.5', LEATHER[0], 2.2)],
  ({ metal }) => [k.solid('M32 27A16 16 0 1 0 32.1 27ZM32 34A9.5 9.5 0 1 1 31.9 34Z', metal, { w: 1.8 }), k.line('M18.5 47L23 45M22 54L25.5 50.5M32 58.5V53.5M42 54L38.5 50.5M45.5 47L41 45', metal[2], 1.8)],
  ({ metal }) => [k.ring(32, 41, 15.5, 13, metal, 4), k.ring(32, 45.5, 13.5, 13, metal, 4), k.line('M19 47L23.5 38M45 47L40.5 38M29 58L35 52.5', metal[2], 1.5)],
  ({ metal, light }) => [k.ring(32, 43, 12, 12, [light, light, metal[1]], 1.6), ['M15.5 36L22 31L25.5 36L21 40L20.5 45L14.5 45Z', 'M48.5 36L42 31L38.5 36L43 40L43.5 45L49.5 45Z', 'M15 48L21 48L25.5 53.5L22.5 59Q16 55 15 48Z', 'M49 48L43 48L38.5 53.5L41.5 59Q48 55 49 48Z', 'M25.5 60.5L28 54.5H36L38.5 60.5Q32 63.5 25.5 60.5Z'].map((d) => k.solid(d, metal, { w: 1.5 }))],
  ({ metal, light }) => [
    k.solid('M39 30Q51 35 49 48Q45 61 31 60.5Q16 59 15.5 45Q16 35 24 30L27.5 35.5Q22 39 22.5 45Q23.5 53.5 32 53.5Q41 53.5 42.5 45Q43 39 36 36.5Z', metal, { w: 1.8 }), k.line('M46 38Q43 41 48.5 43M45.5 47Q42 48 46.5 52M37 54Q37 57 40 58.5M26 53.5Q24.5 57 26.5 60M22 47Q19 47.5 16.5 50', metal[2], 1.5),
    k.solid('M17 38L7 33L15 45ZM47 37L58 31L50 45Z', BONE, { w: 1.5 }), k.dot(22.5, 34.5, 1.6, light),
  ],
];
// Castone: sigillo piatto, cabochon, quadro con griffe, rombo alto, corona a tre pietre
const SETTINGS = [
  ({ metal, trim }) => [k.solid('M24 21H40L38 32H26Z', metal, { w: 1.8 }), k.line('M28.5 26.5H35.5', trim[2], 2)],
  ({ trim, gem }) => [k.solid('M22 25L42 25L37.5 33H26.5Z', trim, { w: 1.7 }), k.ball(32, 21, 7, gem, 1.6)],
  ({ trim, gem }) => [k.solid('M20 28L23 11H41L44 28L37.5 34H26.5Z', trim, { w: 1.7 }), k.solid('M25 13.5H39V27L32 30.5L25 27Z', gem, { w: 1.6 }), k.flat('M26.5 15H32V27.5L26.5 25.5Z', gem[0], 0.6)],
  ({ trim, gem }) => [k.solid('M16 13L23 21L21 9L28 25H36L43 9L41 21L48 13L43 30L37 34H27L21 30Z', trim, { w: 1.6 }), k.gem(32, 16.5, 10, gem)],
  ({ trim, gem }) => [k.solid('M12 12L19 19L20 5L27 15H37L44 5L45 19L52 12L46 29L38 34.5H26L18 29Z', trim, { w: 1.7 }), k.gem(20.5, 24, 4.6, gem), k.gem(43.5, 24, 4.6, gem), k.gem(32, 15, 9.8, gem), k.trim('M26 31.5H38', trim, 1.6)],
];
// Il medesimo anello racconta la classe solo nel metallo
const ring = (f) => join([BANDS[f.b](f), `<g transform="translate(0 ${f.r >= 3 ? 1.5 : 0})">${join([SETTINGS[f.r](f)])}</g>`, f.r >= 1 && k.dot(29, [0, 18, 17, 13, 11][f.r], 1.5, '#ffffff', 0.9)]);

const relic = ({ metal, trim, gem }) => join([
  k.solid('M32 4C40 4 44 10 42 16H22C20 10 24 4 32 4Z', trim, { w: 1.7 }),
  k.solid('M32 13L54 30L46 54L32 61L18 54L10 30Z', metal, { w: 2.2 }),
  k.solid('M32 24L43 34L32 50L21 34Z', gem, { w: 1.7 }),
  k.flat('M16 30L30 18C24 26 20 32 20 44Z', '#fff', 0.4),
]);

export const GEAR_SHAPES = { pants, boots, ring, relic };

// Arma in diagonale, punta in alto a destra
export function weaponShape(classId, opts, [w, h]) {
  const scale = (86 / (Math.max(w, h) + Math.min(w, h) * 0.45)).toFixed(3);
  return `<g transform="translate(32 32) rotate(-45) scale(${scale}) translate(${-w / 2} ${-h / 2})">${drawWeapon(k, classId, opts)}</g>`;
}
