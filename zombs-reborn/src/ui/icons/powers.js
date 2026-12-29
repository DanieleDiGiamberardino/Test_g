// I sedici Poteri Leggendari: un sigillo ciascuno, centrato in (0, 0) e largo circa 16. Va nell'angolo dell'icona e nella card
import { MATERIALS } from './metals.js';
import { gearKit as k } from './gearKit.js';

const { fire, steel, gold, ice, arcane, holy, leaf, bone, blood } = MATERIALS;
const s = (d, mat, w = 1) => k.solid(d, mat, { w });
const FLAME = 'M0 -8Q6 -2.5 5.5 2.5Q4.5 7.5 0 7.5Q-5 7 -5 2Q-4.5 -1.5 -2.2 -0.5Q-3 -4.5 0 -8Z';
const ARROW = 'M-7 5.5L3 -4.5L1 -6.5L7.5 -7.5L6.5 -1L4.5 -3L-5.5 7Z';

export const POWER_SIGILS = {
  // Guerriero
  emberTrail: [k.line('M-8 6H3M-8 2.5H-3', '#ffb35c', 1.6), `<g transform="translate(2.5 0)">${s(FLAME, fire)}</g>`],
  counterWave: [s('M-7 -6L-1.5 -7.5L1 -6V4.5L-3 8L-7 4.5Z', steel), k.line('M3.5 -5Q7 0 3.5 5M6 -7.5Q11 0 6 7.5', '#ffd27a', 1.6)],
  lastSpin: [k.line('M6 -4.5A7.5 7.5 0 1 0 7.5 1.5', '#cfd8e6', 2.2), s('M2.5 -8L8.5 -6.5L5.5 -1Z', steel), s('M-3 0L0 -3L3 0L0 3Z', blood)],
  longCry: [s('M-8 -2.5H-4L3 -7.5V7.5L-4 2.5H-8Z', gold), k.line('M5.5 -3Q7.5 0 5.5 3M7.5 -6Q11 0 7.5 6', '#ffe9a3', 1.5)],
  // Mago
  frozenChain: [s('M-8 -3H-2V3H-8ZM2 -3H8V3H2Z', ice), k.line('M-4 0H4M0 -8V-4M0 8V4M-2.5 -6L0 -4L2.5 -6M-2.5 6L0 4L2.5 6', '#e7fbff', 1.5)],
  arcaneEmbers: [s('M0 -8L3 -3L8 0L3 3L0 8L-3 3L-8 0L-3 -3Z', arcane), k.dot(0, 0, 2.2, '#ffb35c'), k.dot(6, 6, 1.4, '#ff8a1f'), k.dot(-6, 6, 1.2, '#ff8a1f')],
  waveEcho: [k.line('M-7 5Q-7 -6 0 -7.5Q7 -6 7 5', '#8a4fd6', 1.6), k.line('M-4.5 5.5Q-4.5 -2.5 0 -3.5Q4.5 -2.5 4.5 5.5', '#c99bff', 1.8), k.dot(0, 4, 2.4, '#f6e3ff')],
  barrierBurst: [s('M0 -7.5L6.5 -4V2.5Q5 6.5 0 8Q-5 6.5 -6.5 2.5V-4Z', arcane), k.line('M0 -5L-1.5 -1L2 0.5L0 5.5', '#ffffff', 1.5)],
  // Arciere
  markRain: [s('M-6 -8L-3.5 -8L-3 1H-1L-4.7 6.5L-8.5 1H-6.5ZM3.5 -5.5L6 -5.5L6.5 3H8.5L4.7 8L1 3H3Z', leaf), k.line('M0 -8V-3', '#fdf6e3', 1.4)],
  splitPoint: [s('M0 -8.5L6 3L0 0.5L-6 3Z', steel), k.line('M0 1V8M-6 6.5L-2 3.5M6 6.5L2 3.5', '#c9f2a4', 1.6)],
  leapTrap: [k.line('M-8 4A8 8 0 0 1 8 4', '#cbbd9a', 1.8), s('M-8 4L-5.5 -1L-3 4L0 -2L3 4L5.5 -1L8 4L7 7.5H-7Z', bone)],
  fullQuiver: [k.line('M-4 -1L-6 -8M0 -1V-8.5M4 -1L6 -8', '#fdf6e3', 1.8), s('M-6 -2.5H6L4 8H-4Z', leaf)],
  // Chierico
  mercyHammer: [s('M-1.3 -1H1.3V8.5H-1.3Z', bone), s('M-7 -7.5H7V0H-7Z', holy), k.line('M0 -6.2V-1.3M-2.5 -3.7H2.5', '#c9423a', 1.7)],
  holyBolt: [s('M2 -8.5L-6 1H-1L-3 8.5L6 -2H1Z', holy)],
  healingTide: [k.line('M-8 6Q-5.5 3 -2.7 6T2.7 6T8 6', '#7ff0c0', 1.8), s('M-1.8 -8H1.8V-4.3H5.5V-0.7H1.8V3H-1.8V-0.7H-5.5V-4.3H-1.8Z', leaf)],
  grace: [s('M-1 5Q-9 4 -8.5 -6Q-3 -5.5 -1 1ZM1 5Q9 4 8.5 -6Q3 -5.5 1 1Z', holy), k.dot(0, -5.5, 2.2, '#fffdf0')],
};

const drawn = (id) => POWER_SIGILS[id].join('');

// Medaglione nell'angolo in basso a destra: come quello dei Set, che però non hanno Poteri
export const powerBadge = (id) => (POWER_SIGILS[id]
  ? `<circle cx="50" cy="50" r="12" fill="#120c06" stroke="#f59e0b" stroke-width="2"/><g transform="translate(50 50)">${drawn(id)}</g>` : '');
export const powerIcon = (id) => (POWER_SIGILS[id]
  ? `<svg class="art" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="29" fill="#120c06" stroke="#f59e0b" stroke-width="4"/><g transform="translate(32 32) scale(2.4)">${drawn(id)}</g></svg>` : '');
