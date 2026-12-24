const svg = (body) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const UI_SVGS = {
  pause: svg('<path d="M11 7v18M21 7v18"/>'),
  soundOn: svg('<path d="M5 12h5l7-6v20l-7-6H5z"/><path d="M22 11a7 7 0 0 1 0 10"/>'),
  soundOff: svg('<path d="M5 12h5l7-6v20l-7-6H5z"/><path d="M22 13l6 6M28 13l-6 6"/>'),
  battle: svg('<path d="M6 6l16 16M26 6L10 22M19 25l6-6M13 25l-6-6"/>'),
  role: svg('<circle cx="16" cy="10" r="5"/><path d="M6 27c1-7 5-10 10-10s9 3 10 10"/>'),
  quest: svg('<path d="M8 5h16v22H8zM12 11h8M12 16h8M12 21h5"/>'),
  dungeon: svg('<path d="M7 27V14a9 9 0 0 1 18 0v13M4 27h24M16 12v15"/>'),
  auto: svg('<path d="M25 12a10 10 0 0 0-18-1M7 20a10 10 0 0 0 18 1M7 5v6h6M25 27v-6h-6"/>'),
};

export const SKILL_SVGS = {
  cleave: svg('<path d="M7 25L24 8l3-3-1 5-17 17z"/><path d="M5 14a14 14 0 0 1 12-9"/>'),
  charge: svg('<path d="M4 10h10M3 16h9M4 22h10M17 7l11 9-11 9z"/>'),
  whirlwind: svg('<path d="M6 13c3-10 20-9 20 2 0 9-14 11-15 3-1-6 8-7 8-2"/><path d="M8 27c6 3 13 1 16-3"/>'),
  warcry: svg('<path d="M6 13v6h5l9 6V7l-9 6z"/><path d="M24 11l4-3M25 16h4M24 21l4 3"/>'),
};

export const SLOT_SVGS = {
  weapon: svg('<path d="M10 22L26 6v4L14 24zM7 19l6 6M5 27l4-4"/>'),
  helm: svg('<path d="M6 25V15a10 10 0 0 1 20 0v10h-7v-8h-6v8z"/>'),
  armor: svg('<path d="M10 5l6 4 6-4 6 6-4 5v11H8V16l-4-5z"/>'),
  pants: svg('<path d="M9 5h14l2 22h-7l-2-14-2 14H7z"/>'),
  boots: svg('<path d="M10 5h9v13l8 4v5H10z"/>'),
  ring: svg('<circle cx="16" cy="20" r="8"/><path d="M12 8l4-4 4 4-4 4z"/>'),
};
