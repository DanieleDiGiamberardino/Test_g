const svg = (body) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const UI_SVGS = {
  pause: svg('<path d="M11 7v18M21 7v18"/>'),
  soundOn: svg('<path d="M5 12h5l7-6v20l-7-6H5z"/><path d="M22 11a7 7 0 0 1 0 10"/>'),
  soundOff: svg('<path d="M5 12h5l7-6v20l-7-6H5z"/><path d="M22 13l6 6M28 13l-6 6"/>'),
  battle: svg('<path d="M6 6l16 16M26 6L10 22M19 25l6-6M13 25l-6-6"/>'),
  role: svg('<circle cx="16" cy="10" r="5"/><path d="M6 27c1-7 5-10 10-10s9 3 10 10"/>'),
  quest: svg('<path d="M8 5h16v22H8zM12 11h8M12 16h8M12 21h5"/>'),
  map: svg('<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19"/>'),
  dungeon: svg('<path d="M7 27V14a9 9 0 0 1 18 0v13M4 27h24M16 12v15"/>'),
  lock: svg('<path d="M8 14h16v13H8zM11 14v-4a5 5 0 0 1 10 0v4M16 19v3"/>'),
  unlock: svg('<path d="M8 14h16v13H8zM11 14v-4a5 5 0 0 1 10-1M16 19v3"/>'),
  upgrade: svg('<path d="M16 4l11 12h-6v11H11V16H5z" fill="currentColor"/>'),
  hammer: svg('<path d="M14 6l12 12-4 4-12-12zM16 16L5 27"/>'),
  auto: svg('<path d="M25 12a10 10 0 0 0-18-1M7 20a10 10 0 0 0 18 1M7 5v6h6M25 27v-6h-6"/>'),
};

export const SKILL_SVGS = {
  cleave: svg('<path d="M7 25L24 8l3-3-1 5-17 17z"/><path d="M5 14a14 14 0 0 1 12-9"/>'),
  charge: svg('<path d="M4 10h10M3 16h9M4 22h10M17 7l11 9-11 9z"/>'),
  whirlwind: svg('<path d="M6 13c3-10 20-9 20 2 0 9-14 11-15 3-1-6 8-7 8-2"/><path d="M8 27c6 3 13 1 16-3"/>'),
  warcry: svg('<path d="M6 13v6h5l9 6V7l-9 6z"/><path d="M24 11l4-3M25 16h4M24 21l4 3"/>'),
};

// Parti piene in trasparenza: la sagoma resta leggibile anche a 30px
const tint = (d) => `<path d="${d}" fill="currentColor" fill-opacity="0.25"/>`;

// Un'icona per slot; per usare sprite esterni basta sostituire il markup qui
export const SLOT_SVGS = {
  // Spada con guardia e pomolo
  weapon: svg(`${tint('M26 4h2v2L14 22l-4-4z')}<path d="M7 17l8 8M11 21l-5 5"/><circle cx="5" cy="27" r="1.6"/>`),
  // Elmo con fessura per gli occhi e cimiero
  helm: svg(`${tint('M6 27V16a10 10 0 0 1 20 0v11h-6v-8h-8v8z')}<path d="M9 16h14M16 6V3"/>`),
  // Corazza con spallacci
  armor: svg(`${tint('M11 5c1 4 9 4 10 0l7 4-2 8-3-1v11H9V16l-3 1-2-8z')}<path d="M16 9v18"/>`),
  // Gambali con cintura
  pants: svg(`${tint('M9 4h14l2 24h-7l-2-15-2 15H7z')}<path d="M9 9h14"/>`),
  // Stivale di profilo con risvolto
  boots: svg(`${tint('M9 4h11v14l7 4c2 1 2 3 2 5H9z')}<path d="M9 9h11M9 23h20"/>`),
  // Anello con gemma
  ring: svg(`<circle cx="16" cy="21" r="8"/>${tint('M16 3l6 5-6 6-6-6z')}`),
};
