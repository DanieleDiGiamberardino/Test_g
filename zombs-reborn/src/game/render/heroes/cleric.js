import { INK, circle, poly, ellipse, eyes, cape, hands, glow } from './shared.js';

export function drawCleric(ctx, s) {
  const { r, flash, now } = s;
  cape(ctx, s, '#f1f5f9', 28, 16);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-25, -3 + s.sway, 16, 6);

  // Mazza sacra: colpo dall'alto
  ctx.save();
  ctx.rotate(-0.45 + s.swing * 1.2);
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#92400e';
  ctx.fillRect(10, 14, 24, 4.5);
  ctx.strokeRect(10, 14, 24, 4.5);
  glow(ctx, { ...s, glow: s.glow || '#fde68a' }, () => {
    circle(ctx, 39, 16, 8, s.weapon || '#fbbf24');
    for (const [dx, dy] of [[0, -11], [11, 0], [0, 11]]) circle(ctx, 39 + dx, 16 + dy, 2.6, '#fde68a');
  });
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  circle(ctx, 0, 0, r - 1, flash ? '#fca5a5' : '#e2e8f0');
  // Stola dorata
  ctx.fillStyle = s.armor || '#d97706';
  for (const side of [-1, 1]) {
    ctx.fillRect(-12, side * 9 - 3, 24, 6);
    ctx.strokeRect(-12, side * 9 - 3, 24, 6);
  }
  hands(ctx, s, [15, 16], [14, -15]);

  // Talismano al braccio sinistro
  circle(ctx, 18 - s.sway, -17, 9, '#fbbf24');
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(16.5 - s.sway, -23, 3, 12);
  ctx.fillRect(12 - s.sway, -18.5, 12, 3);

  circle(ctx, 3, 0, 10.5, flash ? '#fca5a5' : '#fcd34d');
  ellipse(ctx, -1, 0, 6, 10, s.helm || '#f8fafc');
  eyes(ctx, 9, 3.5);

  // Corona di luce
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.75 + Math.sin(now * 3) * 0.2})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1, 0, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = INK;
}
