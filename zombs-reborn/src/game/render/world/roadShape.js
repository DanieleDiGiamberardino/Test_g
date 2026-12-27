// Dalle spezzate delle zone a tracciati morbidi. Puro e deterministico: stesso seed, stessa forma.
// Lo scostamento resta entro 14 px, così la strada non finisce mai sotto un ostacolo
import { RNG } from '../../../core/RNG.js';

export const ROAD_DRIFT = 14;
// Scostamento massimo dello smusso a un angolo e dell'ondulazione di un tratto
const CORNER = 10;
const WAVE = 12;
const STEP = 20;

const segment = ([ax, ay], [bx, by]) => {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  return { ax, ay, ux: (bx - ax) / length, uy: (by - ay) / length, length };
};

// Quanto si taglia prima e dopo ogni vertice interno per arrotondarlo
function cornerCuts(segments) {
  const cuts = new Array(segments.length + 1).fill(0);
  for (let v = 1; v < segments.length; v++) {
    const a = segments[v - 1];
    const b = segments[v];
    const sin = Math.abs(a.ux * b.uy - a.uy * b.ux);
    cuts[v] = Math.min(a.length * 0.4, b.length * 0.4, (CORNER * 4) / Math.max(sin, 0.3));
  }
  return cuts;
}

// `waves: false` lascia dritti i tratti (sentieri stretti)
export function curveLine(line, seed, { waves = true, corners = true } = {}) {
  const rng = new RNG(seed);
  const segments = line.slice(1).map((p, i) => segment(line[i], p));
  const cuts = corners ? cornerCuts(segments) : new Array(segments.length + 1).fill(0);
  const out = [];
  segments.forEach((s, i) => {
    const from = cuts[i];
    const span = s.length - cuts[i + 1] - from;
    const count = Math.max(1, Math.ceil(span / STEP));
    const half = Math.max(1, Math.round(span / 300));
    const amp = waves ? Math.min(WAVE, span / 20) * rng.range(0.6, 1) * (rng.chance(0.5) ? -1 : 1) : 0;
    for (let k = 0; k <= count; k++) {
      const u = k / count;
      const d = from + span * u;
      const off = amp * Math.sin(Math.PI * u) * Math.sin(Math.PI * half * u);
      out.push([s.ax + s.ux * d - s.uy * off, s.ay + s.uy * d + s.ux * off]);
    }
    const cut = cuts[i + 1];
    if (!cut) return;
    // Raccordo: curva quadratica che ha per controllo il vertice
    const next = segments[i + 1];
    const [px, py] = line[i + 1];
    const ax = px - s.ux * cut;
    const ay = py - s.uy * cut;
    const bx = px + next.ux * cut;
    const by = py + next.uy * cut;
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      const q = 1 - t;
      out.push([q * q * ax + 2 * q * t * px + t * t * bx, q * q * ay + 2 * q * t * py + t * t * by]);
    }
  });
  return out;
}

// Bordi irregolari attorno al tracciato: mai più larghi di `half + jitter * 0.6`
export function ribbonEdges(points, half, seed, jitter = 4) {
  const rng = new RNG(seed);
  const left = [];
  const right = [];
  let l = 0;
  let r = 0;
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / length;
    const ny = (bx - ax) / length;
    l = (l + rng.range(-1, 0.6)) / 2;
    r = (r + rng.range(-1, 0.6)) / 2;
    const wl = half + l * jitter;
    const wr = half + r * jitter;
    left.push([x + nx * wl, y + ny * wl]);
    right.push([x - nx * wr, y - ny * wr]);
  });
  return { left, right };
}
