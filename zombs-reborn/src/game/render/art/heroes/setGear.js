// I segni comuni dei sette Set: emblema, orlo del mantello e pendente alla cintura. Elmi, spallacci e busti li declina ogni
// classe nei propri file (…Armor.js): qui sta solo ciò che fa riconoscere lo stesso Set addosso a eroi diversi
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { BONE, PAPER, CLASS_METAL, join } from './materials.js';
import { placed } from './forms.js';

const STEEL = CLASS_METAL.warrior[2];
const { gold: GOLD, fire: FIRE, leaf: LEAF } = MATERIALS;

const EMBLEMS = {
  ratkin_king: (k) => k.solid('M-3.5 2.5L-4 -2L-1.7 0L0 -3.2L1.7 0L4 -2L3.5 2.5Z', GOLD, { w: 0.8, core: 0 }),
  ashen: (k) => k.solid('M0 -4Q3.5 -1 3 1.5Q2.5 3.8 0 3.8Q-3 3.5 -2.8 1Q-2.5 -0.5 -1.2 0Q-1.5 -2 0 -4Z', FIRE, { w: 0.8, core: 0 }),
  sage: (k) => k.solid('M-3.8 -2.5Q-1.5 -3 0 -1.5Q1.5 -3 3.8 -2.5V2.5Q1.5 2 0 3.2Q-1.5 2 -3.8 2.5Z', PAPER, { w: 0.8, core: 0 }),
  seeker: (k) => [k.solid('M-4 0Q0 -4.5 4 0Q0 4.5 -4 0Z', BONE, { w: 0.8, core: 0 }), k.dot(0, 0, 1.3, '#0e4a3a')],
  conqueror: (k) => k.solid('M-3 3.5V-2.5H-1.5V-1.2H-0.7V-2.5H0.7V-1.2H1.5V-2.5H3V3.5Z', GOLD, { w: 0.8, core: 0 }),
  eclipse: (k) => [k.ball(0, 0, 3.5, FIRE, 0.8), k.dot(1.1, -0.9, 2.9, '#1d1145')],
  void: (k) => k.line('M0 0C1.2 -1.2 2.4 0.8 0.8 1.6C-1.6 2.4 -2.8 -0.4 -1.2 -2C0.8 -4 4 -2.4 3.6 0.4C3.2 4 -1.2 4.8 -3.2 2.8', '#e3a6f0', 1.3),
};
export const setChest = (k, f) => placed(EMBLEMS[f.set](k), 33.2, 27, 1.05);
export const setShield = (k, f, x = 14, y = 15) => placed(EMBLEMS[f.set](k), x, y, 1.6);

// Pendente sotto la cintura, attorno a (33, 43)
const HANGS = {
  ratkin_king: (k) => [k.trim('M29 38V45M37.5 38V43', STEEL, 1), k.ball(29, 46, 1.8, STEEL, 0.8), k.solid('M33 40L38 43.5L31 45Z', GOLD, { w: 0.8 }), k.dot(34, 43, 0.6, GOLD[2])],
  ashen: (k) => k.line('M30 39L32 42.5L30.5 46.5M36 39L34.5 43L36.5 47M32 42.5L34.5 43', '#ff8a1f', 1.2),
  sage: (k) => [k.solid('M30 39.5H36.5V48L33.2 46.5L30 48Z', PAPER, { w: 0.9 }), k.line('M31.5 41.8H35M31.5 43.8H35', PAPER[2], 0.7)],
  seeker: (k) => [k.solid('M33 38Q37.5 43 33 50Q28.5 43 33 38Z', LEAF, { w: 0.9 }), k.solid('M29.5 38Q31 42 27 46Q25.5 41 29.5 38Z', LEAF, { w: 0.8 }), k.solid('M36.8 38Q35.5 42 39.5 46Q41 41 36.8 38Z', LEAF, { w: 0.8 })],
  conqueror: (k) => [k.solid('M29.5 39H37V47L33.2 49.5L29.5 47Z', GOLD, { w: 0.9 }), k.line('M31.5 41V46.5M33.3 41V47.5M35.2 41V46.5', GOLD[2], 1)],
  eclipse: (k) => k.solid('M36.5 39.5Q29.5 39.5 29.8 44.5Q31 49.5 37.5 47.5Q33 46.5 33 43.5Q33 41 36.5 39.5Z', GOLD, { w: 0.9 }),
  void: (k, f) => [k.solid('M33.2 38.5L36 43.5L33.2 51L30.4 43.5Z', f.metal, { w: 0.9 }), k.line('M33.2 40V48', '#e3a6f0', 0.9)],
};
export const setHang = (k, f) => HANGS[f.set](k, f);

// Il segno sul mantello, attorno a (21, 36)
const HEMS = {
  ratkin_king: (k) => [k.solid('M17.5 33L22 32L22.5 37L18 38Z', ['#7f9fe0', '#35529c', '#172554'], { w: 0.9 }), k.solid('M22.5 39L27 38L27 42.5L23 43Z', MATERIALS.blood, { w: 0.9 }), k.line('M17 34L23 31.5M22 40.5L27.6 39', '#e9e2d2', 0.7)],
  ashen: (k) => [k.line('M16 41L18.5 36L17.5 32M23 42L25 37.5L24 33.5M28.5 41L30 37', '#ff8a1f', 1.1), k.dot(20.5, 38.5, 0.9, '#ffd27a'), k.dot(26.8, 40.5, 0.8, '#ffb35c')],
  sage: (k) => k.trim('M17.5 32.5H24.5M17 35.8H25M17 39H23', GOLD, 0.9),
  seeker: (k) => [k.solid('M20 28Q26 33 21 40Q14.5 34 20 28Z', LEAF, { w: 0.9 }), k.line('M20.2 30L20.8 38', LEAF[2], 0.8)],
  conqueror: (k) => k.solid('M18.5 26L23.5 25L22.8 41L20.5 38.5L17.5 41.5Z', GOLD, { w: 0.9 }),
  eclipse: (k) => k.solid('M24 29Q15.5 29.5 16.5 36Q19 42 26 38.5Q20.5 38.5 20 34.5Q20 31 24 29Z', GOLD, { w: 0.9 }),
  void: (k) => [k.glow(21, 36, 7, '#b553d6', 0.4), placed(EMBLEMS.void(k), 21, 35, 1.3)],
};
export const setHem = (k, f) => join([HEMS[f.set](k, f)]);
