// Pennelli condivisi dei VFX: tutto a contorno d'inchiostro, come gli sprite. Nessuna casualità
import { hash, noise, jagged } from './seed.js';

export const TAU = Math.PI * 2;
export const INK = '#14141c';
// Schiacciamento 3/4 di ciò che sta per terra; i raggi del danno restano cerchi veri
export const FLAT = 0.62;
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const easeOut = (t, power = 3) => 1 - (1 - clamp(t)) ** power;
export const seedOf = (o) => hash(o.x, o.y, o.radius);
export const polar = (o, angle, r, squash = 1) => [o.x + Math.cos(angle) * r, o.y + Math.sin(angle) * r * squash];

export function disc(ctx, x, y, r, squash = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, r), Math.max(0, r) * squash, 0, 0, TAU);
}

// Riempie e, se serve, ripassa il bordo d'inchiostro
export function ink(ctx, fill, width = 2.5) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (!width) return;
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

// Contorno chiaro su uno scuro: si legge su ogni terreno. `path` traccia, qui si dipinge
export function rim(ctx, path, width, color, alpha, extra = 5) {
  for (const [w, c, k] of [[width + extra, INK, 0.4], [width, color, 1]]) {
    ctx.globalAlpha = alpha * k;
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    path();
    ctx.stroke();
  }
}

export const ringRim = (ctx, x, y, r, width, color, alpha, squash = 1) => rim(ctx, () => disc(ctx, x, y, r, squash), width, color, alpha);

export function poly(ctx, points, close = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
  if (close) ctx.closePath();
}

// Sagoma irregolare: `rough` = quanto rientrano gli spigoli
export function chunk(ctx, x, y, r, seed, spin, sides = 9, rough = 0.28) {
  poly(ctx, Array.from({ length: sides }, (_, i) => {
    const a = spin + (i / sides) * TAU;
    const d = r * (1 - noise(seed, i) * rough);
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }));
}

// Lampo a punte: raggi lunghi e corti alternati
export function star(ctx, x, y, r, seed, spikes, inner = 0.56) {
  poly(ctx, Array.from({ length: spikes * 2 }, (_, i) => {
    const angle = (i / (spikes * 2)) * TAU + noise(seed, 200);
    const d = i % 2 ? r * inner : r * (0.8 + noise(seed, i + 210) * 0.4);
    return [x + Math.cos(angle) * d, y + Math.sin(angle) * d * 0.86];
  }));
  ctx.fill();
}

// Tre stelle una dentro l'altra, dal colore al bianco
export function flash(ctx, o, k, alpha, colors, seed, spikes = 11) {
  if (k <= 0) return;
  colors.forEach((color, i) => {
    ctx.globalAlpha = alpha * Math.min(1, k * 1.8) * (0.75 + i * 0.12);
    ctx.fillStyle = color;
    star(ctx, o.x, o.y - 8, o.radius * (0.8 - i * 0.2) * (0.55 + k * 0.45), seed, spikes);
  });
}

// Crepe a raggiera con bordo scuro, da `from` a `to` (quote del raggio)
export function cracks(ctx, o, { count = 9, from = 0.32, to = 0.96, color, width = 4, alpha = 1, seed = seedOf(o), start = 0, spread = TAU }) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [w, c, k] of [[width + 7, INK, 0.7], [width, color, 1]]) {
    for (let i = 0; i < count; i++) {
      const angle = start + (spread * (i + (spread < TAU ? 0.5 : 0))) / count + noise(seed, i + 1) * 0.5;
      const len = o.radius * to * (0.68 + noise(seed, i + 20) * 0.32);
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      jagged(ctx, ...polar(o, angle, o.radius * from, 0.9), ...polar(o, angle, len, 0.9), hash(seed, i, 7), o.radius * 0.05, 5);
    }
  }
}

// Detriti in volo: partono dal centro, salgono e ricadono
export function debris(ctx, o, t, { count = 12, colors, size = 9, lift = 70, reach = 1.1, alpha = 1, sides = 6, seed = seedOf(o) }) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + noise(seed, i) * 0.6;
    const d = o.radius * (0.45 + noise(seed, i + 20) * 0.6) * t * reach;
    const [x, y] = polar(o, angle, d, FLAT);
    ctx.globalAlpha = alpha * clamp((1 - t) * 3);
    chunk(ctx, x, y - Math.sin(t * Math.PI) * lift * (0.6 + noise(seed, i + 9)), size * (0.6 + noise(seed, i + 80) * 0.8), hash(seed, i), t * 9 + i, sides, 0.4);
    ink(ctx, colors[i % colors.length]);
  }
}

// Sbuffi che si allargano e salgono
export function smoke(ctx, o, t, { count = 8, colors = ['#44403c', '#6b625c'], alpha = 0.5, rise = 60, reach = 0.4, delay = 0, seed = seedOf(o) }) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + noise(seed, i + 40);
    const [x, y] = polar(o, angle, o.radius * (0.12 + t * reach), FLAT);
    ctx.globalAlpha = alpha * clamp((t - delay) * 6) * clamp((1 - t) * 1.4);
    ctx.fillStyle = colors[i % colors.length];
    disc(ctx, x, y - t * rise, o.radius * (0.1 + noise(seed, i + 60) * 0.08) * (0.7 + t));
    ctx.fill();
  }
}

// Sfuma tra tappe di colore: `stops` = [[quota, [r, g, b]], …]
export function blend(stops, k) {
  const at = clamp(k);
  const i = Math.max(1, stops.findIndex(([edge]) => at <= edge));
  const [from, a] = stops[i - 1];
  const [to, b] = stops[i];
  const mix = (at - from) / (to - from);
  return `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * mix)).join(', ')})`;
}

// Mezzaluna piena: la lama di un fendente. `half` = metà ampiezza, `thick` = spessore al centro
export function crescent(ctx, r, half, thick) {
  const steps = Math.max(6, Math.ceil(half * 6));
  const edge = (sign) => Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps;
    const angle = sign * (-half + 2 * half * k);
    const d = sign > 0 ? r : r - thick * Math.sin(k * Math.PI);
    return [Math.cos(angle) * d, Math.sin(angle) * d];
  });
  poly(ctx, [...edge(1), ...edge(-1)]);
}

export { hash, noise, jagged };
