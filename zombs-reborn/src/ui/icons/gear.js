import { svg, tint, accent, dot } from './base.js';

// Un'icona per slot; per usare sprite esterni basta sostituire il markup qui
export const SLOT_SVGS = {
  // Spada con filo, guardia e pomolo
  weapon: svg(`${tint('M27 3v5L15 21l-4-4L22 4z')}${accent('M27 3L13 19l-2-2L22 4z')}<path d="M6 16l10 10M10 22l-4 4"/>${dot(5, 27, 2.4)}`),
  // Elmo con cimiero e fessura per gli occhi
  helm: svg(`${tint('M6 27V16a10 10 0 0 1 20 0v11h-6v-7h-8v7z')}${accent('M14 6c0-4 8-5 11-1-4-1-6 1-7 4z')}<path d="M9 16h14M16 16v7"/>`),
  // Corazza con spallacci e gemma
  armor: svg(`${tint('M11 5c1 4 9 4 10 0l7 4-2 8-3-1v11H9V16l-3 1-2-8z')}<path d="M9 22h14M4 9l5 7M28 9l-5 7"/>${accent('M16 11l3 4-3 4-3-4z')}`),
  // Gambali con cintura e ginocchiere
  pants: svg(`${tint('M9 4h14l2 24h-7l-2-15-2 15H7z')}<path d="M9 9h14"/>${accent('M14 4h4v5h-4zM8 18h5l-1 4H8zM19 18h5v4h-4z')}`),
  // Stivale di profilo con risvolto e suola
  boots: svg(`${tint('M9 4h11v14l7 4c2 1 2 3 2 5H9z')}${accent('M8 4h13v5H8zM9 27h20v2H9z')}<path d="M14 13h6M14 17h6"/>`),
  // Anello con castone e gemma sfaccettata
  ring: svg(`<circle cx="16" cy="21" r="8"/><circle cx="16" cy="21" r="4.5" stroke-opacity="0.5"/>${tint('M16 2l7 6-7 7-7-7z')}${accent('M16 2l3 6h-6z')}<path d="M9 8h14"/>`),
};
