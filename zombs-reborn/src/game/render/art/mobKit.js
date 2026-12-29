// Pennelli di nemici, abitanti e Destrieri: gli stessi degli eroi (heroKit.js), col contorno compensato sulla scala della
// creatura e qualche materiale in più. Solo stringhe, si importa anche in Node
import { shade } from './bible.js';
import { makeKit, inkOf, LINE } from './heroKit.js';

// Rampa [luce, medio, ombra] da un colore solo
export const tone = (color, up = 0.4, down = -0.58) => [shade(color, up), color, shade(color, down)];

export const IRON = ['#b4bcc9', '#626b7a', '#272c38'];
export const STEEL = ['#f6f9ff', '#a7b4c9', '#48546a'];
export const RUST = ['#c39473', '#7d4d36', '#351b10'];
export const GOLD = ['#ffe9a8', '#c98f2e', '#5f390e'];
export const FUR = ['#f3f6fa', '#b3c0cf', '#5f6f85'];
export const VOID_STEEL = ['#bdb8f5', '#544bab', '#1f1a55'];
export const DARK = '#100c16';

// Cerchio come percorso assoluto, per poterlo sfumare come ogni altro volume
export function round(x, y, rx, ry = rx) {
  const [a, b] = [rx * 0.552, ry * 0.552];
  const n = (v) => +v.toFixed(2);
  return `M${n(x - rx)} ${n(y)}C${n(x - rx)} ${n(y - b)} ${n(x - a)} ${n(y - ry)} ${n(x)} ${n(y - ry)}C${n(x + a)} ${n(y - ry)} ${n(x + rx)} ${n(y - b)} ${n(x + rx)} ${n(y)}C${n(x + rx)} ${n(y + b)} ${n(x + a)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - a)} ${n(y + ry)} ${n(x - rx)} ${n(y + b)} ${n(x - rx)} ${n(y)}Z`;
}

const swell = (d, s) => d.replace(/-?\d*\.?\d+/g, (v) => +(v * s).toFixed(2));

// I Boss si vedono da vicino: la geometria raddoppia e tratti, ombre e fili di luce no, così restano sottili
const finer = (k, s) => ({
  ...k,
  fine: s,
  width: k.width / s,
  solid: (d, mat, o) => k.solid(swell(d, s), mat, o), flat: (d, ...o) => k.flat(swell(d, s), ...o), line: (d, color, w, o) => k.line(swell(d, s), color, w * s, o),
  trim: (d, mat, w = 1.3) => k.trim(swell(d, s), mat, w * s), rune: (d, color, w = 0.9) => k.rune(swell(d, s), color, w * s), tube: (d, mat, w) => k.tube(swell(d, s), mat, w * s),
  vein: (d, color, w = 1.2) => k.vein(swell(d, s), color, w * s), glare: (d, x, y, color, r = 4) => k.glare(swell(d, s), x * s, y * s, color, r * s),
  dot: (x, y, r, ...o) => k.dot(x * s, y * s, r * s, ...o), ball: (x, y, r, ...o) => k.ball(x * s, y * s, r * s, ...o), glow: (x, y, r, ...o) => k.glow(x * s, y * s, r * s, ...o),
  gem: (x, y, r, mat) => k.gem(x * s, y * s, r * s, mat), ring: (x, y, rx, ry, mat, w = 1.6) => k.ring(x * s, y * s, rx * s, ry * s, mat, w * s),
  at: (dx, dy, draw) => `<g transform="translate(${dx * s} ${dy * s})">${draw()}</g>`,
});

// `width`: contorno nel disegno, perché a schermo resti sempre attorno a 1,2 px
export function mobKit(west, width = LINE) {
  const k = makeKit(west);
  const { solid, line } = k;
  return {
    ...k,
    width,
    // Un disegno spostato: anche il metro lo segue
    at: (dx, dy, draw) => `<g transform="translate(${dx} ${dy})">${draw()}</g>`,
    solid: (d, mat, o = {}) => solid(d, mat, { ...o, w: (o.w ?? 1) * width }),
    // Arto o coda: un tratto pieno con contorno e filo di luce
    tube: (d, mat, w) => line(d, inkOf(mat), w + width * 2) + line(d, mat[1], w) + `<g transform="translate(${west ? 0.7 : -0.7} -0.7)">${line(d, mat[0], w * 0.3, 0.75)}</g>`,
    // Crepa accesa: solco scuro e luce dentro
    vein: (d, color, w = 1.2) => line(d, '#120a10', w + 1.8, 0.8) + line(d, color, w),
    // Occhi accesi con un filo d'alone
    glare: (d, x, y, color, r = 4) => k.glow(x, y, r, color, 0.55) + k.flat(d, color),
  };
}

export function mobDoc(w, h, draw, { west = false, scale = 2, width = LINE, fine = 1 } = {}) {
  const kit = mobKit(west, width * fine);
  const body = fine > 1 ? `<g transform="scale(${+(1 / fine).toFixed(3)})">${draw(finer(kit, fine))}</g>` : draw(kit);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${kit.defs.join('')}</defs>${body}</svg>`;
}

// Documento a tratto fine, per i Boss
export const fineDoc = (w, h, draw, o) => mobDoc(w, h, draw, { ...o, fine: 2 });

// Ingombro di un pezzo: lo stesso disegno con un pennello che misura. I percorsi sono tutti a coordinate assolute
// (M L Q C H V Z), quindi i punti di controllo bastano
export function boxOf(draws, width = LINE) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const off = [0, 0];
  const grow = (px, py, r) => {
    const [x, y] = [px + off[0], py + off[1]];
    box[0] = Math.min(box[0], x - r); box[1] = Math.min(box[1], y - r);
    box[2] = Math.max(box[2], x + r); box[3] = Math.max(box[3], y + r);
  };
  const path = (d, r = width) => {
    let [x, y] = [0, 0];
    for (const [, cmd, args] of d.matchAll(/([MLQCHV])([^MLQCHVZ]*)/g)) {
      const n = args.match(/-?\d*\.?\d+/g).map(Number);
      if (cmd === 'H') for (const v of n) grow(x = v, y, r);
      else if (cmd === 'V') for (const v of n) grow(x, y = v, r);
      else for (let i = 0; i < n.length; i += 2) grow(x = n[i], y = n[i + 1], r);
    }
    return '';
  };
  const spot = (x, y, r) => { grow(x, y, r + width); return ''; };
  const wide = (d, _, w = 1.3) => path(d, w / 2 + width + 0.6);
  const meter = {
    width, defs: [], at: (dx, dy, draw) => { off[0] += dx; off[1] += dy; draw(); off[0] -= dx; off[1] -= dy; return ''; },
    solid: (d) => path(d), flat: (d) => path(d, 0), line: (d, _, w) => path(d, w / 2), trim: wide, tube: wide, vein: wide, rune: wide,
    dot: spot, ball: spot, glow: (x, y, r) => { grow(x, y, r); return ''; }, gem: (x, y, r) => spot(x, y, r * 1.3), ring: (x, y, rx, ry) => spot(x, y, Math.max(rx, ry) + 1),
    glare: (d, x, y, _, r = 4) => { path(d, 0); grow(x, y, r); return ''; },
  };
  for (const draw of draws) draw(meter);
  if (box[0] === Infinity) return [0, 0, 2, 2];
  const [x, y] = [Math.floor(box[0]) - 1, Math.floor(box[1]) - 1];
  return [x, y, Math.ceil(box[2]) + 1 - x, Math.ceil(box[3]) + 1 - y];
}
