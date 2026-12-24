import { svg, tint, accent, dot } from './base.js';

export const SKILL_SVGS = {
  // Lama con scia ad arco
  cleave: svg(`${tint('M4 17C5 8 14 3 23 5c-8 2-13 7-14 15z')}${accent('M28 4v5L14 24l-4-4L23 5z')}<path d="M8 19l7 7M11 23l-6 6"/>`),
  // Punta di lancio con linee di velocità
  charge: svg(`${tint('M14 6l15 10-15 10 4-10z')}${accent('M20 12l9 4-9 4 2-4z')}<path d="M3 9h9M2 16h11M3 23h9"/>`),
  // Spirale di lame
  whirlwind: svg(`${tint('M16 3c9 0 14 8 12 15-2-5-7-7-12-6z')}${tint('M16 29c-9 0-14-8-12-15 2 5 7 7 12 6z')}<path d="M10 16a6 6 0 1 1 6 6"/>${dot(16, 16, 2.4)}`),
  // Corno da guerra con onde sonore
  warcry: svg(`${tint('M4 13v6c7 0 12 3 16 7V6c-4 4-9 7-16 7z')}${accent('M20 6h3v20h-3z')}<path d="M8 19l2 8h4l-2-7M26 11l4-3M26 16h4M26 21l4 3"/>`),
};
