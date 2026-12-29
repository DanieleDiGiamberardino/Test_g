// Sopra le sagome: il tratto dei Veterani, il segno della difficoltà e quello del Vuoto. `p`: punti d'attacco della sagoma.
// Ogni segno sta sul suo osso (testa, spalle, petto) e ne segue la posa
import { join, taper, DARK_LEATHER } from './palette.js';
import { tone, DARK } from '../mobKit.js';

const horn = (k, x, y, s, mat) => join([
  k.solid(`M${x - 3 * s} ${y - 3}Q${x + 9 * s} ${y - 5} ${x + 10 * s} ${y - 17}Q${x + 16 * s} ${y - 2} ${x + 2 * s} ${y + 3}Z`, mat), k.line(`M${x + 5 * s} ${y - 5}L${x + 7 * s} ${y - 1.5}M${x + 8.5 * s} ${y - 8}L${x + 11.5 * s} ${y - 6}`, mat[2], 1),
]);

// `under`: si disegna dietro al pezzo
export const TRAITS = {
  horns: { on: 'head', draw: (k, p, c) => horn(k, p.head[0] - 6, p.head[1], -1, c.a) + horn(k, p.head[0] + 7, p.head[1] - 1, 1, c.a) },
  mane: { on: 'head', under: true, draw: (k, p, c) => {
    const [x, y] = p.head;
    return join([k.solid(`M${x + 2} ${y - 8}L${x - 9} ${y - 16}L${x - 9} ${y - 9}L${x - 21} ${y - 11}L${x - 16} ${y - 3}L${x - 27} ${y + 2}L${x - 17} ${y + 5}L${x - 24} ${y + 14}L${x - 12} ${y + 12}L${x - 13} ${y + 21}L${x - 2} ${y + 12}Z`, c.a), k.line(`M${x - 7} ${y - 6}L${x - 16} ${y - 8}M${x - 9} ${y + 2}L${x - 21} ${y + 2.5}M${x - 8} ${y + 8}L${x - 18} ${y + 11}`, c.a[2], 1, 0.7)]);
  } },
  spikes: { on: 'pads', draw: (k, p, c) => p.shoulders.map(([x, y], i) => {
    const s = i ? 1 : -1;
    return join([k.solid(taper(x, y, x + 5 * s, y - 13, 3, 0.4), c.a), k.solid(taper(x + 4 * s, y + 1, x + 14 * s, y - 6, 2.6, 0.4), c.a), k.solid(taper(x - 4 * s, y - 1, x - 3 * s, y - 9, 2.2, 0.4), c.a, { w: 0.8 })]);
  }).join('') },
  // Truppe da campo: stendardo corto sulla schiena, dietro a tutto. `p.standard`: piede e punta dell'asta
  standard: { on: 'cape', under: true, draw: (k, p, c) => {
    const [x, y, tx, ty] = p.standard;
    const cloth = c.isVoid ? ['#8f86f0', '#3f36a3', '#17124a'] : ['#c9638c', '#7c1d49', '#330819'];
    return join([
      k.solid(taper(x, y, tx, ty, 1.2, 1), DARK_LEATHER), k.solid(taper(tx - 4.5, ty + 3.4, tx + 4.5, ty + 1.4, 0.9, 0.9), c.gold, { w: 0.7 }),
      k.solid(`M${tx - 5} ${ty + 4}L${tx + 5} ${ty + 2}L${tx + 5.5} ${ty + 19}L${tx + 2} ${ty + 16}L${tx} ${ty + 21.5}L${tx - 2.500} ${ty + 17}L${tx - 5.5} ${ty + 19.5}Z`, cloth),
      k.trim(`M${tx - 3.5} ${ty + 8}L${tx} ${ty + 11.500}L${tx + 3.5} ${ty + 7}M${tx - 3.5} ${ty + 12}L${tx} ${ty + 15.500}L${tx + 3.500} ${ty + 11}`, c.gold, 0.9),
      k.solid(`M${tx} ${ty - 5}L${tx + 2.200} ${ty}L${tx} ${ty + 2.500}L${tx - 2.200} ${ty}Z`, c.gold, { w: 0.7 }),
    ]);
  } },
  flame: { on: 'head', under: true, draw: (k, p) => {
    const [x, y] = p.head;
    const fire = ['#fff0b8', '#ff8f2a', '#a8330a'];
    return join([k.glow(x - 5, y - 8, 17, '#ff8a1f', 0.6), k.solid(`M${x + 6} ${y - 2}Q${x + 8} ${y - 11} ${x + 2} ${y - 17}Q${x + 1} ${y - 11} ${x - 3} ${y - 13}Q${x - 5} ${y - 20} ${x - 12} ${y - 23}Q${x - 9} ${y - 14} ${x - 14} ${y - 12}Q${x - 18} ${y - 14} ${x - 20} ${y - 13}Q${x - 14} ${y - 6} ${x - 15} ${y + 3}Q${x - 8} ${y + 9} ${x + 6} ${y - 2}Z`, fire)]);
  } },
};

const BRONZE = ['#ffe0ab', '#b97a35', '#58300f'];
const CRIMSON = ['#ff8ba6', '#b3123a', '#4a0418'];
const INDIGO = tone('#4f46e5');

// `pads`: spalle; `mark`: petto e schiena
export const TIERS = {
  heroic: {
    // Reduci: spallacci di bronzo e fascia di guerra
    pads: (k, p) => p.shoulders.map(([x, y], i) => {
      const s = i ? 1 : -1;
      return join([k.solid(`M${x - 6.5} ${y + 2}Q${x - 6} ${y - 7} ${x} ${y - 6.5}Q${x + 7} ${y - 6} ${x + 6.5} ${y + 3}Q${x} ${y + 6} ${x - 6.5} ${y + 2}Z`, BRONZE), k.line(`M${x - 5} ${y - 0.5}Q${x} ${y + 2.5} ${x + 5.5} ${y}`, BRONZE[2], 1), k.ball(x + s, y - 3, 1.4, BRONZE, 0.7)]);
    }).join(''),
    mark: (k, p) => {
      const [x, y] = p.chest;
      return join([k.line(`M${x - 6} ${y - 5}L${x + 4} ${y + 5}M${x - 2} ${y - 6}L${x + 7} ${y + 3}`, '#2c0709', 2.4, 0.7), k.line(`M${x - 6} ${y - 5}L${x + 4} ${y + 5}M${x - 2} ${y - 6}L${x + 7} ${y + 3}`, '#a63a34', 1.2)]);
    },
  },
  nightmare: {
    // Corruzione cremisi: spine sulla schiena e vene accese
    pads: (k, p) => p.shoulders.map(([x, y]) => join([k.solid(taper(x - 3, y, x - 5, y - 11, 2.2, 0.4), CRIMSON), k.solid(taper(x + 2, y, x + 3, y - 14, 2.6, 0.4), CRIMSON)])).join(''),
    mark: (k, p) => {
      const [x, y] = p.chest;
      const [bx, by] = p.back;
      return join([
        [[0, -9, 11], [-1, 0, 13], [1, 9, 10]].map(([dx, dy, l]) => k.solid(taper(bx + dx, by + dy, bx + dx - l, by + dy - 5, 2.6, 0.4), CRIMSON)),
        k.glow(x, y, 13, '#f43f5e', 0.45), k.vein(`M${x} ${y - 8}L${x - 3} ${y - 2}L${x + 2} ${y + 2}L${x - 2} ${y + 9}M${x - 3} ${y - 2}L${x - 9} ${y - 4}M${x + 2} ${y + 2}L${x + 8} ${y + 1}`, '#ff5c86', 1.2),
      ]);
    },
  },
  torment: {
    // Fratture del Vuoto: crepe d'oro in un solco indaco, schegge sospese
    pads: (k, p) => [[p.shoulders[0][0] - 9, p.shoulders[0][1] - 11], [p.shoulders[1][0] + 10, p.shoulders[1][1] - 10], [p.shoulders[0][0] - 12, p.shoulders[0][1] + 5]].map(([x, y]) => join([
      k.glow(x, y, 7, '#818cf8', 0.6), k.solid(`M${x} ${y - 6}L${x + 3.4} ${y - 0.5}L${x} ${y + 5.5}L${x - 3.4} ${y - 0.5}Z`, INDIGO, { w: 0.8 }), k.flat(`M${x} ${y - 4}L${x + 1} ${y - 0.5}L${x} ${y + 3}L${x - 1} ${y - 0.5}Z`, '#fde08a'),
    ])).join(''),
    mark: (k, p) => {
      const [x, y] = p.chest;
      const crack = `M${x - 3} ${y - 10}L${x + 2} ${y - 4}L${x - 4} ${y + 1}L${x + 3} ${y + 5}L${x} ${y + 12}M${x + 2} ${y - 4}L${x + 9} ${y - 7}M${x - 4} ${y + 1}L${x - 11} ${y + 2}`;
      return join([k.glow(x, y, 17, '#6366f1', 0.5), k.line(crack, DARK, 4.2, 0.85), k.line(crack, '#4338ca', 2.8), k.line(crack, '#fde08a', 1.2)]);
    },
  },
};
