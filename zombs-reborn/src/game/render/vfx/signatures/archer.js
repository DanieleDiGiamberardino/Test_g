// Firme dell'Arciere: Tiro Mortale, Rete del Cacciatore, Diluvio d'Acciaio. Sola lettura
import { SKILL_BY_ID } from '../../../../data/config.js';
import {
  TAU, INK, clamp, easeOut, disc, ink, rim, ringRim, poly, flash, seedOf, polar, noise,
} from '../brush.js';
import { arrowField } from '../rains.js';

// Traccia del colpo (`slash` in linea): lama di luce lunga quanto la corsa della freccia, così i fori si
// aprono quando ci passa; poi si assottiglia, con onde lungo la corsa
export const deadshot = {
  air(ctx, o, t, { a, reduced }) {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angle);
    const reach = Math.min(o.radius, 40 + t * o.maxLife * SKILL_BY_ID.deadshot.speed);
    const thin = clamp((1 - t) * 1.6);
    for (const [w, color, k] of [[30, INK, 0.3], [23, '#f59e0b', 0.75], [12, '#fef3c7', 1], [4, '#ffffff', 1]]) {
      ctx.globalAlpha = a * k * thin;
      ctx.fillStyle = color;
      const half = (w / 2) * (0.25 + thin * 0.75);
      poly(ctx, [[16, 0], [60, -half], [reach - 20, -half], [reach + 14, 0], [reach - 20, half], [60, half]]);
      ctx.fill();
    }
    if (!reduced) {
      for (let d = 90, i = 0; d < reach; d += 95, i++) {
        const k = clamp((t * o.maxLife - (d - 40) / SKILL_BY_ID.deadshot.speed) / 0.3);
        ctx.save();
        ctx.translate(d, 0);
        ctx.scale(0.36, 1);
        ringRim(ctx, 0, 0, 12 + easeOut(k) * 32, 4, '#fde68a', a * (1 - k));
        ctx.restore();
      }
    }
    ctx.restore();
    // Vampata all'arco
    const [x, y] = polar(o, o.angle, 30);
    flash(ctx, { x, y, radius: 52 }, clamp(1 - t / 0.22), a, ['#f59e0b', '#ffffff'], seedOf(o), 7);
  },
};

// Foro di luce su ogni nemico trapassato
export const pierced = {
  air(ctx, o, t, { a }) {
    flash(ctx, { x: o.x, y: o.y + 8, radius: o.radius * 1.3 }, clamp(1 - t * 1.6), a, ['#f59e0b', '#fef3c7'], seedOf(o), 6);
    const r = o.radius * (0.35 + easeOut(t) * 0.75);
    ringRim(ctx, o.x, o.y, r, 5 * (1 - t) + 1.5, '#fde68a', a * (1 - t));
    ctx.globalAlpha = a * clamp(1 - t * 1.3);
    disc(ctx, o.x, o.y, o.radius * 0.24 * (1 - t));
    ink(ctx, '#ffffff', 3);
  },
};

const SPOKES = 12;

// Trama della rete: raggi e fili tesi. `sag` = quanto cedono i fili, `h` = altezza da terra
function mesh(ctx, o, r, { sag, h = 0, squash = 1, turn = 0 }) {
  const at = (i, k) => {
    const [x, y] = polar(o, turn + (i * TAU) / SPOKES, r * k, squash);
    return [x, y - h];
  };
  ctx.beginPath();
  for (let i = 0; i < SPOKES; i++) {
    ctx.moveTo(...at(i, 0));
    ctx.lineTo(...at(i, 1));
  }
  for (const k of [0.27, 0.52, 0.77, 1]) {
    ctx.moveTo(...at(0, k));
    for (let i = 1; i <= SPOKES; i++) ctx.quadraticCurveTo(...at(i - 0.5, k * sag), ...at(i, k));
  }
  return at;
}

function weights(ctx, at, size) {
  for (let i = 0; i < SPOKES; i++) {
    const [x, y] = at(i, 1);
    disc(ctx, x, y, size);
    ink(ctx, '#78716c', 2.5);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(x - size * 0.5, y - size * 0.6, size * 0.6, size * 0.5);
  }
}

const OPEN = 0.17;

export const huntnet = {
  ground(ctx, o, t, { a, reduced }) {
    // Ombra della rete in volo, poi il tonfo dei pesi
    if (t < OPEN) {
      ctx.globalAlpha = a * 0.35;
      ctx.fillStyle = INK;
      disc(ctx, o.x, o.y, o.radius * easeOut(t / OPEN));
      ctx.fill();
      return;
    }
    const k = (t - OPEN) / (1 - OPEN);
    ringRim(ctx, o.x, o.y, o.radius * (0.92 + easeOut(k) * 0.16), 9 * (1 - k) + 1, '#d9f99d', a * clamp((1 - k) * 1.6));
    if (reduced) return;
    const seed = seedOf(o);
    ctx.fillStyle = '#d6cfc4';
    for (let i = 0; i < SPOKES; i++) {
      const [x, y] = polar(o, (i * TAU) / SPOKES, o.radius * (1 + k * 0.14));
      ctx.globalAlpha = a * 0.5 * clamp(1 - k * 1.5);
      disc(ctx, x, y - k * 12, 8 + k * 16 + noise(seed, i) * 5);
      ctx.fill();
    }
  },
  // Arrotolata, si apre in aria mentre cala
  air(ctx, o, t, { a }) {
    if (t >= OPEN) return;
    const k = t / OPEN;
    const h = (1 - k ** 1.6) * 210;
    const turn = (1 - k) * 2.4;
    ctx.lineCap = 'round';
    let at;
    rim(ctx, () => { at = mesh(ctx, o, o.radius * (0.14 + easeOut(k, 2) * 0.86), { sag: 1.06, h, turn }); }, 3, '#d9f99d', a, 3);
    ctx.globalAlpha = a;
    weights(ctx, at, 7);
  },
  // Corde tese finché dura lo stordimento (3 s, quanto l'impatto)
  mark(ctx, o, age, { a, now, reduced }) {
    // Finché la rete è in volo a terra non c'è ancora
    if (age * 3 < OPEN * 1.2) return;
    const fade = a * clamp((1 - age) * 6);
    ctx.fillStyle = '#365314';
    ctx.globalAlpha = fade * 0.2;
    disc(ctx, o.x, o.y, o.radius);
    ctx.fill();
    ctx.lineCap = 'round';
    const pull = 0.84 + (reduced ? 0 : Math.sin(now * 14) * 0.012 * (1 - age));
    let at;
    rim(ctx, () => { at = mesh(ctx, o, o.radius, { sag: pull }); }, 2.6, '#bef264', fade * 0.95, 3);
    ctx.fillStyle = '#ecfccb';
    ctx.globalAlpha = fade;
    for (const k of [0.27, 0.52, 0.77]) {
      for (let i = 0; i < SPOKES; i++) {
        const [x, y] = at(i, k);
        ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
      }
    }
    weights(ctx, at, 7);
  },
};

// Diluvio d'Acciaio: il cielo si scurisce e le ondate piantano le frecce a terra
const DELUGE = { cell: 42, cycle: 1.25, slant: 0.5, height: 250, shaft: 30, wood: '#475569', tip: '#e2e8f0', fletch: '#86efac', size: 1.25 };

export const deluge = {
  field: true,
  ground(ctx, o, t, { a, reduced }) {
    const passed = (o.duration || 7) - (o.time ?? 3);
    const open = easeOut(passed / 0.4);
    ctx.fillStyle = '#0f172a';
    for (const k of [1, 0.8]) {
      ctx.globalAlpha = a * 0.17 * open;
      disc(ctx, o.x, o.y, o.radius * k);
      ctx.fill();
    }
    ringRim(ctx, o.x, o.y, o.radius * open, 3, '#86efac', a * 0.95);
    arrowField(ctx, o, passed, DELUGE, { a, reduced, layer: 'ground' });
  },
  air(ctx, o, t, { a, reduced }) {
    arrowField(ctx, o, (o.duration || 7) - (o.time ?? 3), DELUGE, { a, reduced, layer: 'air' });
  },
  // Restano piantate, poi svaniscono a scaglioni
  mark(ctx, o, age, { a, reduced }) {
    arrowField(ctx, o, 0, DELUGE, { a, reduced, layer: 'left', age });
  },
};
