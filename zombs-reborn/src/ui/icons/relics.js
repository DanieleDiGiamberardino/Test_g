import { svg, tint, accent, dot } from './base.js';

// Un'icona per artefatto (stesso id di data/relics.js)
export const RELIC_SVGS = {
  vampirism: svg(`${tint('M8 5h16c0 9-3 13-8 13S8 14 8 5z')}${accent('M9 9h14c-1 5-4 7-7 7s-6-2-7-7z')}<path d="M16 18v7M10 28h12l-2-3h-8z"/>`),
  glass_heart: svg(`${tint('M16 28C6 21 3 16 3 11a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 5-3 10-13 17z')}<path d="M16 8l-3 7 6 4-4 9M13 15l-6-1M19 19l6-3"/>`),
  volatile_corpse: svg(`${tint('M7 14a9 9 0 0 1 18 0c0 3-2 5-3 6v5H10v-5c-1-1-3-3-3-6z')}${dot(12, 14, 2.6)}${dot(20, 14, 2.6)}<path d="M14 25v-3M18 25v-3M3 5l4 4M29 5l-4 4M16 2v3"/>`),
  tesla_coil: svg(`${tint('M9 27h14l-3-6h-8z')}<path d="M13 21V11M19 21V11M11 14h10M11 18h10"/><circle cx="16" cy="7" r="4" fill="currentColor" fill-opacity="0.6"/><path d="M10 6L4 4l3 5-4 2M22 6l6-2-3 5 4 2"/>`),
  heavy_barrels: svg(`${tint('M20 3l9 9-12 12-9-9z')}${accent('M20 3l9 9-4 1-6-6z')}<path d="M6 17l9 9M10 22l-6 6M14 12l6 6"/>`),
  lead_milk: svg(`${tint('M11 11l2-4h6l2 4v17H11z')}${accent('M11 17h10v8H11z')}<path d="M13 3h6v4h-6zM3 12h5M2 18h6M4 24h4"/>`),
  midas: svg(`<circle cx="16" cy="16" r="11" fill="currentColor" fill-opacity="0.25"/><circle cx="16" cy="16" r="7"/>${accent('M16 10l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z')}<path d="M27 3v5M24.500 5.5h5"/>`),
  iron_heart: svg(`${tint('M16 28C6 21 3 16 3 11a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 5-3 10-13 17z')}${accent('M14 12h4v4h4v4h-4v4h-4v-4h-4v-4h4z')}${dot(8, 11, 1.4)}${dot(24, 11, 1.4)}`),
  d6_dice: svg(`${tint('M16 3l12 7v12l-12 7-12-7V10z')}<path d="M4 10l12 7 12-7M16 17v12"/>${dot(16, 10, 2)}${dot(9, 18, 1.7)}${dot(11, 23, 1.7)}${dot(23, 20, 2)}`),
};
