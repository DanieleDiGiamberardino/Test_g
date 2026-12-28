// Zone persistenti con un disegno proprio: Bufera, Fonte di Luce, Barriera d'Aura, trappola esplosiva. Sola lettura.
// Terreno sempre leggibile, bordo a tratti sul raggio vero, mai bianco. Il seme non usa mai la posizione: una
// zona può seguire l'eroe
import { TAU, INK, FLAT, clamp, easeOut, disc, hash, ink, poly, polar, noise, seedOf } from './brush.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow } from './kit/light.js';
import { streak } from './kit/trail.js';
import { novaFire } from './novas.js';

export const passedOf = (o) => (o.duration || 6) - (o.time ?? 3);
export const opening = (o) => easeOut(passedOf(o) / 0.3);
// Si spegne nell'ultimo quarto di secondo invece di sparire
export const fading = (o) => clamp((o.time ?? 3) * 4);
export const frac = (v) => v - Math.floor(v);

// Fiocco a sei punte, senza contorno
function flake(ctx, x, y, s, turn) {
  ctx.beginPath();
  for (let j = 0; j < 3; j++) {
    const angle = (j / 3) * Math.PI + turn;
    ctx.moveTo(x - Math.cos(angle) * s, y - Math.sin(angle) * s);
    ctx.lineTo(x + Math.cos(angle) * s, y + Math.sin(angle) * s);
  }
  ctx.stroke();
}

// Bufera: vento di traverso che trascina neve e schegge; niente spirale, quella è del Turbine
const blizzard = {
  field: true,
  ground(ctx, o, t, { a, now, reduced, own = true }) {
    const r = o.radius * opening(o);
    const alpha = a * fading(o);
    const seed = hash(o.radius, 31);
    blot(ctx, o, r * 0.95, '#7dd3fc', alpha * (own ? 0.15 : 0.08), seed, { wild: 0.1, squash: 1 });
    glow(ctx, o.x, o.y, r * 1.1, '#38a9e0', alpha * 0.16, { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, r, seed, { count: own ? 6 : 3, from: 0.2, to: 0.8 });
    ctx.globalAlpha = alpha * 0.35;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#bae6fd';
    ctx.stroke();
    // Neve accumulata sottovento, allungata dal vento
    for (let i = 0; i < (own ? 7 : 3); i++) {
      const [x, y] = polar(o, noise(seed, i) * TAU, r * (0.25 + noise(seed, i + 10) * 0.5));
      const w = 20 + noise(seed, i + 20) * 16;
      ctx.fillStyle = '#dbeafe';
      ctx.globalAlpha = alpha * 0.4;
      streak(ctx, x + w * 0.4, y, x - w, y + w * 0.28, w * 0.36);
    }
    reach(ctx, o, r, '#bae6fd', alpha * 0.9, seed, { width: own ? 3 : 2, pieces: 12 });
    // Punte di ghiaccio sul bordo
    if (!own) return;
    ctx.fillStyle = '#7dd3fc';
    ctx.globalAlpha = alpha * 0.8;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU + noise(seed, i + 30) * 0.3;
      poly(ctx, [polar(o, angle - 0.035, r), polar(o, angle + 0.02, r * (0.9 - noise(seed, i + 40) * 0.05)), polar(o, angle + 0.05, r)]);
      ctx.fill();
    }
    if (!reduced) front(ctx, o, r * (0.3 + frac(now * 0.5) * 0.68), 12, '#7dd3fc', alpha * 0.16 * (1 - frac(now * 0.5)), seed);
  },
  air(ctx, o, t, { a, now, reduced, own = true }) {
    const r = o.radius * opening(o);
    const alpha = a * fading(o);
    // Raffiche: corrono da destra a sinistra e si spengono ai bordi del cerchio
    for (let i = 0; i < (reduced ? 6 : own ? 15 : 7); i++) {
      const turn = now * (0.75 + noise(i, 5) * 0.5) + noise(i, 6);
      const [k, row] = [frac(turn), noise(hash(i, Math.floor(turn)), 7) * 1.7 - 0.85];
      const half = Math.sqrt(1 - row * row) * r;
      const x = o.x + half * (1 - k * 2);
      const y = o.y + row * r + (k - 0.5) * 26 + Math.sin(k * 7 + i) * 5;
      const len = Math.min(34 + noise(i, 8) * 60, half);
      ctx.fillStyle = i % 3 ? '#bae6fd' : '#38bdf8';
      ctx.globalAlpha = alpha * 0.62 * Math.sin(k * Math.PI);
      streak(ctx, x - len * 0.3, y + 3, Math.min(x + len * 0.7, o.x + half), y - len * 0.16, 3 + noise(i, 9) * 4);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#e0f2fe';
    for (let i = 0; i < (reduced ? 5 : own ? 14 : 6); i++) {
      const turn = now * 0.6 + noise(i, 11);
      const k = frac(turn);
      const row = noise(hash(i, Math.floor(turn)), 12) * 1.6 - 0.8;
      const half = Math.sqrt(1 - row * row) * r;
      ctx.globalAlpha = alpha * 0.9 * Math.sin(k * Math.PI);
      flake(ctx, o.x + half * (0.95 - k * 1.8), o.y + row * r + (k - 0.5) * 34, 2.6 + noise(i, 14) * 2.6, now * 1.4 + i);
    }
    if (reduced || !own) return;
    // Schegge portate dal vento
    for (let i = 0; i < 6; i++) {
      const turn = now * 1.15 + noise(i, 21);
      const k = frac(turn);
      const row = noise(hash(i, Math.floor(turn)), 22) * 1.4 - 0.7;
      const half = Math.sqrt(1 - row * row) * r;
      const [x, y] = [o.x + half * (0.9 - k * 1.8), o.y + row * r + (k - 0.5) * 30];
      ctx.globalAlpha = alpha * Math.sin(k * Math.PI);
      poly(ctx, [[x - 11, y + 3], [x, y - 3], [x + 8, y - 3], [x + 1, y + 2]]);
      ink(ctx, '#7dd3fc', 1.4);
    }
  },
};

// Fonte di Luce: una vasca di pietra incisa a terra, da cui la luce zampilla. La vasca sta sotto l'eroe
const well = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    const open = opening(o);
    const r = o.radius * open;
    const alpha = a * fading(o);
    const seed = hash(o.radius, 41);
    blot(ctx, o, r * 0.95, '#f0b84a', alpha * 0.1, seed, { wild: 0.1, squash: 1 });
    glow(ctx, o.x, o.y, r * 1.05, '#f3bf5a', alpha * 0.24);
    // Rivoli di luce che escono dalla vasca nella pietra
    ctx.lineCap = 'round';
    fissures(ctx, o, r, seed, { count: 7, from: 0.3, to: 0.92 });
    for (const [w, color, k] of [[5, '#3a2508', 0.4], [2, '#fcd34d', reduced ? 0.6 : 0.5 + Math.sin(now * 3) * 0.14]]) {
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    const wave = reduced ? 0.55 : frac(now * 0.7);
    front(ctx, o, r * (0.3 + wave * 0.68), 13, '#86efac', alpha * (1 - wave) * 0.5, seed);
    reach(ctx, o, r, '#fde68a', alpha * 0.9, seed, { width: 3, pieces: 10 });
    const at = { x: o.x, y: o.y + 12 };
    ctx.globalAlpha = alpha;
    disc(ctx, at.x, at.y + 5, 42 * open, FLAT);
    ink(ctx, '#57534e', 3);
    disc(ctx, at.x, at.y, 42 * open, FLAT);
    ink(ctx, '#a8a29e', 2.5);
    // Conci della vasca
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * TAU + 0.2;
      ctx.moveTo(...polar(at, angle, 32 * open, FLAT));
      ctx.lineTo(...polar(at, angle, 41 * open, FLAT));
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#57534e';
    ctx.stroke();
    disc(ctx, at.x, at.y, 32 * open, FLAT);
    ink(ctx, '#b97a1e', 2.5);
    disc(ctx, at.x, at.y + 2, 28 * open, FLAT);
    ink(ctx, '#fcd34d', 0);
    glow(ctx, at.x, at.y, 62 * open, '#ffcf70', alpha * 0.5, { squash: FLAT });
  },
  air(ctx, o, t, { a, now, reduced }) {
    const open = opening(o);
    const alpha = a * open * fading(o);
    // Zampilli ai lati dell'eroe: salgono, si piegano verso fuori e ricadono nella vasca
    for (let i = 0; i < (reduced ? 6 : 14); i++) {
      const side = i % 2 ? 1 : -1;
      const k = frac(now * 0.8 + noise(i, 20));
      const high = 40 + noise(i, 22) * 34;
      const at = (q) => [o.x + side * (14 + q * (14 + noise(i, 21) * 12)), o.y + 10 - Math.sin(q * Math.PI) * high];
      const [x, y] = at(k);
      ctx.globalAlpha = alpha * 0.9 * clamp((1 - k) * 4) * clamp(k * 8);
      ctx.fillStyle = i % 3 ? '#fde68a' : '#86efac';
      streak(ctx, x, y, ...at(Math.max(0, k - 0.16)), 5);
    }
    if (reduced) return;
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < 9; i++) {
      const turn = now * 0.45 + noise(i, 31);
      const k = frac(turn);
      const [x, y] = polar(o, noise(hash(i, Math.floor(turn)), 32) * TAU, o.radius * (0.35 + noise(i, 33) * 0.5));
      ctx.globalAlpha = alpha * 0.7 * Math.sin(k * Math.PI);
      streak(ctx, x, y - k * 34 - 12, x, y - k * 34 + 7, 3.2);
    }
  },
};

// Barriera d'Aura: lastre di luce incise che girano piano attorno alla squadra, alte e strette, mai una cupola piena
const PANES = 9;
const ward = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    const r = o.radius * opening(o);
    const alpha = a * fading(o);
    const seed = hash(o.radius, 51);
    blot(ctx, o, r * 0.95, '#38bdf8', alpha * 0.07, seed, { wild: 0.08, squash: 1 });
    glow(ctx, o.x, o.y, r * 1.08, '#4aa8dc', alpha * 0.17);
    reach(ctx, o, r, '#bae6fd', alpha * 0.9, seed, { width: 3, pieces: 12 });
    // Rune a rombo e tratti lungo il giro interno
    ctx.lineCap = 'round';
    ctx.beginPath();
    const spin = reduced ? 0 : -now * 0.16;
    for (let i = 0; i < 12; i++) {
      const angle = spin + (i / 12) * TAU;
      if (i % 2) {
        ctx.moveTo(...polar(o, angle - 0.1, r * 0.86));
        ctx.lineTo(...polar(o, angle + 0.1, r * 0.86));
        continue;
      }
      ctx.moveTo(...polar(o, angle, r * 0.9));
      for (const [turn, k] of [[0.05, 0.86], [0, 0.82], [-0.05, 0.86], [0, 0.9]]) ctx.lineTo(...polar(o, angle + turn, r * k));
    }
    for (const [w, color, k] of [[4.5, INK, 0.3], [2, '#7dd3fc', 0.7]]) {
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  },
  air(ctx, o, t, { a, now, reduced }) {
    const r = o.radius * opening(o);
    const alpha = a * fading(o);
    const spin = reduced ? 0.2 : now * 0.3;
    ctx.lineJoin = 'round';
    for (let i = 0; i < PANES; i++) {
      const mid = spin + (i / PANES) * TAU;
      const half = (TAU / PANES) * 0.27;
      const shine = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now * 2.2 + i * 1.9);
      const tall = 34 + noise(i, 3) * 10;
      const wall = (turn, h) => { const [x, y] = polar(o, mid + turn * half, r); return [x, y - h]; };
      // Lastra: base a punta, spalle, cuspide
      const shape = (k) => poly(ctx, [wall(0, -5 * k), wall(-k, 5), wall(-k * 0.8, tall * 0.72 * k), wall(0, tall * k), wall(k * 0.8, tall * 0.72 * k), wall(k, 5)]);
      shape(1);
      ctx.globalAlpha = alpha * (0.2 + shine * 0.12);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.globalAlpha = alpha * (0.55 + shine * 0.35);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#bae6fd';
      ctx.stroke();
      if (reduced) continue;
      // Venatura accesa che scorre sulla lastra
      ctx.fillStyle = '#e0f2fe';
      ctx.globalAlpha = alpha * (0.2 + shine * 0.5);
      streak(ctx, ...wall(0, tall * 0.86), ...wall(0, 2), 5);
    }
  },
};

// Trappola: ganasce di ferro aperte su una brace; allo scatto (anello) esplode come il fuoco, con le sue schegge
const mine = {
  field: true,
  ground(ctx, o, t, view) {
    if (t !== null) return novaFire.ground(ctx, o, t, view);
    const { a, now, reduced, own = true } = view;
    const open = opening({ ...o, duration: o.duration || 10 });
    const seed = hash(o.radius, 61);
    const beat = reduced ? 0.6 : 0.5 + 0.5 * Math.sin(now * 6);
    reach(ctx, o, o.radius, '#c98a4b', a * 0.6, seed, { width: 2, pieces: 14 });
    glow(ctx, o.x, o.y, 58, '#ff8a2e', a * (0.24 + beat * 0.2), { own });
    // Solchi di tensione verso il bordo
    ctx.fillStyle = INK;
    ctx.globalAlpha = a * 0.4;
    for (let i = 0; i < (own ? 6 : 0); i++) streak(ctx, ...polar(o, (i / 6) * TAU + 0.5, 38), ...polar(o, (i / 6) * TAU + 0.5, 64), 7);
    ctx.lineJoin = 'round';
    ctx.globalAlpha = a;
    disc(ctx, o.x, o.y + 3, 27, FLAT);
    ink(ctx, '#292524', 3);
    disc(ctx, o.x, o.y, 25, FLAT);
    ink(ctx, '#57534e', 2.5);
    // Denti: due ganasce contrapposte, alti dietro e bassi davanti
    const teeth = own ? 12 : 8;
    for (let i = 0; i < teeth; i++) {
      const angle = ((i + 0.5) / teeth) * TAU;
      const [x, y] = polar(o, angle, 25, FLAT);
      const h = (i % 2 ? 15 : 11) * open;
      const lean = Math.cos(angle) * 6;
      poly(ctx, [[x - 4, y + 1], [x + lean, y - h], [x + 4, y + 1]]);
      ink(ctx, i % 2 ? '#a8a29e' : '#78716c', 2);
    }
    disc(ctx, o.x, o.y - 1, 12, FLAT);
    ink(ctx, '#1c1917', 2);
    poly(ctx, [[o.x - 6, o.y - 3], [o.x, o.y - 13], [o.x + 6, o.y - 3], [o.x, o.y + 3]]);
    ink(ctx, beat > 0.55 ? '#fb923c' : '#c2410c', 2);
    return undefined;
  },
  air(ctx, o, t, view) {
    if (t === null) return;
    novaFire.air(ctx, o, t, view);
    const { a, reduced, own = true } = view;
    // Ganasce strappate: schegge di ferro con la loro traccia
    const s = t * (o.maxLife || 0.6);
    const fly = clamp(s / 0.4);
    if (fly >= 1) return;
    const seed = seedOf(o);
    for (let i = 0; i < (reduced ? 4 : own ? 10 : 5); i++) {
      const angle = (i / 10) * TAU * (reduced || !own ? 2.3 : 1) + noise(seed, i) * 0.5;
      const d = o.radius * (0.2 + easeOut(fly) * (0.5 + noise(seed, i + 20) * 0.28));
      const [x, y] = polar(o, angle, d);
      const lift = Math.sin(fly * Math.PI) * 26;
      ctx.globalAlpha = a * clamp((1 - fly) * 2.4);
      if (!reduced && own) {
        ctx.fillStyle = '#fbbf24';
        streak(ctx, x, y - lift, ...polar(o, angle, d * 0.6), 4);
      }
      const turn = angle + fly * 7;
      const tip = (k, l) => [x + Math.cos(turn + k) * l, y - lift + Math.sin(turn + k) * l];
      poly(ctx, [tip(0, 11), tip(2.3, 5), tip(-2.3, 5)]);
      ink(ctx, i % 2 ? '#a8a29e' : '#57534e', 1.8);
    }
  },
};

export const ZONES_ART = { blizzard, well, ward, mine };
