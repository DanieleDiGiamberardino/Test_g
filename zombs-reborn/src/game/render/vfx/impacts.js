// Fenditura nella roccia. `t` = avanzamento 0..1, `a` = opacità di chi ha lanciato.
// Ogni disegno ha una parte a terra (sotto i nemici) e, se serve, una in aria (sopra)
import { hash, noise, jagged } from './seed.js';

const TAU = Math.PI * 2;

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
