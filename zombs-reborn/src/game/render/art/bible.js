// Art Bible degli sprite: contorno, cel-shading a 2 toni con luce dall'alto a sinistra, materiali
// condivisi con le icone. Solo stringhe: nessun DOM, si importa anche in Node.
// `west`: variante per chi guarda a sinistra. La geometria non cambia (la specchia il renderer),
// ombre e gradienti si invertono, così la luce resta a sinistra
import { MATERIALS } from '../../../ui/icons/defs.js';
import { flat, line, spark } from '../../../ui/icons/base.js';
import { RARITIES } from '../../../data/items.js';

export const INK = '#14141c';
export const STROKE = { hero: 2.5, mob: 2.5, boss: 3, structure: 3 };
export const SKIN = ['#f6c79b', '#c4845c'];

export const CLASS_COLORS = {
  warrior: { main: ['#3b74e8', '#1f3f9c'], cloth: ['#c0352c', '#6d1418'] },
  mage: { main: ['#8b4ce0', '#4b1f92'], cloth: ['#5b2bb0', '#2c1262'] },
  archer: { main: ['#3f9a4e', '#1c5a30'], cloth: ['#2f7a3f', '#143d22'] },
  cleric: { main: ['#f3efe2', '#b4ab93'], cloth: ['#e58a1f', '#96500c'] },
};

// Scurisce (k < 0) o schiarisce (k > 0) un colore #rrggbb
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, '0')).join('')}`;
}

// Coppia [luce, ombra] del colore di rarità; Comune e nessun oggetto tengono il materiale di base
export function tint(rarity, fallback) {
  if (!rarity || rarity === 'common' || !RARITIES[rarity]) return fallback;
  const { color } = RARITIES[rarity];
  return [color, shade(color, -0.42)];
}

function makeKit(west, width) {
  const defs = [];
  const used = new Set();
  let clips = 0;
  const side = west ? -1 : 1;
  const stroke = (w) => (w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '');

  const kit = {
    flat,
    line,
    spark,
    // Sagoma piena a tinta unita con contorno
    path: (d, fill, w = width) => `<path d="${d}" fill="${fill}"${stroke(w)}/>`,
    disc: (cx, cy, r, fill, w = width) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke(w)}/>`,
    ellipse: (cx, cy, rx, ry, fill, w = width) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${stroke(w)}/>`,
    // Cel-shading: fondo in ombra, la luce è la stessa sagoma spostata verso l'alto a sinistra
    cel(d, [light, dark], { w = width, drop = 3.5 } = {}) {
      clips += 1;
      defs.push(`<clipPath id="c${clips}"><path d="${d}"/></clipPath>`);
      return `<path d="${d}" fill="${dark}"/><g clip-path="url(#c${clips})"><path d="${d}" fill="${light}" transform="translate(${-drop * side} ${-drop})"/></g><path d="${d}" fill="none"${stroke(w)}/>`;
    },
    // Gradiente di un materiale delle icone
    mat(id) {
      if (!used.has(id)) {
        used.add(id);
        const colors = MATERIALS[id];
        const stops = colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('');
        defs.push(`<linearGradient id="m-${id}" x1="${west ? 1 : 0}" y1="0" x2="${west ? 0 : 1}" y2="1">${stops}</linearGradient>`);
      }
      return `url(#m-${id})`;
    },
    // Alone che sfuma: sostituisce ogni `shadowBlur`
    halo(cx, cy, r, color) {
      clips += 1;
      defs.push(`<radialGradient id="h${clips}"><stop offset="0" stop-color="${color}" stop-opacity="0.85"/><stop offset="0.55" stop-color="${color}" stop-opacity="0.3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#h${clips})"/>`;
    },
  };
  return { kit, defs };
}

// Documento autonomo. `width`/`height` sono quelli del buffer (scale × viewBox): senza, la
// rasterizzazione da data-URL può uscire sfocata
export function doc(w, h, draw, { west = false, scale = 2, width = STROKE.hero } = {}) {
  const { kit, defs } = makeKit(west, width);
  const body = draw(kit);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${body}</svg>`;
}
