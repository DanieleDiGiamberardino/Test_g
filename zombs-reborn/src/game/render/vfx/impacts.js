// Impatto dal cielo, pilastro di luce e fenditura. `t` = avanzamento 0..1, `a` = opacità di chi ha lanciato.
// Ogni disegno ha una parte a terra (sotto i nemici) e, se serve, una in aria (sopra)
import { hash, noise, jagged } from './seed.js';

const TAU = Math.PI * 2;
// Quota di vita spesa a cadere: il danno è già avvenuto, la meteora occupa i primi istanti
const FALL = 0.32;

const seedOf = (o) => hash(o.x, o.y, o.radius);

function disc(ctx, x, y, r, squash = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, TAU);
}

// Crepe a raggiera, o a ventaglio dentro l'arco di un colpo frontale
function fissures(ctx, o, grow, alpha, count) {
  const seed = seedOf(o);
  const spread = o.arc ?? TAU;
  const start = o.arc ? o.angle - o.arc / 2 : noise(seed, 0) * TAU;
  for (let i = 0; i < count; i++) {
    const a = start + (spread * (i + 0.5)) / count + (noise(seed, i + 1) - 0.5) * (spread / count) * 0.7;
    const reach = o.radius * grow * (0.65 + noise(seed, i + 20) * 0.35);
    const x2 = o.x + Math.cos(a) * reach;
    const y2 = o.y + Math.sin(a) * reach;
    for (const [width, color, k] of [[9, '#14141c', 0.85], [3.5, o.color, 1]]) {
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      jagged(ctx, o.x, o.y, x2, y2, hash(seed, i), o.radius * 0.09, 6);
    }
    // Schegge alzate in punta
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#57534e';
    ctx.fillRect(x2 - 4, y2 - 4, 8, 8);
  }
}

export const crack = {
  ground(ctx, o, t, { a, reduced }) {
    const grow = Math.min(1, t * 4);
    const fade = a * Math.min(1, (1 - t) * 2);
    fissures(ctx, o, grow, fade, reduced ? 5 : 8);
    ctx.globalAlpha = a * Math.max(0, 1 - t * 3);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.radius * grow, o.arc ? o.angle - o.arc / 2 : 0, o.arc ? o.angle + o.arc / 2 : TAU);
    ctx.stroke();
  },
};

export const sky = {
  ground(ctx, o, t, { a }) {
    if (t < FALL) {
      // Bersaglio che si stringe sotto la meteora
      ctx.globalAlpha = a * 0.8;
      ctx.strokeStyle = o.color;
      ctx.lineWidth = 3;
      disc(ctx, o.x, o.y, o.radius * (1 - (t / FALL) * 0.6), 0.6);
      ctx.stroke();
      return;
    }
    const k = (t - FALL) / (1 - FALL);
    const fade = a * (1 - k);
    ctx.globalAlpha = a * Math.min(1, (1 - k) * 1.6) * 0.75;
    ctx.fillStyle = '#1c1210';
    disc(ctx, o.x, o.y, o.radius * 0.62, 0.62);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#7c2d12';
    ctx.stroke();
    fissures(ctx, { ...o, color: '#fbbf24', radius: o.radius * 0.9 }, 1, fade, 6);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 12 * (1 - k) + 2;
    disc(ctx, o.x, o.y, o.radius * (0.3 + k * 0.8));
    ctx.stroke();
  },
  air(ctx, o, t, { a, reduced }) {
    if (t >= FALL) return;
    const k = t / FALL;
    const x = o.x - (1 - k) * 110;
    const y = o.y - (1 - k) * 300;
    const size = o.radius * 0.16 + 8;
    // Scia di palle di fuoco via via più piccole
    const trail = reduced ? 3 : 7;
    for (let i = trail; i > 0; i--) {
      ctx.globalAlpha = a * 0.6 * (1 - i / (trail + 1));
      ctx.fillStyle = i > trail / 2 ? o.color : '#fb923c';
      disc(ctx, x - i * 11, y - i * 30, size * (1 - i / (trail + 3)));
      ctx.fill();
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fb923c';
    disc(ctx, x, y, size);
    ctx.fill();
    ctx.fillStyle = '#3f1d12';
    disc(ctx, x + 2, y + 3, size * 0.62);
    ctx.fill();
  },
};

export const pillar = {
  ground(ctx, o, t, { a }) {
    ctx.strokeStyle = o.color;
    ctx.globalAlpha = a * (1 - t);
    ctx.fillStyle = o.color;
    ctx.lineWidth = 4;
    disc(ctx, o.x, o.y, o.radius * (0.55 + t * 0.45), 0.55);
    ctx.stroke();
    disc(ctx, o.x, o.y, o.radius * 0.38, 0.55);
    ctx.stroke();
    // Croce di raggi a terra
    for (const [dx, dy] of [[1, 0], [0, 0.55]]) {
      ctx.beginPath();
      ctx.moveTo(o.x - dx * o.radius, o.y - dy * o.radius);
      ctx.lineTo(o.x + dx * o.radius, o.y + dy * o.radius);
      ctx.stroke();
    }
  },
  air(ctx, o, t, { a, reduced }) {
    const height = 300;
    const width = o.radius * 0.7 * (1 - t * 0.6);
    const drop = Math.min(1, t * 6);
    const top = o.y - height;
    const bottom = top + height * drop;
    const gradient = ctx.createLinearGradient(0, top, 0, o.y);
    gradient.addColorStop(0, `${o.color}00`);
    gradient.addColorStop(1, `${o.color}d0`);
    ctx.fillStyle = gradient;
    ctx.globalAlpha = a * Math.min(1, (1 - t) * 1.8) * 0.75;
    ctx.fillRect(o.x - width / 2, top, width, bottom - top);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(o.x - width / 7, top, width / 3.5, bottom - top);
    if (reduced) return;
    const seed = seedOf(o);
    for (let i = 0; i < 8; i++) {
      const x = o.x + (noise(seed, i) - 0.5) * width * 1.4;
      const y = o.y - ((noise(seed, i + 9) + t) % 1) * height * 0.6;
      ctx.fillRect(x - 2, y - 5, 4, 10);
    }
  },
};
