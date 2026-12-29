// Segni di stato dei Boss, disegnati attorno al proprio perno e agganciati dal renderer (BossSigns.js)
import { round } from '../mobKit.js';
import { join, taper } from '../foes/palette.js';

const FIRE = ['#fff0b4', '#ff9a34', '#a13a0c'];
const tongue = (x, y, h) => `M${x - h * 0.3} ${y}Q${x - h * 0.5} ${y - h * 0.45} ${x - h * 0.05} ${y - h}Q${x + h * 0.02} ${y - h * 0.55} ${x + h * 0.32} ${y - h * 0.65}Q${x + h * 0.45} ${y - h * 0.2} ${x + h * 0.2} ${y}Z`;

export const BOSS_SIGNS = {
  // Frenesia: corona di fiamme basse dietro le spalle
  rage: (k) => join([
    k.glow(0, -4, 27, '#ff8a2a', 0.5), ...[[-17, 3, 11], [-10, -3, 15], [0, -6, 17], [10, -3, 14], [17, 3, 11]].map(([x, y, h]) => k.solid(tongue(x, y, h), FIRE, { w: 0.8 })),
  ]),
  // Una brace che sale
  ember: (k) => join([k.glow(0, 0, 3.4, '#ff9a34', 0.8), k.solid('M0 -2.200L1.300 0L0 2.200L-1.300 0Z', FIRE, { w: 0.5, rim: 0, core: 0 })]),
  // Rigenerazione: filamento di linfa che rientra nel petto, con la goccia in testa
  thread: (k) => join([
    k.glow(-9, 0, 7, '#6ee7a8', 0.5), k.line('M-24 -5Q-16 4 -9 0', '#0d3b27', 2, 0.6), k.line('M-24 -5Q-16 4 -9 0', '#86f0b6', 0.9), k.solid(taper(-12, 0.4, -6, -0.200, 1.500, 0.5), ['#f0fff6', '#6ee7a8', '#1b7a4b'], { w: 0.6, rim: 0, core: 0 }),
  ]),
  // Cuore della cura
  heart: (k) => join([k.glow(0, 0, 14, '#4ade80', 0.4), k.flat(round(0, 0, 1.6), '#dcffe9', 0.9)]),
};
