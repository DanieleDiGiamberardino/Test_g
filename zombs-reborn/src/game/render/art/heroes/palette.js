// Colori condivisi dai disegni dell'eroe: tinta di rarità o metallo del Set, e il riquadro della testa
import { MATERIALS } from '../../../../ui/icons/defs.js';
import { tint } from '../bible.js';

export const setColors = (id) => MATERIALS[`set-${id}`].slice(1);
export const setLight = (id) => MATERIALS[`set-${id}`][0];
export const colorsOf = (rarity, setId, fallback) => (setId ? setColors(setId) : tint(rarity, fallback));

// Gli strati della testa hanno 12px in più sopra: corna, corone e cimieri ci stanno
export const HEADROOM = 12;
export const lifted = (parts) => `<g transform="translate(0 ${HEADROOM})">${parts.join('')}</g>`;

export const RUNE = '#8fe3ff';
export const GILT = ['#ffd95e', '#b77f14'];
export const IRON = ['#b9bcc4', '#5b606c'];
