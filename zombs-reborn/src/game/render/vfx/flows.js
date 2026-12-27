// Cono elementale (un colpo ad arco)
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
