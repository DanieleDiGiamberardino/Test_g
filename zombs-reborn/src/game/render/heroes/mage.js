import { INK, circle, poly, ellipse, eyes, cape, hands, glow } from './shared.js';

export function drawMage(ctx, s) {
  const { r, flash, now } = s;
  cape(ctx, s, '#312e81', 32, 18);
  ctx.fillStyle = '#c4b5fd';
  for (const [x, y] of [[-22, -8], [-25, 3], [-18, 10]]) ctx.fillRect(x, y + s.sway, 3, 3);

  // Bastone: si protende durante il lancio
  ctx.save();
  ctx.translate(s.swing * 7, 0);
  ctx.rotate(-s.swing * 0.35);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(34, 16);
  ctx.stroke();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  const pulse = 1 + Math.sin(now * 6) * 0.1 + s.swing * 0.4;
  glow(ctx, { ...s, glow: s.glow || '#a78bfa' }, () => {
    poly(ctx, [[34, 16 - 8 * pulse], [34 + 9 * pulse, 16], [34, 16 + 8 * pulse], [34 - 6, 16]], s.weapon || '#c4b5fd');
  });
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ellipse(ctx, -1, 0, r - 2, r - 1, flash ? '#fca5a5' : '#7c3aed');
  if (s.armor) {
    ctx.strokeStyle = s.armor;
    ctx.beginPath();
    ctx.arc(-1, 0, r - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
  }
  hands(ctx, s, [15, 15], [14, -15]);

  // Cappello runico visto dall'alto: falda, cono e punta piegata
  circle(ctx, 1, 0, 14, flash ? '#fca5a5' : '#4c1d95');
  circle(ctx, 0, 0, 8.5, s.helm || '#6d28d9');
  poly(ctx, [[-3, -7], [-21, 2 + s.sway], [-3, 7]], '#5b21b6');
  circle(ctx, -21, 2 + s.sway, 3, '#fde68a');
  eyes(ctx, 11.5, 4);

  // Due sfere elementali in orbita
  ctx.lineWidth = 2;
  for (const [i, color] of [[0, '#fb923c'], [1, '#7dd3fc']]) {
    const a = now * 2.2 + i * Math.PI;
    circle(ctx, Math.cos(a) * (r + 9), Math.sin(a) * (r + 9), 3.8, color);
  }
}
