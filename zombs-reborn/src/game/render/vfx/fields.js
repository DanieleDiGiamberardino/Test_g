// Stendardo, bufera, tempesta e rete. Servono sia alle zone a terra (`area`, senza fine visiva: `t` = null)
// sia agli anelli di un colpo (`t` 0..1). Il seme non usa mai la posizione delle zone: possono seguire l'eroe
import { hash, noise, jagged } from './seed.js';

const TAU = Math.PI * 2;
const life = (t) => (t === null ? 1 : Math.min(1, (1 - t) * 2.5));
const growth = (t) => (t === null ? 1 : Math.min(1, t * 4));

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
}

function floor(ctx, o, alpha, edge = 0.8) {
  ctx.fillStyle = o.color;
  ctx.strokeStyle = o.color;
  ctx.globalAlpha = alpha * 0.12;
  circle(ctx, o.x, o.y, o.radius);
  ctx.fill();
  ctx.globalAlpha = alpha * edge;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

export const banner = {
  ground(ctx, o, t, { a, now, reduced }) {
    floor(ctx, o, a * life(t), 0.6);
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = reduced ? 0 : -now * 24;
    circle(ctx, o.x, o.y, o.radius * 0.86);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  air(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(t);
    const top = o.y - 96;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#14141c';
    ctx.fillRect(o.x - 4, top, 8, 100);
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(o.x - 2, top, 4, 98);
    // Drappo che sventola: il bordo libero ondeggia più dell'attacco all'asta
    const wave = (k) => (reduced ? 0 : Math.sin(now * 5 - k * 3) * 6 * k);
    ctx.fillStyle = o.color;
    ctx.strokeStyle = '#14141c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(o.x + 2, top + 4);
    for (let k = 0.25; k <= 1; k += 0.25) ctx.lineTo(o.x + 2 + 48 * k, top + 4 + wave(k));
    ctx.lineTo(o.x + 38, top + 20 + wave(0.75));
    for (let k = 1; k > 0; k -= 0.25) ctx.lineTo(o.x + 2 + 48 * k, top + 36 + wave(k));
    ctx.lineTo(o.x + 2, top + 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    const cx = o.x + 19;
    const cy = top + 20 + wave(0.4);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x, top - 3, 4);
    ctx.fill();
  },
};

export const vortex = {
  ground(ctx, o, t, { a }) {
    floor(ctx, o, a * life(t), 0.7);
  },
  air(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(t);
    const arms = reduced ? 2 : 4;
    const spin = now * 5;
    ctx.strokeStyle = o.color;
    for (let arm = 0; arm < arms; arm++) {
      // Spirale: il raggio cresce lungo il braccio
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) {
        const angle = spin + (arm * TAU) / arms + k * 0.24;
        const r = o.radius * growth(t) * (0.2 + k * 0.078);
        ctx[k ? 'lineTo' : 'moveTo'](o.x + Math.cos(angle) * r, o.y + Math.sin(angle) * r);
      }
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#f8fafc';
      ctx.stroke();
      ctx.strokeStyle = o.color;
    }
    if (reduced) return;
    const seed = hash(o.radius);
    ctx.fillStyle = '#f8fafc';
    ctx.globalAlpha = alpha * 0.85;
    for (let i = 0; i < 16; i++) {
      const angle = spin * (0.6 + noise(seed, i) * 0.6) + i;
      const r = o.radius * (0.25 + noise(seed, i + 40) * 0.75);
      ctx.fillRect(o.x + Math.cos(angle) * r - 2, o.y + Math.sin(angle) * r - 2, 4, 4);
    }
  },
};

export const storm = {
  ground(ctx, o, t, { a, now, reduced }) {
    floor(ctx, o, a * life(t), 0.55);
    const seed = hash(o.radius, Math.floor(now * (reduced ? 2 : 5)));
    ctx.globalAlpha = a * life(t) * 0.8;
    ctx.lineWidth = 2;
    for (let i = 0; i < (reduced ? 2 : 4); i++) {
      const angle = noise(seed, i) * TAU;
      const r = o.radius * (0.3 + noise(seed, i + 7) * 0.6);
      jagged(ctx, o.x, o.y, o.x + Math.cos(angle) * r, o.y + Math.sin(angle) * r, hash(seed, i), 12);
    }
  },
  air(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(t);
    const step = Math.floor(now * (reduced ? 3 : 7));
    const bolts = reduced ? 2 : t === null ? 4 : 3;
    for (let i = 0; i < bolts; i++) {
      const seed = hash(o.radius, step, i);
      const angle = noise(seed, 1) * TAU;
      const r = o.radius * Math.sqrt(noise(seed, 2)) * growth(t);
      const x = o.x + Math.cos(angle) * r;
      const y = o.y + Math.sin(angle) * r * 0.8;
      for (const [width, color, k] of [[7, o.color, 0.5], [2.2, '#f8fafc', 1]]) {
        ctx.globalAlpha = alpha * k;
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        jagged(ctx, x + (noise(seed, 3) - 0.5) * 70, y - 210, x, y, seed, 20, 7);
      }
      ctx.fillStyle = '#f8fafc';
      circle(ctx, x, y, 5);
      ctx.fill();
    }
    // Il Fulmine Globulare è una sfera, non solo una pioggia di saette
    if (o.style !== 'orb') return;
    const y = o.y - 30;
    ctx.globalAlpha = alpha * 0.45;
    ctx.fillStyle = o.color;
    circle(ctx, o.x, y, 26);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#eef2ff';
    circle(ctx, o.x, y, 13);
    ctx.fill();
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const seed = hash(step, i, 31);
      const angle = (i * TAU) / 6 + noise(seed, 1);
      jagged(ctx, o.x, y, o.x + Math.cos(angle) * 42, y + Math.sin(angle) * 42, seed, 7, 4);
    }
  },
};

export const net = {
  ground(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(t);
    const r = o.radius * (t === null ? 1 : Math.min(1, 0.3 + t * 5));
    floor(ctx, { ...o, radius: r }, alpha, 1);
    const pulse = t === null && !reduced ? 0.8 + Math.sin(now * 4) * 0.2 : 1;
    ctx.globalAlpha = alpha * 0.85 * pulse;
    ctx.lineWidth = 2;
    const spokes = reduced ? 8 : 12;
    const at = (i, k) => [o.x + Math.cos((i * TAU) / spokes) * r * k, o.y + Math.sin((i * TAU) / spokes) * r * k];
    for (let i = 0; i < spokes; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(...at(i, 1));
      ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc';
    for (const k of [0.34, 0.66, 0.97]) {
      // Fili tesi tra un raggio e l'altro, con i nodi
      ctx.beginPath();
      ctx.moveTo(...at(0, k));
      for (let i = 1; i <= spokes; i++) {
        const [px, py] = at(i, k);
        const [qx, qy] = at(i - 0.5, k * 0.86);
        ctx.quadraticCurveTo(qx, qy, px, py);
      }
      ctx.stroke();
      for (let i = 0; i < spokes; i++) {
        const [px, py] = at(i, k);
        ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
      }
    }
  },
};
