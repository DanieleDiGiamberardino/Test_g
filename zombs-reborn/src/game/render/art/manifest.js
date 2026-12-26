// Chiave sprite -> come si costruisce. `w`×`h` è la misura nel mondo (il buffer è il doppio),
// `ax`,`ay` il punto di appoggio, `tints` le opzioni di rarità che cambiano il disegno.
// `baked`: lo sprite finisce nel terreno in cache, che va rifatto quando è pronto
import * as warrior from './heroes/warrior.js';
import * as mage from './heroes/mage.js';
import * as archer from './heroes/archer.js';
import * as cleric from './heroes/cleric.js';
import { doc } from './bible.js';
import { mobEntries } from './mobManifest.js';
import { worldEntries } from './worldManifest.js';
import { mountEntries } from './mounts.js';

const entry = (draw, w, h, ax, ay, tints = []) => ({ draw, w, h, ax, ay, tints });
// Il corpo poggia sui piedi, in (32, 56)
const body = (draw) => entry(draw, 64, 60, 32, 56, ['armor', 'helm']);

export const MANIFEST = {
  'hero/warrior/body': body(warrior.body),
  'hero/warrior/main': entry(warrior.sword, 40, 20, 8, 10, ['weapon']),
  'hero/warrior/off': entry(warrior.shield, 24, 28, 12, 14, ['armor']),
  'hero/mage/body': body(mage.body),
  'hero/mage/main': entry(mage.staff, 48, 20, 14, 10, ['weapon']),
  'hero/mage/off': entry(mage.focus, 20, 20, 10, 10, ['weapon']),
  'hero/archer/body': body(archer.body),
  'hero/archer/main': entry(archer.bow, 24, 48, 15, 24, ['weapon']),
  'hero/archer/off': entry(archer.quiver, 24, 32, 12, 16, ['armor']),
  'hero/archer/arrow': entry(archer.arrow, 36, 12, 4, 6),
  'hero/cleric/body': body(cleric.body),
  'hero/cleric/main': entry(cleric.hammer, 44, 28, 9, 14, ['weapon']),
  'hero/cleric/off': entry(cleric.tome, 20, 22, 10, 11, ['armor']),
  ...mobEntries(),
  ...worldEntries(),
  ...mountEntries(),
  // Alone colorato: `color` è il suo unico parametro
  'fx/halo': entry((k, o) => k.halo(16, 16, 16, o.color), 32, 32, 16, 16, ['color']),
};

// Solo le opzioni che cambiano questo sprite, così non nascono copie identiche
export function variantKey(base, opts = {}) {
  const spec = MANIFEST[base];
  const parts = spec.tints.filter((t) => opts[t] && opts[t] !== 'common').map((t) => `${t}=${opts[t]}`);
  if (opts.west) parts.push('west');
  if (opts.hd) parts.push('hd');
  return parts.length ? `${base}|${parts.join(',')}` : base;
}

// Case e tende prendono la misura dal dato; tutto il resto è fisso
export const sizeOf = (spec, opts = {}) => (typeof spec.size === 'function' ? spec.size(opts) : [spec.w, spec.h]);
export const resOf = (spec, opts = {}) => (opts.hd ? 4 : spec.res || 2);

export function buildSvg(base, opts = {}) {
  const spec = MANIFEST[base];
  const [w, h] = sizeOf(spec, opts);
  return doc(w, h, (k) => spec.draw(k, opts), { west: opts.west, scale: resOf(spec, opts), width: spec.stroke });
}
