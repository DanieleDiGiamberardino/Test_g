import { svg, tint, accent, dot } from './base.js';

// Un badge per voce del Bestiario (stesso id di data/bestiary.js)
export const BEAST_SVGS = {
  ratkin: svg(`<circle cx="8" cy="9" r="5" fill="currentColor" fill-opacity="0.5"/><circle cx="24" cy="9" r="5" fill="currentColor" fill-opacity="0.5"/>${tint('M7 13c2-4 16-4 18 0l-9 16z')}${dot(12, 17, 1.8)}${dot(20, 17, 1.8)}<path d="M16 25l-8-2M16 25l8-2"/>`),
  wolf: svg(`${tint('M4 3l8 7h8l8-7-2 13-10 13L6 16z')}${accent('M12 16l3 2-4 1zM20 16l-3 2 4 1z')}<path d="M13 24h6l-3 4z"/>`),
  ratkin_king: svg(`${accent('M7 12l-2-9 6 5 5-6 5 6 6-5-2 9z')}<circle cx="6" cy="17" r="4"/><circle cx="26" cy="17" r="4"/>${tint('M8 15h16l-8 15z')}${dot(12, 20, 1.6)}${dot(20, 20, 1.6)}`),
  ruin_raider: svg(`${tint('M7 14a9 10 0 0 1 18 0v6l-9 9-9-9z')}${accent('M7 18h18v3l-9 8-9-8z')}<path d="M11 14h4M17 14h4M3 4l6 7M29 4l-6 7"/>`),
  bone_guardian: svg(`${tint('M6 13a10 10 0 0 1 20 0c0 4-2 6-4 7v7H10v-7c-2-1-4-3-4-7z')}${dot(12, 14, 3)}${dot(20, 14, 3)}<path d="M13 27v-4M16 27v-4M19 27v-4M16 18l-1 2h2z"/>`),
  shadow_cultist: svg(`${tint('M16 2c8 4 11 12 10 27H6C5 14 8 6 16 2z')}${accent('M16 9c4 2 6 7 5 13H11c-1-6 1-11 5-13z')}<path d="M12 16l3 1M20 16l-3 1"/>`),
  ash_lord: svg(`${tint('M6 29V14l10-5 10 5v15l-6-5h-8z')}${accent('M16 2c4 4 3 6 0 10-3-4-4-6 0-10z')}<path d="M6 14L2 5l9 6M26 14l4-9-9 6M10 18l4 2M22 18l-4 2"/>`),
  dune_scorpion: svg(`${tint('M10 14h12l3 6-4 7H11l-4-7z')}<path d="M10 16L3 12l1-6 4 3M22 16l7-4-1-6-4 3M8 22l-5 3M24 22l5 3"/>${accent('M16 14c6-2 6-10 0-11l-3 4 4 1-4 6z')}${dot(13, 19, 1.5)}${dot(19, 19, 1.5)}`),
  sun_priest: svg(`<circle cx="16" cy="9" r="5" fill="currentColor" fill-opacity="0.45"/><path d="M16 1v2M8 9H5M27 9h-3M10 3l2 2M22 3l-2 2"/>${tint('M11 15h10l5 15H6z')}${accent('M16 17l3 4-3 8-3-8z')}`),
  frost_brute: svg(`${tint('M9 9h14l6 8-3 13h-6l-1-5h-6l-1 5H6L3 17z')}${accent('M9 9L6 2l7 6zM23 9l3-7-7 6z')}${dot(13, 15, 1.7)}${dot(19, 15, 1.7)}<path d="M12 21h8"/>`),
  rime_elemental: svg(`${tint('M16 2l7 10-3 12-4 6-4-6-3-12z')}${accent('M16 9l3 6-3 7-3-7z')}<path d="M5 9l3 6-4 5M27 9l-3 6 4 5"/>`),
  basalt_golem: svg(`${tint('M7 8l6-4h8l6 6 2 12-5 8H9l-6-9z')}${accent('M10 14l5 2-3 3zM22 14l-5 2 3 3z')}<path d="M15 20l-2 4 4 2-1 4M21 8l-3 4 3 2"/>`),
  obsidian_fury: svg(`${tint('M16 6l6 7-2 10-4 7-4-7-2-10z')}${accent('M16 14l3 4-3 6-3-6z')}<path d="M10 13L3 5l3 12-3 6 9-3M22 13l7-8-3 12 3 6-9-3"/>`),
  dune_dragon: svg(`${tint('M3 5l10 7h6l10-7-4 11-5 4-2 9h-4l-2-9-5-4z')}${accent('M10 13l4 3-4 1zM22 13l-4 3 4 1z')}<path d="M4 27q6-4 12 0t12 0"/>`),
  frost_dragon: svg(`${tint('M16 3l4 8 9-6-5 11 3 4-8 3-3 8-3-8-8-3 3-4L3 5l9 6z')}${accent('M11 15l4 2-4 2zM21 15l-4 2 4 2z')}<path d="M16 22v3"/>`),
  obsidian_dragon: svg(`${tint('M4 2l8 9h8l8-9-1 14-7 5-1 8h-6l-1-8-7-5z')}${accent('M10 14l5 2-4 3zM22 14l-5 2 4 3z')}<path d="M16 19l-2 4 3 2-1 4"/>`),
  mythic_boss: svg(`<path d="M16 2l12 8-4 16-8 4-8-4-4-16z" fill="currentColor" fill-opacity="0.25"/>${accent('M16 8l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z')}`),
};
