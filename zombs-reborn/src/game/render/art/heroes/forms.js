// Attrezzi comuni ai disegni del gear: specchi, volti nell'ombra, segni sacri. Le sagome stanno nei file di classe
import { join, LEATHER, DARK_LEATHER } from './materials.js';
import { BARE_HEADS } from './heads.js';

export const VOID = '#120d18';
// Specchio attorno all'asse del corpo, per percorsi assoluti (niente archi A)
const flip = (x) => +(64.2 - x).toFixed(1);
export const mirror = (d) => d.replace(/H(-?[\d.]+)|(-?[\d.]+) (-?[\d.]+)/g, (_, h, x, y) => (h === undefined ? `${flip(x)} ${y}` : `H${flip(h)}`));
export const pair = (k, d, mat, opts) => k.solid(d, mat, opts) + k.solid(mirror(d), mat, opts);
export const pairTrim = (k, d, mat, w) => k.trim(d, mat, w) + k.trim(mirror(d), mat, w);
export const pairRune = (k, d, color, w) => k.rune(d, color, w) + k.rune(mirror(d), color, w);
export const pairLine = (k, d, color, w, o) => k.line(d, color, w, o) + k.line(mirror(d), color, w, o);
// Un gruppo spostato, ruotato e scalato
export const placed = (parts, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''} scale(${s})">${join([parts])}</g>`;

// Croce svasata centrata in (x, y)
export const cross = (x, y, s) => `M${x - 0.35 * s} ${y - s}H${x + 0.35 * s}L${x + 0.3 * s} ${y - 0.3 * s}L${x + 0.85 * s} ${y - 0.35 * s}V${y + 0.35 * s}L${x + 0.3 * s} ${y + 0.3 * s}L${x + 0.4 * s} ${y + 1.3 * s}H${x - 0.4 * s}L${x - 0.3 * s} ${y + 0.3 * s}L${x - 0.85 * s} ${y + 0.35 * s}V${y - 0.35 * s}L${x - 0.3 * s} ${y - 0.3 * s}Z`.replace(/-?\d+\.\d+/g, (n) => +(+n).toFixed(1));

// Sotto i copricapi aperti: viso, oppure il buio nelle icone. `n` = quanti pezzi della testa (senza capelli davanti)
const HOLLOW = 'M28 9.5C28 4 39.5 4 39.8 10Q40 15.5 35.5 18.3Q30 18 28 14Z';
export const hollow = (k) => k.flat(HOLLOW, VOID);
export const under = (k, o, id, n) => (o.solo ? hollow(k) : BARE_HEADS[id](k).slice(0, n));
// Occhi accesi nel buio di una visiera o di un cappuccio
export const eyes = (k, color, y = 11) => [k.glow(37, y, 5, color, 0.45), k.line(`M33.8 ${y + 0.2}L35.8 ${y}M37.8 ${y}L39.6 ${y - 0.2}`, color, 1.2)];

// Gemma cresciuta con la rarità: 0 niente, poi sempre più grande
export const jewel = (k, f, x, y, s = 1) => f.r >= 1 && k.gem(x, y, [0, 1.3, 1.7, 2.1, 2.5][f.r] * s, f.gem);
// Cintura con fibbia: la fibbia è il primo pezzo che cambia forma con la rarità
export const belt = (k, f, y = 33.6) => [
  k.solid(`M25.3 ${y}Q32.5 ${y + 2} 39.7 ${y}V${y + 3}Q32.5 ${y + 5.2} 25.3 ${y + 3}Z`, f.r >= 2 ? DARK_LEATHER : LEATHER, { w: 1 }),
  f.r === 0 ? k.ring(33.2, y + 2.7, 1.7, 1.7, f.trim, 0.8) : f.r < 3 ? k.solid(`M31 ${y + 0.7}H35.5V${y + 4.8}H31Z`, f.trim, { w: 0.9, core: 0 })
    : k.solid(`M33.2 ${y - 0.8}L37.2 ${y + 2.6}L33.2 ${y + 6.4}L29.2 ${y + 2.6}Z`, f.trim, { w: 0.9, core: 0 }),
  f.r >= 3 && k.gem(33.2, y + 2.8, 1.3, f.gem),
];
