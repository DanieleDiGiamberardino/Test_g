// Riserva vettoriale dei Draghi (vista dall'alto, muso verso destra)
const poly = (ctx, r, points, fill) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x * r, y * r) : ctx.moveTo(x * r, y * r)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
};

function drawDragon(ctx, r, m, color, accent, step) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#14141c';
  const flap = 1 + step * 0.12;
  for (const s of [-1, 1]) {
    poly(ctx, r, [[0.2, s * 0.4], [-0.1, s * 1.8 * flap], [-0.4, s * 1.1], [-0.8, s * 1.5 * flap], [-0.6, s * 0.4]], color);
  }
  poly(ctx, r, [[-0.5, -0.4], [-1.7, step * 0.3], [-0.5, 0.4]], color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.8, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  poly(ctx, r, [[0.6, -0.3], [1.5, -0.15], [1.6, 0], [1.5, 0.15], [0.6, 0.3]], color);
  for (const s of [-1, 1]) poly(ctx, r, [[0.9, s * 0.25], [0.55, s * 0.65], [1.15, s * 0.22]], accent);
  poly(ctx, r, [[0.3, 0], [-0.1, -0.2], [-0.5, 0], [-0.1, 0.2]], accent);
}

export const DRAGON_SHAPES = { dune_dragon: drawDragon, frost_dragon: drawDragon, obsidian_dragon: drawDragon };
