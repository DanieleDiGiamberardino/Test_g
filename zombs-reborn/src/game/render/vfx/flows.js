// Cono elementale (un colpo ad arco) e lancia (proiettile, già ruotato nella sua direzione)
import { hash, noise } from './seed.js';

// Lingue direzionali dall'eroe fino in fondo al cono
function tongues(ctx, o, grow, count, seed, scale, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = o.angle - o.arc / 2 + (o.arc * (i + 0.5)) / count;
    const reach = o.radius * grow * scale * (0.75 + noise(seed, i) * 0.25);
    const half = (o.arc / count) * 0.75;
    const at = (angle, r) => [o.x + Math.cos(angle) * r, o.y + Math.sin(angle) * r];
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.quadraticCurveTo(...at(a - half, reach * 0.75), ...at(a + (noise(seed, i + 30) - 0.5) * half, reach));
    ctx.quadraticCurveTo(...at(a + half, reach * 0.65), o.x, o.y);
    ctx.fill();
  }
}

export const cone = {
  ground(ctx, o, t, { a, reduced }) {
    ctx.globalAlpha = a * (1 - t) * 0.28;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.arc(o.x, o.y, o.radius * Math.min(1, t * 3), o.angle - o.arc / 2, o.angle + o.arc / 2);
    ctx.closePath();
    ctx.fill();
  },
  air(ctx, o, t, { a, reduced }) {
    const grow = Math.min(1, 0.35 + t * 2.4);
    const seed = hash(o.x, o.y, o.radius, reduced ? 0 : t * 8);
    const count = reduced ? 4 : 7;
    ctx.globalAlpha = a * Math.min(1, (1 - t) * 1.8) * 0.75;
    tongues(ctx, o, grow, count, seed, 1, o.color);
    tongues(ctx, o, grow, count - 1, seed + 1, 0.62, '#fef08a');
  },
};

// Asta lunga con punta a rombo e scia che sfuma: il globo sacro (`holy`) resta un'altra cosa
export function drawLance(ctx, p, reduced) {
  const s = Math.max(1, (p.size || 10) / 11);
  const gradient = ctx.createLinearGradient(-70 * s, 0, 0, 0);
  gradient.addColorStop(0, `${p.color}00`);
  gradient.addColorStop(1, p.color);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-70 * s, 0);
  ctx.lineTo(4, -5 * s);
  ctx.lineTo(4, 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-26 * s, -1.6 * s, 36 * s, 3.2 * s);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(24 * s, 0);
  ctx.lineTo(8 * s, -6.5 * s);
  ctx.lineTo(3 * s, 0);
  ctx.lineTo(8 * s, 6.5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (reduced) return;
  ctx.fillRect(-18 * s, -7 * s, 11 * s, 1.8 * s);
  ctx.fillRect(-30 * s, 5.5 * s, 13 * s, 1.8 * s);
}
