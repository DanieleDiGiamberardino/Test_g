import { INK, circle, poly, ellipse, eyes, cape, hands, glow } from './shared.js';

export function drawArcher(ctx, s) {
  const { r, flash } = s;
  cape(ctx, s, '#14532d', 29, 16);

  // Faretra a tracolla con le impennature che sporgono
  ctx.save();
  ctx.translate(-13, 7);
  ctx.rotate(0.55);
  for (const y of [-4, 0, 4]) poly(ctx, [[-17, y - 2.5], [-11, y], [-17, y + 2.5]], '#f8fafc');
  poly(ctx, [[-12, -6], [10, -5], [10, 5], [-12, 6]], '#92400e');
  ctx.restore();

  ctx.lineWidth = 3;
  ellipse(ctx, 0, 0, r - 3, r - 1, flash ? '#fca5a5' : '#15803d');
  if (s.armor) {
    ctx.strokeStyle = s.armor;
    ctx.beginPath();
    ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
  }

  // Arco lungo davanti: la corda si tende e poi scocca
  const pull = s.swing * 11;
  const tipX = 19;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(tipX, -24);
  ctx.lineTo(tipX - pull, 0);
  ctx.lineTo(tipX, 24);
  ctx.stroke();
  const limb = () => {
    ctx.beginPath();
    ctx.moveTo(tipX, -24);
    ctx.quadraticCurveTo(tipX + 22 - pull * 0.4, 0, tipX, 24);
    ctx.stroke();
  };
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  limb();
  glow(ctx, s, () => {
    ctx.strokeStyle = s.weapon || '#b45309';
    ctx.lineWidth = 3.5;
    limb();
  });
  ctx.strokeStyle = INK;
  if (s.swing > 0.05) {
    ctx.lineWidth = 2;
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(tipX - pull, -1.2, 22, 2.4);
    poly(ctx, [[tipX - pull + 20, -4], [tipX - pull + 29, 0], [tipX - pull + 20, 4]], '#cbd5e1');
  }
  ctx.lineWidth = 3;
  hands(ctx, s, [15 - pull, 5], [23, -4]);

  // Cappuccio a punta
  poly(ctx, [[5, -12], [-19, s.sway], [5, 12]], s.helm || (flash ? '#fca5a5' : '#166534'));
  circle(ctx, 2, 0, 11.5);
  circle(ctx, 6, 0, 7, flash ? '#fca5a5' : '#fcd34d');
  eyes(ctx, 9.5, 3);
}
