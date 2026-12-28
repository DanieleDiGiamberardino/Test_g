// Esplosioni attorno a un punto (anelli): stessa ossatura, un tema per elemento. Sola lettura
import {
  TAU, INK, FLAT, clamp, easeOut, seedOf, disc, ink, rim, ringRim, poly, star, cracks, debris, smoke, polar, hash, noise, jagged,
} from './brush.js';
import { blot, fissures, front, reach } from './kit/ground.js';
import { glow, shade } from './kit/light.js';
import { tongue } from './kit/trail.js';

// `core` riempie, `edge` è il fronte; `detail` disegna in aria ciò che distingue il tema
function nova({ core, edge, detail, floor = null }) {
  return {
    ground(ctx, o, t, view) {
      const { a } = view;
      const grow = easeOut(t / 0.4);
      ctx.fillStyle = core;
      ctx.globalAlpha = a * 0.42 * clamp(1 - t * 1.7);
      disc(ctx, o.x, o.y, o.radius * grow);
      ctx.fill();
      ringRim(ctx, o.x, o.y, o.radius * grow, 13 * (1 - t) + 2, edge, a * clamp((1 - t) * 1.7));
      floor?.(ctx, o, t, view);
    },
    air: detail,
  };
}

// Gelo: aghi che crescono lungo il fronte
const novaFrost = nova({
  core: '#bae6fd', edge: '#f0f9ff',
  floor: (ctx, o, t, { a }) => cracks(ctx, o, { count: 9, from: 0.1, to: easeOut(t / 0.3), color: '#e0f2fe', width: 2, alpha: a * clamp((1 - t) * 1.5) }),
  detail(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    const count = reduced ? 9 : 18;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;
      const [x, y] = polar(o, angle, o.radius * easeOut(t / 0.35) * 0.9);
      const h = (20 + noise(seed, i) * 18) * Math.sin(clamp(t * 1.1) * Math.PI);
      ctx.globalAlpha = a * clamp((1 - t) * 2.5);
      poly(ctx, [[x - 6, y], [x + Math.cos(angle) * 11, y - h], [x + 6, y], [x, y + 4]]);
      ink(ctx, i % 2 ? '#7dd3fc' : '#f0f9ff', 2);
    }
  },
});

// Sangue: gocce che tornano verso l'eroe, perché il colpo cura
const novaBlood = nova({
  core: '#881337', edge: '#fb7185',
  detail(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    for (let i = 0; i < (reduced ? 7 : 16); i++) {
      const angle = (i / 16) * TAU + noise(seed, i) + t * 1.6;
      const d = o.radius * (0.95 - 0.15 * noise(seed, i + 5)) * (1 - easeOut(clamp((t - 0.15) / 0.8), 2));
      const [x, y] = polar(o, angle, d);
      const s = 5 + noise(seed, i + 30) * 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = a * clamp((1 - t) * 3);
      poly(ctx, [[-s, 0], [0, -s * 0.6], [s * 2.6, 0], [0, s * 0.6]]);
      ink(ctx, i % 3 ? '#be123c' : '#fb7185', 2);
      ctx.restore();
    }
  },
});

// Fuoco: una palla che si gonfia e si strappa in lingue sparse; a terra resta la bruciatura.
// I tempi sono in secondi: il segno dura più dello scoppio
const novaFire = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.9);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.24);
    const fade = clamp((1 - t) * 1.7);
    shade(ctx, o.x, o.y, o.radius * 1.05 * grow, '#160b07', a * 0.72 * fade);
    blot(ctx, o, o.radius * 0.6 * grow, '#0d0705', a * 0.16 * fade, seed, { wild: 0.5 });
    blot(ctx, o, o.radius * 0.36 * grow, '#0d0705', a * 0.2 * fade, seed + 1, { wild: 0.5 });
    if (!reduced) glow(ctx, o.x, o.y, o.radius * 1.45, '#ff8a2e', a * 0.55 * clamp(1 - s / 0.5), { own });
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own ? 8 : 5, from: 0.1, to: 0.86 });
    for (const [w, color, k] of [[6, INK, 0.5], [2.6, '#ff9d3a', clamp(1.15 - t * 1.25)]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * grow, '#fdba74', a * 0.75 * clamp(1.5 - t * 2), seed, { width: 2 });
    const wave = clamp(1 - s / 0.34);
    front(ctx, o, o.radius * grow, 30 * wave + 4, '#f97316', a * wave * 0.85, seed);
    if (own) front(ctx, o, o.radius * grow * 0.985, 13 * wave + 2, '#fde68a', a * wave, seed);
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || 0.9);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.26);
    // Corpo dello scoppio: tre masse irregolari una dentro l'altra, svuotate in un quarto di secondo
    const ball = clamp(1 - s / 0.26);
    const mass = own ? [[0.66, '#ea580c', 0.85], [0.47, '#fb923c', 0.95], [0.28, '#fef3c7', 1]] : [[0.6, '#ea580c', 0.6]];
    for (const [size, color, k] of mass) blot(ctx, { x: o.x, y: o.y - s * 60 }, o.radius * size * (0.45 + grow * 0.55) * ball ** 0.4, color, a * k * ball, seed + Math.round(size * 90), { wild: 0.7 });
    const life = clamp(s / 0.55);
    if (life < 1) {
      const count = reduced ? 6 : own ? 15 : 8;
      for (const [size, color] of own ? [[1, '#ea580c'], [0.58, '#fcd34d']] : [[1, '#ea580c']]) {
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * TAU + noise(seed, i) * 0.7;
          const [x, y] = polar(o, angle, o.radius * grow * (0.3 + noise(seed, i + 20) * 0.6));
          const h = (30 + noise(seed, i + 40) * 46) * size * Math.sin(clamp(life * 1.05 + 0.1) * Math.PI);
          ctx.globalAlpha = a * clamp((1 - life) * 2.2) * 0.95;
          tongue(ctx, x, y, (8 + noise(seed, i + 60) * 7) * size, Math.max(0, h), Math.cos(angle) * 12 + (reduced ? 0 : Math.sin(s * 26 + i) * 5));
        }
      }
    }
    if (reduced) return;
    glow(ctx, o.x, o.y - 8, o.radius * 1.15, '#ff8a2e', a * 0.9 * clamp(1 - s / 0.3), { own, core: clamp(1 - s / 0.15) });
    if (!own) return;
    smoke(ctx, o, t, { count: 6, alpha: a * 0.26, delay: 0.16, rise: 54, reach: 0.5 });
    debris(ctx, o, clamp(s / 0.6), { count: 9, colors: ['#292524', '#f97316', '#fbbf24'], size: 6, alpha: a });
  },
};

// Luce: raggi che escono da terra e stella al centro
const novaHoly = nova({
  core: '#fde68a', edge: '#fffbeb',
  detail(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    for (let i = 0; i < (reduced ? 6 : 12); i++) {
      const angle = (i / 12) * TAU + 0.13;
      const [x, y] = polar(o, angle, o.radius * easeOut(t / 0.45) * 0.8);
      const h = 74 * clamp(1 - t * 1.2);
      ctx.globalAlpha = a * 0.85 * clamp((1 - t) * 1.8);
      for (const [w, color] of [[11, '#fbbf24'], [5, '#ffffff']]) {
        ctx.fillStyle = color;
        poly(ctx, [[x - w / 2, y], [x, y - h * (0.7 + noise(seed, i) * 0.5)], [x + w / 2, y], [x, y + 5]]);
        ctx.fill();
      }
    }
    ctx.globalAlpha = a * clamp(1 - t * 3);
    ctx.fillStyle = '#ffffff';
    star(ctx, o.x, o.y, o.radius * 0.42, seed, 8, 0.34);
  },
});

function plus(ctx, x, y, s) {
  const w = s * 0.36;
  poly(ctx, [[x - w, y - s], [x + w, y - s], [x + w, y - w], [x + s, y - w], [x + s, y + w], [x + w, y + w], [x + w, y + s], [x - w, y + s], [x - w, y + w], [x - s, y + w], [x - s, y - w], [x - w, y - w]]);
}

// Cura: croci e petali che salgono; il fronte porta il colore della skill
const novaHeal = {
  ground: (ctx, o, t, view) => nova({ core: '#4ade80', edge: o.color }).ground(ctx, o, t, view),
  air(ctx, o, t, { a, reduced }) {
    const seed = seedOf(o);
    for (let i = 0; i < (reduced ? 6 : 14); i++) {
      const [x, y] = polar(o, noise(seed, i) * TAU, o.radius * Math.sqrt(noise(seed, i + 20)) * 0.85, FLAT);
      const rise = t * (55 + noise(seed, i + 40) * 55);
      ctx.globalAlpha = a * clamp(t * 7) * clamp((1 - t) * 2);
      if (i % 3) plus(ctx, x, y - rise, 7 + noise(seed, i + 60) * 5);
      else { ctx.beginPath(); ctx.ellipse(x, y - rise, 8, 4, t * 5 + i, 0, TAU); }
      ink(ctx, i % 3 ? '#86efac' : '#fef9c3', 2.5);
    }
  },
};

// Urlo: fronti sonori spezzati, uno dietro l'altro
const novaShout = {
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = o.color;
    ctx.globalAlpha = a * 0.2 * clamp(1 - t * 1.5);
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius, 2.5, o.color, a * clamp((1 - t) * 1.4));
  },
  air(ctx, o, t, { a, reduced }) {
    ctx.lineCap = 'round';
    for (let i = 0; i < (reduced ? 2 : 4); i++) {
      const k = (t - i * 0.12) / 0.6;
      if (k <= 0 || k >= 1) continue;
      const r = o.radius * (0.15 + easeOut(k, 2) * 0.85);
      rim(ctx, () => {
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const from = (j / 8) * TAU + i * 0.4;
          ctx.moveTo(...polar(o, from, r));
          ctx.arc(o.x, o.y, r, from, from + 0.5);
        }
      }, 7 * (1 - k) + 2, i % 2 ? '#fffbeb' : o.color, a * (1 - k));
    }
  },
};

// Onda di forza arcana: esagono che si dilata deformando l'aria, niente terra spaccata
const force = {
  ground(ctx, o, t, { a }) {
    ctx.fillStyle = '#8b5cf6';
    ctx.globalAlpha = a * 0.3 * clamp(1 - t * 1.7);
    disc(ctx, o.x, o.y, o.radius * easeOut(t / 0.4));
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * easeOut(t / 0.4), 4, '#ddd6fe', a * clamp((1 - t) * 1.6));
  },
  air(ctx, o, t, { a, reduced }) {
    ctx.lineJoin = 'round';
    for (let i = 0; i < (reduced ? 1 : 3); i++) {
      const k = clamp((t - i * 0.08) / 0.7);
      if (!k || k >= 1) continue;
      const r = o.radius * easeOut(k) * 0.98;
      rim(ctx, () => poly(ctx, Array.from({ length: 6 }, (_, j) => polar(o, (j / 6) * TAU + i * 0.26 + t * 0.6, r))), 9 * (1 - k) + 2, i ? '#a78bfa' : '#f5f3ff', a * (1 - k));
    }
  },
};

// Passo Voltaico: scarica al punto di partenza, il corpo è già altrove
const volt = {
  ground(ctx, o, t, { a }) {
    const seed = seedOf(o);
    ringRim(ctx, o.x, o.y, o.radius * easeOut(t / 0.3), 6 * (1 - t) + 1.5, '#c4b5fd', a * clamp((1 - t) * 1.6));
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * TAU + noise(seed, i);
      for (const [w, color, k] of [[7, '#7c3aed', 0.5], [2.5, '#ffffff', 1]]) {
        ctx.globalAlpha = a * k * clamp((1 - t) * 1.8);
        ctx.lineWidth = w;
        ctx.strokeStyle = color;
        jagged(ctx, o.x, o.y, ...polar(o, angle, o.radius * (0.7 + noise(seed, i + 9) * 0.3) * easeOut(t / 0.2)), hash(seed, i, Math.floor(t * 8)), 13);
      }
    }
  },
  air(ctx, o, t, { a }) {
    // Sagoma di luce che si assottiglia verso l'alto
    const k = clamp(1 - t * 1.6);
    for (const [w, color, alpha] of [[34, '#8b5cf6', 0.5], [15, '#ffffff', 0.95]]) {
      ctx.globalAlpha = a * alpha * k;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(o.x, o.y - 24 - t * 40, (w * k) / 2, 34 + t * 60, 0, 0, TAU);
      ctx.fill();
    }
  },
};

// Marchio Eretico: un occhio di brace impresso a terra, non un giudizio dal cielo
const brand = {
  ground(ctx, o, t, { a }) {
    const k = easeOut(t / 0.25);
    ctx.fillStyle = '#7c2d12';
    ctx.globalAlpha = a * 0.35 * clamp((1 - t) * 1.6);
    disc(ctx, o.x, o.y, o.radius * k);
    ctx.fill();
    ringRim(ctx, o.x, o.y, o.radius * k, 5, '#fdba74', a * clamp((1 - t) * 1.8));
  },
  air(ctx, o, t, { a }) {
    const alpha = a * clamp(t * 9) * clamp((1 - t) * 2.2);
    const s = 1.5 - easeOut(t / 0.22) * 0.5;
    const y = o.y - 52;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(o.x - 38 * s, y);
    ctx.quadraticCurveTo(o.x, y - 34 * s, o.x + 38 * s, y);
    ctx.quadraticCurveTo(o.x, y + 34 * s, o.x - 38 * s, y);
    ctx.closePath();
    ink(ctx, '#ea580c', 4);
    disc(ctx, o.x, y, 14 * s);
    ink(ctx, '#fef3c7', 3);
    poly(ctx, [[o.x, y - 13 * s], [o.x + 4 * s, y], [o.x, y + 13 * s], [o.x - 4 * s, y]]);
    ink(ctx, INK, 0);
    rim(ctx, () => {
      ctx.beginPath();
      for (const dx of [-24, 0, 24]) { ctx.moveTo(o.x + dx * s, y - 30 * s); ctx.lineTo(o.x + dx * 1.3 * s, y - 45 * s); }
    }, 4, '#fdba74', alpha, 4);
  },
};

export const NOVAS = { novaFrost, novaBlood, novaFire, novaHoly, novaHeal, novaShout, force, volt, brand };
