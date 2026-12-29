// Chiave sprite -> come si costruisce. `w`×`h` è la misura nel mondo (il buffer è il doppio),
// `ax`,`ay` il punto di appoggio, `tints` le opzioni di rarità che cambiano il disegno.
// `baked`: lo sprite finisce nel terreno in cache, che va rifatto quando è pronto
import { doc } from './bible.js';
import { HERO_ENTRIES } from './heroManifest.js';
import { mobEntries } from './mobManifest.js';
import { worldEntries } from './worldManifest.js';
import { mountEntries } from './mounts.js';

const entry = (draw, w, h, ax, ay, tints = []) => ({ draw, w, h, ax, ay, tints });
export const MANIFEST = {
  ...HERO_ENTRIES,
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
  if (opts.hd) parts.push(opts.hd === true ? 'hd' : `hd${opts.hd}`);
  return parts.length ? `${base}|${parts.join(',')}` : base;
}

// Case e tende prendono la misura dal dato; tutto il resto è fisso
export const sizeOf = (spec, opts = {}) => (typeof spec.size === 'function' ? spec.size(opts) : [spec.w, spec.h]);
// `hd`: `true` = ritratti (4×), un numero = la risoluzione voluta (palco della Pre-Home)
export const resOf = (spec, opts = {}) => (opts.hd ? Math.max(4, Number(opts.hd)) : spec.res || 2);

export function buildSvg(base, opts = {}) {
  const spec = MANIFEST[base];
  const [w, h] = sizeOf(spec, opts);
  return (spec.doc || doc)(w, h, (k) => spec.draw(k, opts), { west: opts.west, scale: resOf(spec, opts), width: spec.stroke });
}
