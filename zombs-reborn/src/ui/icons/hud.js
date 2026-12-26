import { svg, tint, accent, dot } from './base.js';

export const UI_SVGS = {
  pause: svg(`${tint('M8 6h6v20H8zM18 6h6v20h-6z')}`),
  soundOn: svg(`${tint('M5 12h5l7-6v20l-7-6H5z')}<path d="M22 11a7 7 0 0 1 0 10M25 7a13 13 0 0 1 0 18"/>`),
  soundOff: svg(`${tint('M5 12h5l7-6v20l-7-6H5z')}<path d="M22 13l6 6M28 13l-6 6"/>`),
  battle: svg(`${tint('M5 5h5l14 14-5 5L5 10z')}${tint('M27 5h-5L8 19l5 5 14-14z')}<path d="M19 25l7-7M13 25l-7-7M23 23l4 4M9 23l-4 4"/>`),
  role: svg(`${tint('M10 14V9a6 6 0 0 1 12 0v5l-6 3z')}${tint('M5 28c1-7 5-10 11-10s10 3 11 10z')}<path d="M16 8v6"/>`),
  quest: svg(`${tint('M8 6h16v21H8z')}<path d="M8 6a3 3 0 0 0-3 3h3M24 27a3 3 0 0 0 3-3h-3M12 12h8M12 17h8M12 22h5"/>`),
  map: svg(`${tint('M4 8l8-3v19l-8 3zM20 8l8-3v19l-8 3z')}<path d="M12 5l8 3v19l-8-3z"/><path d="M15 12l3 3M18 12l-3 3"/>`),
  dungeon: svg(`${tint('M7 27V14a9 9 0 0 1 18 0v13z')}<path d="M4 27h24M12 27V14M16 27V11M20 27V14M7 19h18"/>`),
  lock: svg(`${tint('M7 14h18v13H7z')}<path d="M11 14v-4a5 5 0 0 1 10 0v4"/>${dot(16, 19, 2.2)}<path d="M16 20v3"/>`),
  unlock: svg(`${tint('M7 14h18v13H7z')}<path d="M11 14v-4a5 5 0 0 1 10-1"/>${dot(16, 19, 2.2)}<path d="M16 20v3"/>`),
  upgrade: svg('<path d="M16 4l11 12h-6v11H11V16H5z" fill="currentColor"/>'),
  hammer: svg(`${tint('M14 4l14 14-5 5L9 9z')}<path d="M16 16L5 27"/>`),
  chevron: svg('<path d="M7 12l9 9 9-9"/>'),
  expand: svg(`<circle cx="14" cy="14" r="9" fill="currentColor" fill-opacity="0.2"/><path d="M21 21l7 7M10 14h8M14 10v8"/>`),
  camp: svg(`${tint('M4 26L16 6l12 20z')}<path d="M16 16l-5 10M16 16l5 10"/>`),
  gate: svg(`${tint('M6 28V6h5v22zM21 28V6h5v22z')}<path d="M11 10h10M13 19h7l-3-3M20 19l-3 3"/>`),
  swap: svg(`${tint('M8 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 26c0-10 12-10 12 0z')}<path d="M18 9h11l-4-4M29 21H18l4 4"/>`),
  mount: svg(`${tint('M7 28c0-9 2-14 7-18l-1-6 5 4c6 1 9 6 9 12l-3 3-7-4c-1 4 0 6 2 9z')}${dot(19, 13, 1.6)}<path d="M14 10c-4 3-6 8-8 14"/>`),
  auto: svg(`<path d="M25 12a10 10 0 0 0-18-1M7 20a10 10 0 0 0 18 1M7 5v6h6M25 27v-6h-6"/>${accent('M16 12l4 4-4 4-4-4z')}`),
};
