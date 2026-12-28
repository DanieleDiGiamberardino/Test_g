// Texture organiche del terreno, generate una volta: tile che si ripete senza giunte e velatura larga
// per tutta la regione. Senza DOM restituiscono `null` e resta il colore di fondo
import { hash } from '../vfx/seed.js';

const SIZE = 512;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const smooth = (t) => t * t * (3 - 2 * t);

// Per ogni pixel di un lato: cella, cella dopo (il reticolo si richiude) e quota sfumata tra le due
function axis(size, cells) {
  const [from, to, mix] = [new Uint16Array(size), new Uint16Array(size), new Float32Array(size)];
  for (let i = 0; i < size; i++) {
    const at = (i / size) * cells;
    from[i] = Math.floor(at);
    to[i] = (from[i] + 1) % cells;
    mix[i] = smooth(at - from[i]);
  }
  return { from, to, mix };
}

// Rumore a ottave 0..1 su `size`×`size` pixel, senza giunte. `wide` infittisce le celle in orizzontale
export function field(size, period, seed, octaves, wide = 1) {
  const out = new Float32Array(size * size);
  const total = 2 - 2 ** (1 - octaves);
  for (let o = 0; o < octaves; o++) {
    const rows = period * 2 ** o;
    const cols = rows * wide;
    const grid = new Float32Array(rows * cols);
    for (let i = 0; i < grid.length; i++) grid[i] = (hash(seed + o * 17, i, rows) % 4096) / 4096;
    const [h, v] = [axis(size, cols), axis(size, rows)];
    const weight = 1 / 2 ** o / total;
    for (let y = 0, i = 0; y < size; y++) {
      const [top, low, fy] = [v.from[y] * cols, v.to[y] * cols, v.mix[y]];
      for (let x = 0; x < size; x++, i++) {
        const [a, b, fx] = [h.from[x], h.to[x], h.mix[x]];
        const t = grid[top + a] + (grid[top + b] - grid[top + a]) * fx;
        const u = grid[low + a] + (grid[low + b] - grid[low + a]) * fx;
        out[i] += (t + (u - t) * fy) * weight;
      }
    }
  }
  return out;
}

function canvasOf(size) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

// `color(put, i, x, y)`: `put(r, g, b, a)` scrive il pixel
function pixels(size, color) {
  const canvas = canvasOf(size);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const { data } = image;
  let at = 0;
  const put = (r, g, b, a) => { data[at] = r; data[at + 1] = g; data[at + 2] = b; data[at + 3] = a; };
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) { at = i * 4; color(put, i, x, y); }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// 256 tinte tra le tappe
function ramp(stops) {
  const colors = stops.map(rgb);
  return Array.from({ length: 256 }, (_, i) => {
    const at = (i / 256) * (colors.length - 1);
    const [a, b] = [colors[Math.floor(at)], colors[Math.floor(at) + 1]];
    return a.map((v, n) => v + (b[n] - v) * (at % 1));
  });
}

// Grana a blocchi di 2 px, −0,5..0,5: più fine tremerebbe con la camera
let speckle = null;
function grainAt(x, y) {
  speckle ||= Float32Array.from({ length: 65536 }, (_, i) => (hash(i, 5) % 256) / 255 - 0.5);
  return speckle[((y >> 1) & 255) * 256 + ((x >> 1) & 255)];
}

// Ogni terreno dà la quota della tinta, 0..1
const KINDS = {
  grass() {
    // La seconda, più fitta in orizzontale, fa i fili in piedi
    const [wide, fine] = [field(SIZE, 5, 11, 4), field(SIZE, 26, 29, 3, 3)];
    return (i) => 0.5 + (wide[i] - 0.5) * 1.25 + (fine[i] - 0.5) * 0.5;
  },
  sand() {
    const [wide, warp, where] = [field(SIZE, 4, 41, 4), field(SIZE, 5, 53, 2), field(SIZE, 6, 67, 2)];
    // Increspature del vento: onde piegate, solo a chiazze
    return (i, x, y) => {
      const wave = Math.sin(((y / SIZE) * 26 + (x / SIZE) * 4 + warp[i] * 5) * Math.PI * 2);
      const patch = Math.max(0, Math.min(1, (where[i] - 0.4) * 4));
      return 0.5 + (wide[i] - 0.5) * 1.05 + (wave > 0 ? wave * 0.75 : wave) * 0.1 * patch;
    };
  },
  // Cuscini di muschio che salgono sulla pietra: toni bassi lisci, alti a grumi
  moss() {
    const [wide, clump, fine] = [field(SIZE, 5, 151, 4), field(SIZE, 17, 163, 3), field(SIZE, 48, 173, 2)];
    return (i) => {
      const cushion = Math.max(0, clump[i] - 0.48) * 1.5;
      return 0.46 + (wide[i] - 0.5) * 1.1 + cushion * 0.55 + (fine[i] - 0.5) * (0.14 + cushion * 0.5);
    };
  },
  // Neve portata dal vento: gobbe larghe con un filo d'ombra sottovento
  snow() {
    const [wide, warp, fine] = [field(SIZE, 4, 181, 3), field(SIZE, 5, 191, 3), field(SIZE, 40, 197, 2)];
    return (i, x, y) => {
      const drift = Math.sin(((y / SIZE) * 7 + (x / SIZE) * 3 + warp[i] * 3.4) * Math.PI * 2);
      return 0.56 + (wide[i] - 0.5) * 0.95 + drift * 0.09 + (fine[i] - 0.5) * 0.12;
    };
  },
  // Lastroni di roccia raffreddata: gradini netti e giunture dove il rumore passa per la metà
  basalt() {
    const [wide, plate, fine] = [field(SIZE, 5, 211, 4), field(SIZE, 8, 223, 3), field(SIZE, 34, 227, 3)];
    return (i) => {
      const step = Math.floor(plate[i] * 9) / 9;
      const seam = Math.max(0, 1 - Math.abs(plate[i] - 0.5) * 30);
      return 0.5 + (wide[i] - 0.5) * 0.7 + (step - 0.45) * 0.75 + (fine[i] - 0.5) * 0.34 - seam * 0.15;
    };
  },
};

const tiles = new Map();
export function detailTile({ kind, stops, grain }) {
  if (typeof document === 'undefined') return null;
  const key = kind + stops.join();
  if (!tiles.has(key)) {
    const [tone, colors] = [KINDS[kind](), ramp(stops)];
    tiles.set(key, pixels(SIZE, (put, i, x, y) => {
      const c = colors[Math.max(0, Math.min(255, (tone(i, x, y) * 256) | 0))];
      const g = grainAt(x, y) * grain;
      put(c[0] + g, c[1] + g, c[2] + g, 255);
    }));
  }
  return tiles.get(key);
}

// Sporcizia trasparente per strade e piazze: chiazze scure e chiare
const DIRT = { dark: [82, 40, 22], light: [255, 240, 208] };
const grits = new Map();
export function gritTile({ dark, light } = DIRT) {
  if (typeof document === 'undefined') return null;
  const key = `${dark}|${light}`;
  if (grits.has(key)) return grits.get(key);
  const tone = field(SIZE, 9, 83, 5);
  const grit = pixels(SIZE, (put, i, x, y) => {
    const k = (tone[i] - 0.5) * 2 + grainAt(x, y) * 0.14;
    if (k < 0) put(...dark, -k * 130);
    else put(...light, k * 90);
  });
  grits.set(key, grit);
  return grit;
}

// Toni larghi mai ripetuti: un'immagine piccola che il canvas ingrandisce sfumandola
const WIDE = 160;
export function macroLayer({ dark, light, strength }, seed) {
  if (typeof document === 'undefined') return null;
  const [broad, mid] = [field(WIDE, 4, seed, 3), field(WIDE, 11, seed + 5, 2)];
  return pixels(WIDE, (put, i) => {
    const k = (broad[i] - 0.5) * 2.2 + (mid[i] - 0.5) * 0.7;
    put(...(k < 0 ? dark : light), Math.min(1, Math.abs(k)) * strength * (k < 0 ? 255 : 190));
  });
}

// Nuvole: chiazze larghe e morbide di un solo colore, con cielo libero in mezzo
const clouds = new Map();
export function cloudTile(tint) {
  if (typeof document === 'undefined') return null;
  const key = String(tint);
  if (clouds.has(key)) return clouds.get(key);
  const tone = field(256, 3, 131, 4);
  clouds.set(key, pixels(256, (put, i) => put(...tint, smooth(Math.max(0, Math.min(1, (tone[i] - 0.5) * 4.5))) * 255)));
  return clouds.get(key);
}

// Strisce sfumate da stirare: `haze` cala verso il basso, `gust` svanisce ai quattro lati
const strips = new Map();
export function softStrip(kind, color) {
  if (typeof document === 'undefined') return null;
  const key = kind + color;
  if (!strips.has(key)) {
    const size = 64;
    strips.set(key, pixels(size, (put, i, x, y) => {
      const [u, v] = [(x + 0.5) / size, (y + 0.5) / size];
      const a = kind === 'haze' ? smooth(1 - v) : smooth(u) * smooth(Math.min(1, (1 - u) * 5)) * Math.sin(v * Math.PI) ** 2;
      put(...color, a * 255);
    }));
  }
  return strips.get(key);
}
