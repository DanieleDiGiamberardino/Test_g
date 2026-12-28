// Lama di luce: sottile in coda, piena verso la testa, filo spezzato. Il contesto è centrato su chi colpisce
import { noise, poly } from '../brush.js';

const STEP = 0.11;

// Traccia la lama tra due angoli. `rough` = quanto è scheggiata la coda, `lean` = quota di spessore verso l'esterno
export function bladePath(ctx, r, from, to, thick, seed, { rough = 0.5, lean = 0.12 } = {}) {
  const steps = Math.max(5, Math.ceil(Math.abs(to - from) / STEP));
  const outer = [];
  const inner = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    // Cresce lungo la scia e si chiude di colpo in punta
    const body = thick * k ** 0.8 * Math.min(1, (1 - k) * 6);
    const chip = (noise(seed, i) - 0.5) * rough * body;
    const angle = from + (to - from) * k;
    outer.push([Math.cos(angle) * (r + body * lean), Math.sin(angle) * (r + body * lean)]);
    // Un dente ogni tanto spezza il filo interno della coda
    const bite = i % 4 === 2 ? body * rough * (1 - k) * 0.8 : 0;
    inner.push([Math.cos(angle) * (r - body + chip + bite), Math.sin(angle) * (r - body + chip + bite)]);
  }
  const tip = to + Math.sign(to - from) * Math.min(0.16, Math.abs(to - from) * 0.2);
  poly(ctx, [...outer, [Math.cos(tip) * r * 1.02, Math.sin(tip) * r * 1.02], ...inner.reverse()]);
}

export function blade(ctx, r, from, to, thick, seed, color, alpha, options) {
  if (Math.abs(to - from) < 0.04 || alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  bladePath(ctx, r, from, to, thick, seed, options);
  ctx.fill();
}
