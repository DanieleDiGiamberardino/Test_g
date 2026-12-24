import { INK, circle, poly, ellipse, eyes, cape, hands, glow } from './shared.js';

export function drawWarrior(ctx, s) {
  const { r, flash } = s;
  cape(ctx, s, '#991b1b', 31, 17);

  // Spada larga: fendente in avanti
  ctx.save();
  ctx.rotate(-0.55 + s.swing * 1.45);
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(10, 13, 10, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(19, 6, 4, 19);
  ctx.strokeRect(19, 6, 4, 19);
  glow(ctx, s, () => poly(ctx, [[23, 10], [46, 11], [55, 15.5], [46, 20], [23, 21]], s.weapon || '#94a3b8'));
  ctx.restore();

  ctx.lineWidth = 3;
  circle(ctx, 0, 0, r, flash ? '#ef4444' : '#2563eb');
  if (s.armor) {
    ctx.strokeStyle = s.armor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
  }
  for (const side of [-1, 1]) {
    ellipse(ctx, -1, side * (r - 2), 10, 8, flash ? '#fca5a5' : '#94a3b8');
    circle(ctx, -1, side * (r - 2), 2.2, '#e2e8f0');
  }
  hands(ctx, s, [15, 16], [13, -14]);

  // Scudo al braccio sinistro
  ctx.save();
  ctx.translate(16 - s.sway, -17);
  ctx.rotate(-0.35);
  poly(ctx, [[-4, -10], [7, -7], [8, 4], [0, 12], [-6, 4]], '#cbd5e1');
  poly(ctx, [[-1, -5], [4, -3], [4, 3], [0, 6], [-2, 3]], '#1d4ed8');
  ctx.restore();

  // Elmo con cresta
  circle(ctx, 3, 0, 11.5, s.helm || (flash ? '#fca5a5' : '#cbd5e1'));
  ctx.strokeStyle = INK;
  ellipse(ctx, -2, 0, 13, 3.2, '#dc2626');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(9, -5, 4, 10);
  eyes(ctx, 11.5, 3);
}
