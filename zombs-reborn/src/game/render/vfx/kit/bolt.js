// Saetta ramificata: larga alla radice, appuntita in fondo, con rami più sottili che si perdono
import { clamp, hash, noise, poly } from '../brush.js';
import { glow, hot } from './light.js';

function spine(x1, y1, x2, y2, seed, amp, steps) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [-(y2 - y1) / len, (x2 - x1) / len];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps;
    const off = i && i < steps ? (noise(seed, i) - 0.5) * 2 * amp : 0;
    return { x: x1 + (x2 - x1) * k + nx * off, y: y1 + (y2 - y1) * k + ny * off, nx, ny, k };
  });
}

function ribbon(ctx, points, width) {
  const side = (s) => points.map((p) => [p.x + p.nx * s * width * (1 - p.k * 0.85), p.y + p.ny * s * width * (1 - p.k * 0.85)]);
  poly(ctx, [...side(0.5), ...side(-0.5).reverse()]);
  ctx.fill();
}

export function bolt(ctx, x1, y1, x2, y2, seed, { color = '#818cf8', width = 9, branches = 3, alpha = 1, own = true, reduced = false } = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const trunk = spine(x1, y1, x2, y2, seed, clamp(len / 200) * 20 + 3, Math.max(4, Math.round(len / 26)));
  const all = [[trunk, width]];
  for (let i = 0; i < (reduced ? 0 : branches); i++) {
    const root = trunk[1 + (hash(seed, i, 5) % Math.max(1, trunk.length - 2))];
    const angle = Math.atan2(y2 - y1, x2 - x1) + (i % 2 ? -1 : 1) * (0.45 + noise(seed, i + 60) * 0.5);
    const reach = len * (0.16 + noise(seed, i + 70) * 0.18);
    all.push([spine(root.x, root.y, root.x + Math.cos(angle) * reach, root.y + Math.sin(angle) * reach, hash(seed, i), 8, 4), width * 0.5]);
  }
  for (const [k, tint, scale] of [[0.5, color, 1], [1, hot(own, color), 0.38]]) {
    ctx.globalAlpha = alpha * k;
    ctx.fillStyle = tint;
    for (const [points, w] of all) ribbon(ctx, points, w * scale);
  }
  // Il punto colpito si accende: un lampo, quindi non con gli effetti ridotti
  if (!reduced) glow(ctx, x2, y2, width * 5, color, alpha * 0.7, { own, core: 0.8 });
}
