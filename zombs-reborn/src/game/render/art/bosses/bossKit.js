// Pezzi comuni ai Boss: gamba corazzata, braccio a piastre, pugno, crepe. Stessa griglia 64×64 dei nemici, a tratto fine
import { join, taper } from '../foes/palette.js';

// Sotto i nemici comuni di pari raggio: così barre e nomi dei Boss restano dov'erano. `WORLD` all'aperto, `HALL` in Spedizione
export const WORLD = 0.783;
export const HALL = 0.84;

// `peak` di una sagoma: la punta più alta sotto la barra (cappello, corona, falce). Barra e nome le stanno sopra
export const HEAVY = { cape: [32, 23], legB: [24, 42], legF: [41, 42], torso: [32, 43], head: [35, 24], armF: [48, 26], armB: [16, 26], pads: [32, 43] };

export const greave = (x, under, plate, trim) => (k) => join([
  k.solid(`M${x - 7} 40Q${x} 36.5 ${x + 7.5} 40L${x + 6} 49H${x - 6}Z`, under),
  k.solid(`M${x - 6.2} 46.5Q${x} 44 ${x + 6.4} 46.5L${x + 6.6} 51.500Q${x + 11.5} 52 ${x + 11.5} 56H${x - 7}Q${x - 7.6} 51 ${x - 6.2} 46.500Z`, plate),
  k.line(`M${x - 6.6} 54.2H${x + 11}M${x + 0.5} 48.5V53`, plate[2], 0.9, 0.8), k.line(`M${x + 2.500} 52.6Q${x + 7} 52.500 ${x + 9.5} 53.6`, plate[0], 0.7, 0.8),
  k.solid(`M${x - 4.6} 43L${x + 0.4} 38.6L${x + 5.4} 43L${x + 0.6} 49.5Z`, plate, { w: 0.9 }), k.trim(`M${x - 6} 47Q${x} 45 ${x + 6.2} 47`, trim, 0.7), k.dot(x + 0.4, 43.4, 0.9, trim[0]),
]);

export const fist = (k, x, y, mat, r = 3.6) => join([
  k.solid(taper(x - 0.8, y - 0.4, x + 0.8, y + 0.4, r, r), mat), k.line(`M${x - 0.6} ${y - r * 0.6}V${y + r * 0.2}M${x + 1.4} ${y - r * 0.5}V${y + r * 0.300}`, mat[2], 0.7, 0.9),
]);

export const plateArm = (k, [s, e, h], sleeve, plate, trim, w = 4.6) => join([
  k.solid(taper(...s, ...e, w * 1.15, w), sleeve), k.solid(taper(...e, ...h, w * 1.08, w * 0.92), plate),
  k.line(`M${(e[0] * 2 + h[0]) / 3 - w * 0.7} ${(e[1] * 2 + h[1]) / 3}H${(e[0] * 2 + h[0]) / 3 + w * 0.6}`, trim[1], 1), k.ball(...e, 1.5, trim, 0.8), fist(k, h[0], h[1] + 1.500, plate, w * 0.82),
]);

// Crepe accese di un Boss sotto metà vita: si allargano da un punto del petto
export const fissure = (x, y, color, d) => (k) => join([k.glow(x, y, 17, color, 0.7), k.line(d, '#0d0610', 3, 0.9), k.line(d, color, 1.4), k.line(d, '#fffbe8', 0.5, 0.95)]);
