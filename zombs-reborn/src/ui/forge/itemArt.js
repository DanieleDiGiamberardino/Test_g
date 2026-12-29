// Cornici dei castoni: la rarità si legge anche senza colore, dal numero di angoli e dalla gemma.
// Entrano nelle variabili `--art-rim-*`; colori da RARITIES e dagli emblemi dei Set
import { RARITIES } from '../../data/items.js';
import { SET_STYLES } from '../icons/setEmblems.js';

const EDGE = 'stroke="#070504" stroke-width="1.4"';
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 64 64"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset="0.45" stop-color="#d79a35"/><stop offset="1" stop-color="#7a4a12"/></linearGradient></defs>${body}</svg>`;
const rim = (inset, color, width) => `<rect x="${inset}" y="${inset}" width="${64 - inset * 2}" height="${64 - inset * 2}" rx="5" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const line = (color, width = 2.6) => `${rim(1.6, '#070504', 3.2)}${rim(1.8, color, width)}`;
// Un angolo per vertice, dall'alto a sinistra in senso orario
const TURN = ['', 'translate(64 0) scale(-1 1)', 'translate(64 64) scale(-1 -1)', 'translate(0 64) scale(1 -1)'];
const at = (list, d, fill) => list.map((i) => `<path d="${d}" fill="${fill}" ${EDGE} transform="${TURN[i]}"/>`).join('');
const CORNER = 'M1 1H15L1 15Z';
const CLAW = 'M0.8 0.8H20L15 6.5L9.5 9.5L6.5 15L0.8 20Z';
const gem = (color, r) => `<path d="M32 ${1 - r * 0.1}L${32 + r} ${r * 0.9}L32 ${r * 1.9}L${32 - r} ${r * 0.9}Z" fill="${color}" ${EDGE}/><path d="M32 ${r * 0.25}L${32 + r * 0.55} ${r * 0.85}H${32 - r * 0.55}Z" fill="#fff" fill-opacity="0.65"/>`;

const c = (id) => RARITIES[id].color;
const RIMS = {
  common: line('#8b9099', 1.8),
  uncommon: line(c('uncommon'), 2) + at([0], CORNER, c('uncommon')),
  rare: line(c('rare')) + at([0, 2], CORNER, c('rare')),
  epic: line(c('epic'), 2.4) + rim(5.2, c('epic'), 1.2) + at([0, 1, 2, 3], CORNER, c('epic')) + gem(c('epic'), 6),
  legendary: line('url(#b)', 3.6) + rim(5.4, c('legendary'), 1.2) + at([0, 1, 2, 3], CLAW, 'url(#b)') + gem('#ff9d2e', 8),
};
// Set: il colore del suo emblema, con le tacche a metà dei lati al posto della gemma
const NOTCH = 'M0.8 24L7 28V36L0.8 40Z';
const setRim = (color) => line(color, 3.4) + rim(5.4, '#f0d9a2', 1) + at([0, 1, 3], CORNER, color)
  + `<path d="${NOTCH}" fill="${color}" ${EDGE}/><path d="${NOTCH}" fill="${color}" ${EDGE} transform="translate(64 0) scale(-1 1)"/><path d="M24 0.8L28 7H36L40 0.8Z" fill="${color}" ${EDGE}/>`;

export const ITEM_ART = Object.fromEntries([
  ...Object.entries(RIMS).map(([id, body]) => [`rim-${id}`, svg(body)]),
  ...Object.entries(SET_STYLES).map(([id, { color }]) => [`rim-set-${id.replaceAll('_', '-')}`, svg(setRim(color))]),
]);
export const setRimVar = (setId) => `var(--art-rim-set-${setId.replaceAll('_', '-')})`;
