// Firme del Chierico: Giudizio Celeste, Sentenza Divina, Miracolo, Stendardo della Luce. Sola lettura
import {
  TAU, INK, FLAT, clamp, easeOut, seedOf, disc, ink, rim, ringRim, poly, flash, debris, polar, noise,
} from '../brush.js';

const GOLD = '#fbbf24';
const LIGHT = '#fef3c7';

// Sigillo: due cerchi, croce e raggi che si completano con `k`
function sigil(ctx, o, r, k, alpha, turn, color = GOLD) {
  ctx.lineCap = 'round';
  rim(ctx, () => { ctx.beginPath(); ctx.arc(o.x, o.y, r, turn, turn + TAU * k); }, 3.5, color, alpha);
  rim(ctx, () => { ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.7, -turn, -turn - TAU * k, true); }, 2, LIGHT, alpha * 0.9, 3);
  rim(ctx, () => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = turn + (i * TAU) / 8;
      ctx.moveTo(...polar(o, angle, r * 0.74));
      ctx.lineTo(...polar(o, angle, r * (0.74 + (i % 2 ? 0.12 : 0.24) * k)));
    }
    for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(...polar(o, angle, r * 0.62 * k));
    }
  }, 3, color, alpha, 3);
}

// Colonna di luce dal cielo, larga `w`
function column(ctx, x, y, w, height, alpha) {
  const gradient = ctx.createLinearGradient(0, y - height, 0, y);
  gradient.addColorStop(0, '#fbbf2400');
  gradient.addColorStop(0.55, '#fde68acc');
  gradient.addColorStop(1, '#fffbeb');
  ctx.globalAlpha = alpha * 0.8;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - w / 2, y - height, w, height);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - w / 5, y - height, w / 2.5, height);
  disc(ctx, x, y, w / 2, 0.45);
  ctx.fill();
}

// Croce di luce stesa a terra
function groundCross(ctx, o, r, width, alpha) {
  for (const [w, color, k] of [[width + 7, INK, 0.35], [width, GOLD, 1], [width * 0.45, '#ffffff', 1]]) {
    ctx.globalAlpha = alpha * k;
    ctx.fillStyle = color;
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      poly(ctx, [[o.x - dx * r - dy * w / 2, o.y - dy * r * 0.8 - dx * w / 2], [o.x + dx * r - dy * w / 2, o.y + dy * r * 0.8 - dx * w / 2],
        [o.x + dx * r + dy * w / 2, o.y + dy * r * 0.8 + dx * w / 2], [o.x - dx * r + dy * w / 2, o.y - dy * r * 0.8 + dx * w / 2]]);
      ctx.fill();
    }
  }
}

function motes(ctx, o, t, a, count = 12) {
  const seed = seedOf(o);
  ctx.fillStyle = LIGHT;
  for (let i = 0; i < count; i++) {
    const [x, y] = polar(o, noise(seed, i) * TAU, o.radius * noise(seed, i + 20) * 0.85, FLAT);
    ctx.globalAlpha = a * clamp((1 - t) * 1.6);
    ctx.fillRect(x - 2, y - t * (70 + noise(seed, i + 40) * 90) - 6, 4, 10);
  }
}

export const judgement = {
  wait(ctx, o, left, { a, now, reduced }) {
    const k = 1 - clamp(left / o.windup);
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * (0.06 + 0.16 * k);
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    sigil(ctx, o, o.radius, easeOut(k * 1.25, 2), a, reduced ? 0 : now * 0.5);
  },
  // Raggio sottile, poi la colonna scende
  fall(ctx, o, left, { a }) {
    const k = 1 - clamp(left / o.windup);
    column(ctx, o.x, o.y, 5 + k * 7, 420, a * (0.25 + k * 0.45));
    const drop = 1 - left / 0.16;
    if (drop > 0) column(ctx, o.x, o.y - (1 - drop) * 380, o.radius * 0.62, 420, a * 0.9);
  },
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = LIGHT;
    ctx.globalAlpha = a * 0.6 * clamp(1 - t * 2);
    disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.2));
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * easeOut(t / 0.35), 12 * (1 - t) + 2, GOLD, a * clamp((1 - t) * 1.6));
    groundCross(ctx, o, o.radius * 1.05 * easeOut(t / 0.2), 20 * (1 - t) + 4, a * clamp((1 - t) * 1.8));
  },
  air(ctx, o, t, { a, reduced }) {
    const k = clamp(1 - t / 0.55);
    if (k) column(ctx, o.x, o.y, o.radius * 0.85 * k, 440, a * Math.min(1, k * 1.5) * (reduced ? 0.6 : 0.95));
    if (!reduced) motes(ctx, o, t, a);
  },
  mark(ctx, o, age, { a }) {
    sigil(ctx, o, o.radius * 0.9, 1, a * clamp((1 - age) * 1.5) * 0.75, 0, age < 0.25 ? GOLD : '#a8a29e');
  },
};

// Spada di luce con la punta in (x, y): `s` = scala
function sword(ctx, x, y, s, alpha) {
  const at = (points) => points.map(([u, v]) => [x + u * s, y + v * s]);
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  poly(ctx, at([[0, 0], [-13, -26], [-11, -150], [11, -150], [13, -26]]));
  ink(ctx, '#fde68a', 4);
  poly(ctx, at([[0, -8], [-6, -28], [-5, -148], [1, -148], [1, -14]]));
  ink(ctx, '#ffffff', 0);
  poly(ctx, at([[-38, -150], [38, -150], [32, -163], [-32, -163]]));
  ink(ctx, '#d97706', 4);
  poly(ctx, at([[-6, -163], [6, -163], [6, -196], [-6, -196]]));
  ink(ctx, '#92400e', 4);
  disc(ctx, x, y - 202 * s, 9 * s);
  ink(ctx, GOLD, 4);
}

// Bilancia di luce sopra al condannato: il piatto pende col tempo
function scales(ctx, o, k, alpha) {
  const y = o.y - 128;
  const tilt = (k - 0.5) * 0.7;
  const arm = 44;
  const ends = [-1, 1].map((side) => [o.x + Math.cos(tilt) * arm * side, y + Math.sin(tilt) * arm * side]);
  rim(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(o.x, y - 14);
    ctx.lineTo(o.x, y + 40);
    ctx.moveTo(...ends[0]);
    ctx.lineTo(...ends[1]);
    for (const [ex, ey] of ends) {
      ctx.moveTo(ex - 13, ey + 26);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex + 13, ey + 26);
    }
  }, 3.5, GOLD, alpha);
  ctx.globalAlpha = alpha;
  for (const [ex, ey] of ends) {
    ctx.beginPath();
    ctx.arc(ex, ey + 25, 15, 0, Math.PI);
    ctx.closePath();
    ink(ctx, '#fde68a', 3);
  }
}

// La seconda spada (attesa più lunga della prima) è più grande
const isSecond = (o) => o.windup > 0.5;

export const verdict = {
  wait(ctx, o, left, { a }) {
    const k = 1 - clamp(left / o.windup);
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * (0.07 + 0.15 * k);
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius, 3, GOLD, a * 0.9);
    ringRim(ctx, o.x, o.y, o.radius * (1 - k * 0.85), 2.5, LIGHT, a * (0.4 + k * 0.5));
  },
  fall(ctx, o, left, { a }) {
    const k = 1 - clamp(left / o.windup);
    const drop = 1 - left / 0.2;
    if (drop <= 0) scales(ctx, o, isSecond(o) ? 0.5 + k * 0.5 : k, a * clamp(k * 5));
    else sword(ctx, o.x, o.y - (1 - drop ** 1.5) * 420, isSecond(o) ? 1.4 : 1, a);
  },
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = LIGHT;
    ctx.globalAlpha = a * 0.55 * clamp(1 - t * 2.2);
    disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.2));
    ctx.fill();
    for (const [from, color, width] of [[0, '#ffffff', 14], [0.08, GOLD, 10]]) {
      if (t >= from) ringRim(ctx, o.x, o.y, o.radius * easeOut((t - from) / 0.4), width * (1 - t) + 2, color, a * clamp((1 - t) * 1.6));
    }
  },
  // La spada resta piantata un istante e si dissolve
  air(ctx, o, t, { a, reduced }) {
    flash(ctx, { ...o, radius: o.radius * 0.8 }, clamp(1 - t / 0.2), a * (reduced ? 0.35 : 0.8), [GOLD, '#fde68a', '#ffffff'], seedOf(o), 9);
    sword(ctx, o.x, o.y + 10, 1.15, a * clamp(1.5 - t * 2.2));
    if (reduced) return;
    motes(ctx, o, t, a, 10);
    debris(ctx, o, t, { count: 9, colors: ['#fde68a', '#d6d3d1'], size: 7, lift: 55, alpha: a });
  },
  // Un solco per spada: `nth` li incrocia
  mark(ctx, o, age, { a, nth = 0 }) {
    const fade = a * clamp((1 - age) * 3);
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale(1, 0.8);
    ctx.rotate(nth % 2 ? -0.7 : 0.7);
    for (const [w, color, k] of [[17, INK, 0.8], [10, '#44403c', 1], [4, age < 0.3 ? '#fde68a' : '#78716c', 1]]) {
      ctx.globalAlpha = fade * k;
      const r = o.radius * (nth % 2 ? 0.95 : 0.78);
      poly(ctx, [[-r, 0], [0, -w / 2], [r, 0], [0, w / 2]]);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  },
};

// Ala: cinque penne a ventaglio. `open` 0 = chiusa sul corpo, 1 = spiegata
function wing(ctx, x, y, side, open, alpha) {
  for (let i = 5; i >= 0; i--) {
    const angle = -0.35 - i * (0.1 + open * 0.2);
    const len = 80 - i * 6;
    const [ux, uy] = [Math.cos(angle) * side, Math.sin(angle)];
    const at = (d, s) => [x + ux * d - uy * s * side, y + uy * d + ux * s * side];
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(...at(6, 0));
    ctx.quadraticCurveTo(...at(len * 0.6, -15), ...at(len, 0));
    ctx.quadraticCurveTo(...at(len * 0.6, 12), ...at(6, 0));
    ink(ctx, i % 2 ? '#fef9c3' : '#ffffff', 2.5);
  }
}

function dome(ctx, x, y, r, alpha) {
  const path = () => { ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.08, 0, Math.PI, TAU); ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI); ctx.closePath(); };
  path();
  ctx.globalAlpha = alpha * 0.22;
  ctx.fillStyle = '#fde68a';
  ctx.fill();
  rim(ctx, path, 3, '#fde68a', alpha);
  ctx.globalAlpha = alpha * 0.8;
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r * 0.9, 0, Math.PI * 1.12, Math.PI * 1.4);
  ctx.stroke();
}

function feathers(ctx, o, t, a) {
  const seed = seedOf(o);
  for (let i = 0; i < 9; i++) {
    const x = o.x + (noise(seed, i) - 0.5) * 150 + Math.sin(t * 8 + i) * 12;
    const y = o.y - 100 + t * 120 * (0.6 + noise(seed, i + 9) * 0.6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 7 + i) * 0.8);
    ctx.globalAlpha = a * clamp(t * 5) * clamp((1 - t) * 2.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.5, 0, 0, TAU);
    ink(ctx, '#ffffff', 2);
    ctx.restore();
  }
}

export const miracle = {
  ground(ctx, o, t, { a }) {
    for (const [from, color, width] of [[0, '#fffbeb', 12], [0.12, '#fde68a', 9]]) {
      const k = clamp((t - from) / 0.6);
      if (k) ringRim(ctx, o.x, o.y + 6, 50 + easeOut(k) * 170, width * (1 - k) + 1.5, color, a * (1 - k), FLAT);
    }
    sigil(ctx, { x: o.x, y: o.y + 6 }, 52, easeOut(t / 0.2), a * clamp((1 - t) * 2), 0);
  },
  // Ali che si chiudono sull'eroe, si riaprono, e la cupola si accende
  air(ctx, o, t, { a, reduced }) {
    const open = t < 0.22 ? 1 - easeOut(t / 0.22) : easeOut((t - 0.3) / 0.25);
    const alpha = a * clamp(t * 14) * clamp((1 - t) * 2.2);
    column(ctx, o.x, o.y + 6, 46 * clamp(1 - t * 2) + 4, 360, a * clamp(1 - t * 2.6) * 0.75);
    for (const side of [-1, 1]) wing(ctx, o.x + side * 8, o.y - 18, side, open, alpha);
    if (t > 0.2) dome(ctx, o.x, o.y + 6, 74 * easeOut((t - 0.2) / 0.18), a * clamp((1 - t) * 2.4));
    if (!reduced) feathers(ctx, o, t, a);
  },
};

// La stessa luce su ogni compagno raggiunto
export const blessed = {
  ground: miracle.ground,
  air(ctx, o, t, { a, reduced }) {
    column(ctx, o.x, o.y + 6, 30 * clamp(1 - t * 1.4) + 4, 360, a * clamp(1 - t * 1.4) * 0.8);
    if (t > 0.1) dome(ctx, o.x, o.y + 6, 50 * easeOut((t - 0.1) / 0.2), a * clamp((1 - t) * 2.4));
    if (!reduced) feathers(ctx, o, t, a);
  },
};

export const lightbanner = {
  field: true,
  ground(ctx, o, t, { a, now, reduced }) {
    const passed = (o.duration || 12) - (o.time ?? 6);
    const open = easeOut((passed - 0.12) / 0.3);
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = a * 0.14 * open;
    disc(ctx, o.x, o.y, o.radius * open);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * open, 3, GOLD, a * 0.9);
    // Raggi che girano piano e onda a ogni impulso (uno al secondo)
    const spin = reduced ? 0 : now * 0.25;
    ctx.fillStyle = LIGHT;
    for (let i = 0; i < 12; i++) {
      const angle = spin + (i * TAU) / 12;
      ctx.globalAlpha = a * 0.55 * open;
      poly(ctx, [polar(o, angle - 0.045, o.radius * 0.8), polar(o, angle, o.radius * (i % 2 ? 0.9 : 0.97)), polar(o, angle + 0.045, o.radius * 0.8)]);
      ctx.fill();
    }
    const beat = passed % 1;
    if (open) ringRim(ctx, o.x, o.y, o.radius * easeOut(beat / 0.6), 6 * (1 - beat) + 1, LIGHT, a * clamp(1 - beat * 1.5) * 0.8);
  },
  // Gonfalone bianco e oro, verticale: non si confonde con lo Stendardo del Guerriero. Segue l'eroe, al suo fianco
  air(ctx, area, t, { a, now, reduced }) {
    const o = { ...area, x: area.x - 40, y: area.y - 4 };
    const passed = (o.duration || 12) - (o.time ?? 6);
    const ray = clamp(1 - passed / 0.5);
    if (ray) column(ctx, o.x, o.y, 60 * ray, 430, a * ray);
    const drop = easeOut(passed / 0.16, 2);
    const y = o.y - (1 - drop) * 260;
    const top = y - 132;
    const alpha = a * clamp(passed * 12) * clamp((o.time ?? 6) * 3);
    const halo = reduced ? 1 : 1 + Math.sin(now * 3) * 0.06;
    ctx.globalAlpha = alpha * 0.5;
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < 10; i++) {
      const at = { x: o.x, y: top + 2 };
      const angle = (i * TAU) / 10;
      poly(ctx, [polar(at, angle - 0.12, 14), polar(at, angle, 31 * halo), polar(at, angle + 0.12, 14)]);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = INK;
    ctx.fillRect(o.x - 4, top, 8, 134);
    ctx.fillRect(o.x - 27, top + 11, 54, 7);
    ctx.fillStyle = GOLD;
    ctx.fillRect(o.x - 2, top + 1, 4, 131);
    ctx.fillRect(o.x - 25, top + 13, 50, 3);
    const sway = (k) => (reduced ? 0 : Math.sin(now * 2.6 - k * 2) * 5 * k);
    poly(ctx, [[o.x - 22, top + 17], [o.x + 22, top + 17], [o.x + 22 + sway(0.6), top + 58], [o.x + 20 + sway(1), top + 86], [o.x + sway(0.9), top + 74], [o.x - 20 + sway(1), top + 86], [o.x - 22 + sway(0.6), top + 58]]);
    ink(ctx, '#fffbeb');
    ctx.fillStyle = '#d97706';
    ctx.fillRect(o.x - 3 + sway(0.4), top + 25, 6, 34);
    ctx.fillRect(o.x - 12 + sway(0.4), top + 34, 24, 6);
    disc(ctx, o.x, top - 2, 7);
    ink(ctx, GOLD);
  },
};
