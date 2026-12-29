// I Destrieri di Aldemara, rivolti a destra: corpo con sella, coda, testa e zampe in due segmenti che il renderer ripete.
// Ogni pezzo si disegna attorno al proprio perno (0, 0): il corpo da terra sotto la sella, gli altri dalla giuntura
import { MOUNTS } from '../../../data/mounts.js';
import { shade } from './bible.js';
import { boxOf, mobDoc, tone, GOLD, STEEL, IRON } from './mobKit.js';
import { LEATHER, DARK_LEATHER } from './heroes/materials.js';

const join = (list) => list.flat(9).filter(Boolean).join('');
// Bardatura: metallo dei finimenti, zoccoli e la luce dei due destrieri incantati
const LOOK = {
  lightshire: { metal: GOLD, hoof: ['#8a7460', '#463629', '#1f1610'], leather: LEATHER },
  dune: { metal: GOLD, hoof: ['#6e5a48', '#33261c', '#150e09'], leather: DARK_LEATHER },
  frost: { metal: STEEL, hoof: ['#d8f4ff', '#6fb4d6', '#22536f'], leather: ['#7c8ca4', '#445066', '#1c2433'], light: '#7dd3fc' },
  obsidian: { metal: IRON, hoof: ['#ffb26b', '#a33c10', '#35100a'], leather: ['#5d4450', '#2f1f29', '#120a10'], light: '#fb923c' },
};
export const mountStyle = (m) => ({ ...LOOK[m.id], id: m.id, coat: [shade(m.coat[0], 0.32), m.coat[0], shade(m.coat[1], -0.2)], far: [m.coat[0], m.coat[1], shade(m.coat[1], -0.5)].map((c) => shade(c, -0.12)), mane: tone(m.mane), cloth: tone(m.cloth, 0.3) });

function body(k, s) {
  return join([
    s.light && k.glow(0, -18, 27, s.light, 0.35),
    k.solid('M-25 -25C-25 -34 -15 -34.500 -4 -31.500C6 -34 15 -36 21 -30C26 -24 24 -15 17 -12C8 -9.500 -4 -8.500 -12 -11C-21 -11 -25 -17 -25 -25Z', s.coat),
    k.line('M16 -27Q20 -21 16 -15M-19 -28Q-14 -22 -17 -15M-8 -12.500Q2 -10.500 9 -12.500', s.coat[2], 1.200, 0.5),
    s.id === 'obsidian' && k.vein('M-22 -24L-18 -20L-19 -15M19 -28L17 -22L20 -18M-15 -13L-10 -15', s.light, 0.9),
    s.id === 'frost' && k.line('M-23 -22L-18 -25M-22 -18L-17 -20M20 -18L16 -20', '#ffffff', 1, 0.9),
    // Gualdrappa a punte, sottopancia e pettorale
    k.solid('M-13 -33Q-1 -30 12 -34L15 -17L10.500 -19L6.500 -11.500L1.500 -16.500L-3 -11.500L-7.500 -17.500L-12 -13L-16 -16.500Z', s.cloth), k.trim('M14.500 -18L10.500 -20.500L6.500 -13L1.500 -18L-3 -13L-7.500 -19L-12 -14.500L-15.500 -18', s.metal, 1.100),
    k.trim('M12.500 -26Q19 -22 24 -23', s.leather, 1.900), k.ball(19, -23, 2.200, s.metal, 0.8), k.trim('M-14 -27Q-20 -26 -24.500 -28', s.leather, 1.600),
    k.gem(-10, -22, 2, s.metal), k.gem(10, -23, 2, s.metal),
    // Sella con arcioni alti, dove siede la posa in sella degli eroi
    k.solid('M-11 -30Q-13 -39 -8 -38.500Q-5 -33.500 0 -33.500Q5 -33.500 7.500 -38Q12 -38.500 10.500 -30.500Q0 -26.500 -11 -30Z', s.leather), k.trim('M-10.500 -36.500Q-8.500 -39 -7 -36M6.500 -35.500Q8 -38.500 10.500 -36.500', s.metal, 1), k.line('M-8 -30.500Q0 -28.500 8 -31', s.leather[0], 0.9, 0.8),
  ]);
}

function tail(k, s) {
  const flame = s.id === 'obsidian';
  return join([
    flame && k.glow(-6, 9, 15, s.light, 0.4),
    k.solid(flame ? 'M4 -2C-7 -5 -13 3 -11 11L-17 16L-11 17L-13 25L-6 20L-4 26L-1 17C0 10 2 6 5 4Z' : 'M4 -2C-7 -5 -13 4 -11 13Q-11 19 -15 23Q-9 23 -7 20Q-6 24 -8 27Q-1 23 0 14C0 9 2 6 5 4Z', s.mane),
    k.line('M-1 1Q-8 4 -7 14M2 3Q-3 9 -4 18', s.mane[2], 1, 0.7), k.line('M-3 -0.500Q-10 3 -9 12', s.mane[0], 0.9, 0.7), k.trim('M1 -2.500L2.500 4', s.metal, 1.300),
  ]);
}

function head(k, s) {
  const flame = s.id === 'obsidian';
  return join([
    flame && k.glow(-2, -14, 17, s.light, 0.4),
    k.solid('M6.500 -22L8 -33L13.500 -24Z', s.far),
    k.solid('M-10 3C-8 -9 -2 -18 6 -23L15 -16C10.500 -12 9 -5 8 5C3 9 -7 9 -10 3Z', s.coat), k.line('M7 -11Q4 -4 5 3', s.coat[2], 1.200, 0.6),
    k.solid('M5 -21C7 -28 16 -28 19.500 -22L28 -11C30 -6.500 26.500 -3.500 22 -5L15 -9.500C8 -10 3.500 -15 5 -21Z', s.coat), k.line('M10 -12.500Q14 -14 14.500 -19', s.coat[2], 1.100, 0.6),
    k.solid('M3 -21L2 -32L9.500 -25Z', s.coat), k.flat('M4.300 -24L4 -28.500L7 -25Z', s.coat[2]),
    k.solid(flame ? 'M12 -26C8 -30 3 -31 -1 -34Q0 -29 -3 -27Q-7 -26 -11 -27Q-7 -23 -8 -19Q-12 -16 -16 -16Q-11 -11 -11 -7L-15 -1L-9 -3L-7 3L-5 -7C-3 -14 1 -18 6 -20Z' : 'M14 -25C6 -32 -3 -27 -8 -18C-11 -12 -12 -7 -16 -4Q-12 -3 -10 -5Q-11 0 -14 3Q-8 3 -6 -3Q-4 -5 -4 -9Q-1 -10 0 -14Q4 -15 5 -19Q9 -19 12 -22Q16 -21 18 -18Q18 -23 14 -25Z', s.mane),
    k.line('M-3 -23Q-9 -16 -10 -8M3 -24Q-3 -18 -5 -10', s.mane[2], 1, 0.6), k.line('M0 -26Q-6 -21 -8 -14', s.mane[0], 1, 0.8),
    // Testiera: cuoio, oppure frontale di metallo per i due incantati
    s.light ? [k.solid('M12 -26L19 -23L26 -13L24 -9L17 -15L12 -20Z', s.metal, { w: 0.9 }), k.solid(flame ? 'M15 -24L25 -36L20.500 -21Z' : 'M15 -24L21 -39L19.500 -21.500Z', flame ? s.mane : ['#ffffff', '#a9e2fb', '#4a93b8'], { w: 0.9 })] : k.trim('M12 -25.500L14 -13M20 -18L15 -10', s.leather, 1.300),
    k.trim('M23.500 -15L19 -6.500', s.leather, 1.500), k.ball(20.500, -9.500, 1.500, s.metal, 0.6), k.trim('M19 -8Q8 0 -6 -9', s.leather, 0.8), k.trim('M-9 -4Q0 1 9 -3', s.leather, 1.800), k.gem(1.500, -1.500, 2.200, s.metal),
    s.light ? k.glare('M14.500 -20.500L18.500 -19.500L16 -18Z', 16.500, -19.500, s.light, 5) : [k.dot(16, -19, 1.700, '#1a100c'), k.dot(15.500, -19.600, 0.600, '#ffffff')], k.dot(26, -8.500, 0.900, '#1a100c'), k.line('M22 -5.500L25 -6.500', s.coat[2], 0.900),
  ]);
}

const FORE = 'M-5 -3Q0 -6.500 5 -3L3.400 9.500Q0 12 -3.400 9.500Z';
const HAUNCH = 'M-7 -6Q1 -9.500 7 -4Q7.500 3 3.500 10Q0 12.500 -3.500 9.500Q-8 2 -7 -6Z';
const upper = (d, side) => (k, s) => join([k.solid(d, s[side]), s.id === 'obsidian' && k.vein('M0 -2L1.500 3L-0.500 7', s.light, 0.8)]);
// Stinco, pastoia fasciata e zoccolo
const shin = (side) => (k, s) => join([
  k.solid('M-3 -2Q0 -3.500 3 -2L2.300 6.500H-2.300Z', s[side]), s.id === 'dune' ? k.trim('M-2.800 3.500H2.800', s.cloth, 1.600) : k.trim('M-2.800 2H2.800', s.leather, 1.200),
  s.id === 'obsidian' && k.glow(0.500, 8, 7, s.light, 0.45), s.id === 'lightshire' && k.solid('M-3.500 4.500Q0 3.500 3.500 4.500L4 8L-4 8Z', s.mane, { w: 0.7 }),
  k.solid('M-3 6.500H3L4.600 11.300H-3.800Z', s.hoof, { w: 0.9 }),
]);

export const MOUNT_PARTS = {
  body, tail, head, leg: upper(FORE, 'coat'), legfar: upper(FORE, 'far'), haunch: upper(HAUNCH, 'coat'), haunchfar: upper(HAUNCH, 'far'), shin: shin('coat'), shinfar: shin('far'),
};

export function mountEntries() {
  return Object.fromEntries(MOUNTS.flatMap((m) => {
    const s = mountStyle(m);
    return Object.entries(MOUNT_PARTS).map(([part, draw]) => {
      const [x, y, w, h] = boxOf([(k) => draw(k, s)]);
      return [`mount/${m.id}/${part}`, { draw: (k) => `<g transform="translate(${-x} ${-y})">${draw(k, s)}</g>`, w, h, ax: -x, ay: -y, tints: [], stroke: 0.95, res: 3, doc: mobDoc }];
    });
  }));
}
