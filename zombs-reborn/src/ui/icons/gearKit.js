// Lo stesso pennello degli sprite (heroKit.js), ma con i soli gradienti condivisi di defs.js: nelle icone in linea
// gli id ripetuti si pesterebbero i piedi. Un materiale senza nome resta a tinta piatta
import { makeKit, inkOf } from '../../game/render/art/heroKit.js';
import { HERO_MATERIALS } from '../../game/render/art/heroes/materials.js';
import { MATERIALS } from './metals.js';
import { HALOS } from './defs.js';

const nameOf = (table) => new Map(Object.entries(table).map(([id, value]) => [String(value), id]));
const GRADIENTS = nameOf({ ...MATERIALS, ...HERO_MATERIALS });
const GLOWS = nameOf(HALOS);
const paint = (mat) => (GRADIENTS.has(String(mat)) ? `url(#${GRADIENTS.get(String(mat))})` : mat[1]);

const base = makeKit(false);

export const gearKit = {
  ...base,
  // Il filo di luce di un bordo sottile in un'icona non si vede: si risparmia un tratto
  trim: (d, mat, w = 1.3) => (w > 1.1 ? base.trim(d, mat, w) : base.line(d, inkOf(mat), w + 1.1) + base.line(d, mat[1], w)),
  solid: (d, mat, { w = 1.2 } = {}) => `<path d="${d}" fill="${paint(mat)}" stroke="${inkOf(mat)}" stroke-width="${+(w * 1.2).toFixed(1)}"/>`,
  ball: (x, y, r, mat, w = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${paint(mat)}" stroke="${inkOf(mat)}" stroke-width="${w}"/><circle cx="${(x - r * 0.35).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#fff" fill-opacity="0.75"/>`,
  // Solo gli aloni che esistono già tra i gradienti
  glow: (x, y, r, color, power = 0.6) => (GLOWS.has(color) ? `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow-${GLOWS.get(color)})" fill-opacity="${power}"/>` : ''),
};
