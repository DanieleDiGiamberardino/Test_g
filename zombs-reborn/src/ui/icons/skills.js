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
  // Mago
  fireball: svg(`${tint('M20 8a9 9 0 1 1-9 9c0-4 3-4 3-8 3 1 4 3 4 5 2-1 3-3 2-6z')}${accent('M20 14a4 4 0 1 1-4 4c2 0 4-2 4-4z')}<path d="M3 29l7-7M3 21l5-3M11 29l3-5"/>`),
  frostnova: svg(`<path d="M16 3v26M5 9.500l22 13M5 22.500l22-13M12 5l4 4 4-4M12 27l4-4 4 4"/>${dot(16, 16, 3)}`),
  chain: svg(`${accent('M18 3L7 18h7l-3 11 13-17h-7z')}<path d="M24 20l5 3M4 8l5 3"/>`),
  arcaneshield: svg(`${tint('M16 3l11 4v9c0 7-5 11-11 13C10 27 5 23 5 16V7z')}${accent('M16 9l2.500 5 5.500 1-4 4 1 5.500-5-3-5 3 1-5.500-4-4 5.500-1z')}`),
  // Arciere
  rapidshot: svg(`<path d="M4 9h18M4 16h22M4 23h18"/>${accent('M21 5l7 4-7 4zM24 12l7 4-7 4zM21 19l7 4-7 4z')}`),
  pierce: svg(`<path d="M3 29L22 10"/>${accent('M29 3l-3 13-4-6-6-4z')}<path d="M3 23l6 6M7 19l6 6"/>${tint('M8 8a10 10 0 0 1 8-4l-4 8z')}`),
  rain: svg(`<path d="M8 3v17M16 8v19M24 3v17"/>${accent('M4 17l4 8 4-8zM12 24l4 7 4-7zM20 17l4 8 4-8z')}`),
  leap: svg(`<path d="M27 25C25 10 12 6 5 16"/>${accent('M2 10l3 12 10-6z')}<path d="M16 29h13"/>`),
  // Chierico
  hammer: svg(`${tint('M12 3l17 12-6 8L6 11z')}<path d="M15 17L4 29"/>${accent('M20 9l4 3-6 8-4-3z')}`),
  consecrate: svg(`${tint('M3 21a13 7 0 1 0 26 0 13 7 0 1 0-26 0z')}<path d="M16 4v17M10 9h12"/>${dot(16, 24, 2)}`),
  healwave: svg(`${accent('M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5z')}<path d="M5 7a15 15 0 0 0 0 18M27 7a15 15 0 0 1 0 18"/>`),
  blessing: svg(`${accent('M16 9l2 5 5 2-5 2-2 8-2-8-5-2 5-2z')}<path d="M8 6c4-3 12-3 16 0M5 16h3M24 16h3M8 25l3-3M24 25l-3-3"/>`),
};
