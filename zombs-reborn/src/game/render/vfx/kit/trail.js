// Fiamme e scie organiche: un corpo che si assottiglia e ondeggia
import { noise, poly } from '../brush.js';

// Coda di un proiettile: punta in (0, 0), corpo verso -x. `phase` muove l'onda, `seed` sceglie la forma
export function flameTail(ctx, length, width, phase, seed, sway = 1) {
  const n = 9;
  const spine = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const y = Math.sin(phase - k * 5) * width * 0.55 * k * sway;
    const fat = width * Math.sin(Math.min(1, k * 3.2 + 0.32) * Math.PI / 2) * (1 - k) ** 0.75 * (0.8 + noise(seed, i) * 0.4);
    return [-length * k, y, fat];
  });
  const top = spine.map(([x, y, fat]) => [x, y - fat]);
  const low = spine.map(([x, y, fat]) => [x, y + fat]).reverse();
  poly(ctx, [[width * 0.9, 0], ...top, ...low]);
  ctx.fill();
}

// Lingua di fuoco piantata in (x, y), alta `h`, che si piega di `lean`
export function tongue(ctx, x, y, w, h, lean) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.bezierCurveTo(x - w * 1.15, y - h * 0.42, x - w * 0.1 + lean * 0.3, y - h * 0.5, x + lean, y - h);
  ctx.bezierCurveTo(x + w * 0.35 + lean * 0.5, y - h * 0.55, x + w * 1.2, y - h * 0.35, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.7, x - w, y);
  ctx.fill();
}

// Fiamma a strati, dal corpo al cuore: `layers` = [[larghezza, lunghezza, colore, quota di opacità], …]
export function layeredTail(ctx, layers, phase, seed, alpha, sway = 1) {
  layers.forEach(([width, length, color, k], i) => {
    ctx.globalAlpha = alpha * k;
    ctx.fillStyle = color;
    flameTail(ctx, length, width, phase, seed + i, sway);
  });
  ctx.globalAlpha = alpha;
}

// Scia che sfuma all'indietro
export function fadeTail(ctx, p, length, width, alpha = 0.75) {
  const gradient = ctx.createLinearGradient(-length, 0, 0, 0);
  gradient.addColorStop(0, `${p.color}00`);
  gradient.addColorStop(1, p.color);
  const { globalAlpha } = ctx;
  ctx.globalAlpha = (globalAlpha ?? 1) * alpha;
  ctx.fillStyle = gradient;
  poly(ctx, [[-length, 0], [0, -width], [0, width]]);
  ctx.fill();
  ctx.globalAlpha = globalAlpha;
}

// Traccia che si assottiglia da (x1, y1), il capo vivo, a (x2, y2)
export function streak(ctx, x1, y1, x2, y2, width) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [(-(y2 - y1) / len) * width * 0.5, ((x2 - x1) / len) * width * 0.5];
  poly(ctx, [[x1 + nx, y1 + ny], [x2, y2], [x1 - nx, y1 - ny]]);
  ctx.fill();
}
