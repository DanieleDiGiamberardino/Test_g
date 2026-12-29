// Pennelli degli eroi: volumi a tre toni con filo di luce in alto a sinistra e contorno sottile nella tinta scura
// del materiale. `bible.js` resta a nemici e mondo. Solo stringhe, si importa anche in Node.
// `west`: come in bible.js, la geometria non cambia e la luce si inverte (la specchia il renderer)
import { shade } from './bible.js';

export const LINE = 1.2;

// Contorno di un materiale: la sua ombra portata quasi al nero, mai nero puro
export const inkOf = (mat) => shade(mat[2], -0.62);

// Coordinate calcolate: due decimali bastano
const round = (d) => d.replace(/-?\d+\.\d{3,}/g, (n) => +(+n).toFixed(2));

export function makeKit(west) {
  const defs = [];
  const known = new Map();
  const side = west ? -1 : 1;
  let clips = 0;

  const define = (key, make) => {
    if (!known.has(key)) {
      const id = `g${known.size}`;
      known.set(key, id);
      defs.push(make(id));
    }
    return `url(#${known.get(key)})`;
  };
  const stops = (mat) => mat.map((c, i) => `<stop offset="${[0.05, 0.48, 1][i]}" stop-color="${c}"/>`).join('');
  const ramp = (mat) => define(mat.join(), (id) => `<linearGradient id="${id}" x1="${west ? 1 : 0}" y1="0" x2="${west ? 0.25 : 0.75}" y2="1">${stops(mat)}</linearGradient>`);
  const clip = (d) => {
    clips += 1;
    defs.push(`<clipPath id="c${clips}"><path d="${d}"/></clipPath>`);
    return `url(#c${clips})`;
  };
  const stroke = (d, color, w, opacity = 1) => `<path d="${d}" stroke="${color}" stroke-width="${+w.toFixed(2)}"${opacity < 1 ? ` stroke-opacity="${opacity}"` : ''}/>`;

  return {
    defs,
    // Volume: sfumatura, ombra sul bordo in basso a destra, luce su quello in alto a sinistra, contorno
    solid(d, mat, { w = LINE, rim = 0.75, core = 0.5 } = {}) {
      const form = rim || core ? `<g clip-path="${clip(d)}">${[
        core ? `<path d="${d}" stroke="${mat[2]}" stroke-width="3" stroke-opacity="${core}" transform="translate(${-1.2 * side} -1.2)"/>` : '',
        rim ? `<path d="${d}" stroke="${shade(mat[0], 0.35)}" stroke-width="1" stroke-opacity="${rim}" transform="translate(${side} 1)"/>` : '',
      ].join('')}</g>` : '';
      return `<path d="${d}" fill="${ramp(mat)}"/>${form}${w ? stroke(d, inkOf(mat), w) : ''}`;
    },
    // Dettaglio piatto, con contorno solo se richiesto
    flat: (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ''}/>`,
    // Riga in rilievo: scura sotto, chiara sopra
    trim: (d, mat, w = 1.3) => stroke(d, inkOf(mat), w + 1.1) + stroke(d, mat[1], w) + stroke(d, mat[0], w * 0.4),
    line: stroke,
    dot: (x, y, r, fill, opacity = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ''}/>`,
    ball: (x, y, r, mat, w = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ramp(mat)}" stroke="${inkOf(mat)}" stroke-width="${w}"/><circle cx="${x - r * 0.35 * side}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" fill-opacity="0.75"/>`,
    ring: (x, y, rx, ry, mat, w = 1.6) => [[inkOf(mat), w + 1.4], [mat[1], w], [mat[0], w * 0.35]].map(([c, s]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" stroke-width="${s}"/>`).join(''),
    // Gemma a rombo
    gem: (x, y, r, mat) => `<path d="${round(`M${x} ${y - r * 1.25}L${x + r} ${y}L${x} ${y + r * 1.25}L${x - r} ${y}Z`)}" fill="${mat[1]}" stroke="${inkOf(mat)}" stroke-width="0.9"/><path d="${round(`M${x} ${y - r * 0.85}L${x} ${y}L${x - r * 0.6 * side} ${y}Z`)}" fill="${mat[0]}"/>`,
    // Bagliore: sfumatura già pronta, mai `shadowBlur`
    glow: (x, y, r, color, power = 0.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${define(`${color}${power}`, (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${power}"/><stop offset="0.5" stop-color="${color}" stop-opacity="${power * 0.35}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`)}"/>`,
    // Runa incisa: tratto di luce con un filo di alone
    rune: (d, color, w = 0.9) => stroke(d, color, w + 1.8, 0.25) + stroke(d, color, w),
  };
}

export function heroDoc(w, h, draw, { west = false, scale = 2 } = {}) {
  const kit = makeKit(west);
  const body = draw(kit);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${kit.defs.join('')}</defs>${body}</svg>`;
}
