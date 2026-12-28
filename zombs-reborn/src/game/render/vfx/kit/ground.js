// Segni a terra: portata reale, fronte d'urto rotto, bruciatura, solchi. Niente cerchi a compasso
import { INK, TAU, clamp, hash, noise, poly } from '../brush.js';

// Raggio che ondeggia col proprio seme; `wild` = quota del raggio
const wobble = (seed, i, n, wild) => 1 + (noise(seed, i % n) - 0.5) * wild;

// Tratti d'arco disuguali sul raggio vero del colpo: dicono fin dove arriva senza chiudere un cerchio
export function reach(ctx, o, r, color, alpha, seed, { width = 2.5, pieces = 9, from = 0, spread = TAU } = {}) {
  if (alpha <= 0 || r <= 0) return;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < pieces; i++) {
    const cell = spread / pieces;
    const start = from + cell * (i + noise(seed, i) * 0.16);
    const end = start + cell * (0.62 + noise(seed, i + 30) * 0.2);
    ctx.moveTo(o.x + Math.cos(start) * r, o.y + Math.sin(start) * r);
    ctx.arc(o.x, o.y, r, start, end);
  }
  for (const [w, tint, k] of [[width + 3, INK, 0.35], [width, color, 1]]) {
    ctx.globalAlpha = alpha * k;
    ctx.lineWidth = w;
    ctx.strokeStyle = tint;
    ctx.stroke();
  }
}

// Fronte d'urto: una fascia che si gonfia e si strappa. Il bordo esterno non supera mai `r`.
// Con `spread` è solo un arco, che si assottiglia ai due capi
export function front(ctx, o, r, width, color, alpha, seed, { from = 0, spread = TAU } = {}) {
  if (alpha <= 0 || r <= 0) return;
  const n = 44;
  const edge = (i) => r * (1 - noise(seed, i % n) * 0.045);
  const outer = Array.from({ length: n + 1 }, (_, i) => [from + (i / n) * spread, edge(i)]);
  const inner = outer.map(([angle, d], i) => {
    const swell = 0.5 + 0.5 * Math.sin(angle * 3 + (seed % 7));
    if (spread < TAU) return [angle, d - width * Math.sin((i / n) * Math.PI) ** 0.7 * (0.55 + swell * 0.25 + noise(seed, i + 60) * 0.45)];
    return [angle, d - width * clamp(swell * 1.3 - 0.12) * (0.55 + noise(seed, (i % n) + 60) * 0.9)];
  }).reverse();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  poly(ctx, [...outer, ...inner].map(([angle, d]) => [o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d]));
  ctx.fill();
}

// Macchia dal bordo irregolare: bruciature e bagliori opachi
export function blot(ctx, o, r, color, alpha, seed, { squash = 0.94, wild = 0.34 } = {}) {
  if (alpha <= 0 || r <= 0) return;
  const n = 18;
  const at = (i) => {
    const angle = (i / n) * TAU;
    const d = r * wobble(seed, i, n, wild);
    return [o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d * squash];
  };
  const mid = ([x1, y1], [x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...mid(at(n - 1), at(0)));
  for (let i = 0; i < n; i++) ctx.quadraticCurveTo(...at(i), ...mid(at(i), at(i + 1)));
  ctx.fill();
}

// Crepe che si biforcano, tutte in un solo tracciato: `from`/`to` in quote di `r`
export function fissures(ctx, o, r, seed, { count = 7, from = 0.12, to = 0.8, start = 0, spread = TAU } = {}) {
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    let angle = start + (i / count) * spread + noise(seed, i) * (spread < TAU ? spread / count : 0.6);
    const end = r * to * (0.6 + noise(seed, i + 20) * 0.4);
    let d = r * from;
    ctx.moveTo(o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d);
    for (let j = 1; j <= 4; j++) {
      d += (end - r * from) / 4;
      angle += (noise(hash(seed, i), j) - 0.5) * 0.36;
      const [x, y] = [o.x + Math.cos(angle) * d, o.y + Math.sin(angle) * d];
      ctx.lineTo(x, y);
      if (j !== 2) continue;
      const side = angle + (i % 2 ? 0.3 : -0.3);
      ctx.lineTo(o.x + Math.cos(side) * (d + r * 0.13), o.y + Math.sin(side) * (d + r * 0.13));
      ctx.moveTo(x, y);
    }
  }
}
