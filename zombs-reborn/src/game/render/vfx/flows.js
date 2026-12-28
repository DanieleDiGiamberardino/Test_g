// Onda di Fiamme (un colpo ad arco): getti di fuoco che partono dalla mano, corrono fino in fondo al cono e si
// staccano. A terra resta la bruciatura. Tutto dentro l'arco vero del colpo
import { INK, clamp, easeOut, noise, seedOf } from './brush.js';
import { fissures, front, reach } from './kit/ground.js';
import { glow, shade } from './kit/light.js';

const LIFE = 0.45;
const EMBER = '#ea580c';

// Lingua di fuoco: punta in (0, 0), pancia a un terzo della corsa, coda sottile. `bend` la piega
function lick(ctx, length, width, bend) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-length * 0.16, -width * 0.25 + bend * 0.3, -length * 0.26, -width * 1.15 + bend, -length * 0.5, -width * 0.62 + bend);
  ctx.quadraticCurveTo(-length * 0.8, -width * 0.2, -length, 0);
  ctx.quadraticCurveTo(-length * 0.72, width * 0.45, -length * 0.42, width * 0.8 + bend);
  ctx.bezierCurveTo(-length * 0.24, width * 0.9 + bend, -length * 0.14, width * 0.2 + bend * 0.3, 0, 0);
  ctx.fill();
}

const dirOf = (o, k) => o.angle - o.arc / 2 + o.arc * k;

export const cone = {
  ground(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || LIFE);
    const seed = seedOf(o);
    const grow = easeOut(s / 0.2, 2);
    const fade = clamp((1 - t) * 2);
    // Bruciatura a ventaglio: più larga man mano che il cono si apre
    for (let i = 0; i < 6; i++) {
      const far = i < 3 ? 0.78 : i < 5 ? 0.5 : 0.24;
      const k = i < 3 ? 0.18 + i * 0.32 : i < 5 ? 0.3 + (i - 3) * 0.4 : 0.5;
      const angle = dirOf(o, k);
      const d = o.radius * far * grow;
      shade(ctx, o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d, o.radius * 0.3 * grow, '#160b07', a * 0.62 * fade);
    }
    if (!reduced) glow(ctx, o.x + Math.cos(o.angle) * o.radius * 0.5, o.y + Math.sin(o.angle) * o.radius * 0.5, o.radius * 0.95, '#ff8a2e', a * 0.6 * clamp(1 - s / 0.4), { own });
    const cut = { from: dirOf(o, 0), spread: o.arc };
    ctx.lineCap = 'round';
    fissures(ctx, o, o.radius * grow, seed, { count: own && !reduced ? 7 : 4, from: 0.25, to: 0.95, start: cut.from + o.arc * 0.14, spread: o.arc * 0.72 });
    for (const [w, color, k] of [[5, INK, 0.45], [2.2, '#ff9d3a', clamp(1.1 - t)]]) {
      ctx.globalAlpha = a * fade * k;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    reach(ctx, o, o.radius * Math.max(0.3, grow), '#fdba74', a * 0.8 * clamp(1.6 - t * 1.6), seed, { width: 2, pieces: Math.max(3, Math.round(o.arc * 2.4)), ...cut });
  },
  air(ctx, o, t, { a, reduced, own = true }) {
    const s = t * (o.maxLife || LIFE);
    const seed = seedOf(o);
    const head = easeOut(s / 0.22, 2);
    const left = clamp((s - 0.12) / 0.3);
    const life = clamp((1 - t) * 2.2) ** 1.4;
    const jets = reduced ? 7 : own ? 16 : 9;
    const layers = own ? [[1, EMBER, 0.75], [0.64, o.color, 0.95], [0.32, '#fde68a', 1]] : [[1, EMBER, 0.6], [0.6, o.color, 0.8]];
    for (const [size, color, k] of layers) {
      ctx.fillStyle = color;
      for (let i = 0; i < jets; i++) {
        // Lingue di lunghezza diversa: il bordo resta sfrangiato, ma nessuna passa la portata
        const far = o.radius * (i % 3 === 1 ? 0.92 + noise(seed, i) * 0.06 : 0.58 + noise(seed, i) * 0.32) * head;
        const from = far * left * 0.8;
        const angle = dirOf(o, (i + 0.5) / jets + (noise(seed, i + 12) - 0.5) * 0.06);
        const width = (o.radius * o.arc * (1.5 + noise(seed, i + 24) * 0.8) / jets) * (reduced ? 0.3 : 0.5) * size * (0.55 + head * 0.45);
        const tip = far - (far - from) * (1 - size) * 0.22;
        const bend = reduced ? 0 : Math.sin(s * 30 + i * 1.9) * width * 0.55;
        ctx.save();
        ctx.translate(o.x + Math.cos(angle) * tip, o.y + Math.sin(angle) * tip);
        ctx.rotate(angle);
        ctx.globalAlpha = a * k * life;
        lick(ctx, Math.max(12, (far - from) * (0.5 + size * 0.5)), width, bend);
        ctx.restore();
      }
    }
    const wave = clamp(1 - s / 0.26);
    if (own) front(ctx, o, o.radius * head * 0.98, o.radius * 0.1 * wave + 2, '#fdba74', a * wave * 0.6, seed, { from: dirOf(o, 0.04), spread: o.arc * 0.92 });
    if (reduced) return;
    // Bagliore del getto, col nucleo solo mentre esce dalla mano
    glow(ctx, o.x + Math.cos(o.angle) * 26, o.y + Math.sin(o.angle) * 26, o.radius * 0.35, '#ffb35c', a * clamp(1 - s / 0.22), { own, core: clamp(1 - s / 0.14) });
    if (!own) return;
    for (let i = 0; i < 12; i++) {
      const angle = dirOf(o, noise(seed, i + 40));
      const d = o.radius * (0.3 + noise(seed, i + 50) * 0.35 + clamp(t) * 0.3);
      const size = 2.5 + noise(seed, i + 60) * 2.5;
      ctx.globalAlpha = a * clamp((1 - t) * 1.8) * clamp(s * 12 - 0.6);
      ctx.fillStyle = i % 2 ? '#fcd34d' : '#fb923c';
      ctx.fillRect(o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d - s * 60 * noise(seed, i + 70), size, size);
    }
  },
};
