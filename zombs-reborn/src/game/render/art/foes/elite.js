// Insegne degli Élite, comuni a tutte le famiglie: cresta, mantello o gualdrappa, un segno per affisso, oro del Guardiano.
// Ogni voce è un disegno attorno al proprio perno (0, 0), che il renderer aggancia a un punto della sagoma
import { boxOf, mobDoc, round, tone, STEEL, GOLD, RUST } from '../mobKit.js';
import { join, taper, BONE, DARK_LEATHER } from './palette.js';

const ROYAL = ['#6a5aa0', '#33265c', '#150d2c'];
const ICE = ['#ffffff', '#9bdcf8', '#3a7fa8'];
const MOSS = ['#e6ffb0', '#8fc92f', '#3b5a10'];
const WINE = ['#d9648a', '#8f1a3c', '#3c0718'];
const drop = (x, y, r) => `M${x} ${y - r * 1.7}Q${x + r * 1.3} ${y - r * 0.2} ${x + r * 0.9} ${y + r * 0.5}Q${x} ${y + r * 1.3} ${x - r * 0.9} ${y + r * 0.5}Q${x - r * 1.3} ${y - r * 0.2} ${x} ${y - r * 1.7}Z`;
const spike = (k, x, y, tx, ty, w, mat) => k.solid(taper(x, y, tx, ty, w, 0.4), mat, { w: 0.9 });

export const ELITE_ART = {
  // Cresta dorata a lame, inclinata all'indietro
  crest: (k) => join([
    k.solid('M-9 2L-15 -5L-8 -3.5L-9 -11L-3.5 -5.5L0 -15L3.5 -5.5L9 -10L8 2Q0 -2.5 -9 2Z', GOLD), k.trim('M-9 2Q0 -2.5 8 2', GOLD, 1.2), k.gem(0, -3.5, 2.4, WINE),
  ]),
  // Mantello alto, a brandelli e bordato d'oro
  mantle: (k) => join([
    k.solid('M-2 -6L12 -5L10 12L4 28L0 24L-4 31L-8 25L-14 30L-15 23L-22 26L-13 8Z', ROYAL), k.line('M0 0L-6 24M-5 2L-14 22M6 2L3 22', ROYAL[2], 1.2, 0.8), k.trim('M-21 24.5L-15 21.5L-13.5 28L-8 23L-4 29L0 22L4 26', GOLD, 1),
  ]),
  // Gualdrappa sul dorso delle bestie
  drape: (k) => join([
    k.solid('M-10 -6Q0 -9 11 -6L13 9L8 6.5L6 12L1 7.5L-3 13L-6 7L-12 10Z', ROYAL), k.trim('M-11.5 8.5L-6 5.5L-3 11L1 6L6 10.5L8 5L12.5 7.500', GOLD, 1), k.trim('M-10 -5.5Q0 -8.5 11 -5.5', GOLD, 1.2), k.gem(0, 0, 2.8, WINE),
  ]),
  // Veloce: nastri che filano all'indietro
  swift: (k) => join([
    k.solid('M2 -2Q-8 -8 -16 -4Q-22 -1 -29 -7Q-24 3 -15 1Q-7 0 1 3Z', ['#d6ffe0', '#3fbf6c', '#14532d'], { w: 0.8 }), k.solid('M1 2Q-7 3 -13 8Q-18 11 -24 8Q-19 16 -11 12Q-4 7 3 6Z', ['#d6ffe0', '#3fbf6c', '#14532d'], { w: 0.8 }),
  ]),
  // Corazzato: piastra chiodata su ogni spalla
  armored: (k) => join([
    k.solid('M-8 3Q-9 -8 0 -9Q9 -8 8.5 3L5 7L0 5L-5 7Z', STEEL), k.line('M-7 -1.5Q0 1.5 7.500 -1.500', STEEL[2], 1.1), k.solid('M-3 -8.500L0 -13L3 -8.500L1.500 4H-1.500Z', STEEL, { w: 0.8 }), k.dot(-5.300, 1.500, 1, '#ffffff'), k.dot(5.300, 1.500, 1, '#ffffff'),
  ]),
  // Frenetico: vampate di brace dietro la testa
  frenzied: (k) => join([
    k.glow(-6, -6, 17, '#fb923c', 0.55), k.solid('M6 4Q0 -4 -2 -14Q-5 -8 -8 -9Q-10 -15 -16 -17Q-14 -10 -17 -8Q-21 -8 -23 -6Q-17 -3 -17 2Q-12 8 6 4Z', ['#fff0b0', '#ff8a2a', '#9a2f08'], { w: 0.8 }),
    k.dot(-20, -14, 1.100, '#ffd27a'), k.dot(-7, -18, 1.300, '#ffd27a'), k.dot(-25, -10, 0.8, '#ffb347'),
  ]),
  // Vampirico: goccia di vinaccia sul petto e filamenti
  vampiric: (k) => join([
    k.glow(0, 0, 11, '#be185d', 0.5), k.line('M-1 1Q-6 6 -11 3M1 2Q5 8 10 5M0 3Q-1 9 -4 12', '#2e0512', 2.4, 0.7), k.line('M-1 1Q-6 6 -11 3M1 2Q5 8 10 5M0 3Q-1 9 -4 12', '#c0265a', 1.100), k.solid(drop(0, 0, 4), WINE, { w: 0.9 }), k.dot(-1.300, 0.500, 0.9, '#ffd5e2'),
  ]),
  // Esplosivo: nucleo in gabbia, quasi al limite
  explosive: (k) => join([
    k.glow(0, 0, 13, '#ff7a1f', 0.75), k.ball(0, 0, 4.800, ['#fff3bf', '#ff8b26', '#9c2f05']), k.trim('M-5.500 -2.500Q0 0 5.500 -2.500M-5.500 2.500Q0 5 5.500 2.500', RUST, 1), k.line('M-1.500 -3L1 -0.500L-1 1.500L1.500 3.500', '#fffbe0', 0.9),
  ]),
  // Gelo: schegge di ghiaccio sulla schiena
  chill: (k) => join([
    k.glow(-3, -5, 14, '#7dd3fc', 0.4), spike(k, 1, 2, -3, -17, 3.200, ICE), spike(k, -3, 3, -14, -12, 2.800, ICE), spike(k, -4, 5, -17, 0, 2.400, ICE), k.line('M0.500 -2L-2.500 -14M-4.500 1L-12 -9.500', '#ffffff', 0.9),
  ]),
  // Mortaio: fiale a tracolla
  mortar: (k) => join([
    k.trim('M-11 -7Q0 1 11 5', DARK_LEATHER, 2.200), ...[[-7, -1], [0, 3], [7, 6]].map(([x, y]) => join([k.glow(x, y, 5.500, '#a3e635', 0.5), k.solid(round(x, y, 2.700, 3), MOSS, { w: 0.8 }), k.solid(`M${x - 1.2} ${y - 5}H${x + 1.2}V${y - 2.500}H${x - 1.2}Z`, BONE, { w: 0.6 }), k.dot(x - 0.9, y - 0.8, 0.7, '#ffffff')])),
  ]),
  // Guardiano del Tesoro: corona piena, catena e chiave
  hoardCrown: (k) => join([
    k.glow(0, -5, 15, '#ffd24a', 0.45), k.solid('M-10 3L-13 -10L-6.500 -5L-4 -14L0 -7L4 -15L6.500 -5L13 -11L10 3Q0 -1 -10 3Z', GOLD), k.trim('M-10 2.500Q0 -1.500 10 2.500', GOLD, 1.600), k.gem(0, -4, 2.300, tone('#38bdf8')), k.gem(-6.300, -2.500, 1.500, WINE), k.gem(6.300, -2.500, 1.500, WINE),
  ]),
  hoard: (k) => join([
    k.trim('M-13 -9Q-8 5 0 6Q9 5 13 -9', GOLD, 2.300), ...[[-9, 0], [9, 0]].map(([x, y]) => k.ball(x, y, 2.300, GOLD, 0.8)), k.ring(0, 8.500, 2.800, 2.800, GOLD, 1.400), k.solid('M-1 11H1V19H5V21H1V22.500H-1Z', GOLD, { w: 0.9 }),
  ]),
  // Officiante: tre fiamme viola sospese dietro la testa
  rite: (k) => join([[-15, 2], [0, -12], [15, 2]].map(([x, y]) => join([k.glow(x, y, 9, '#c084fc', 0.6), k.solid(drop(x, y, 3.200), ['#f6e6ff', '#a855f7', '#4a1282'], { w: 0.8 })]))),
};

export const eliteEntries = () => Object.fromEntries(Object.entries(ELITE_ART).map(([id, draw]) => {
  const [x, y, w, h] = boxOf([draw]);
  return [`elite/${id}`, { draw: (k) => `<g transform="translate(${-x} ${-y})">${draw(k)}</g>`, w, h, ax: -x, ay: -y, tints: [], doc: mobDoc }];
}));
