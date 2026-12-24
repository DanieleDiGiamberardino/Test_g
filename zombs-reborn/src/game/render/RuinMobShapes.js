// Sagome dei nemici di Valscura, viste dall'alto e rivolte verso +x

function blob(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function poly(ctx, r, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x * r, y * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Snello, con cappuccio e due lame
function drawRaider(ctx, r, m, color, accent, step) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  for (const side of [-1, 1]) {
    poly(ctx, r, [[0.2, side * 0.75], [1.7 + step * 0.2 * side, side * 0.6], [0.3, side * 0.95]], '#e2e8f0');
    blob(ctx, 0.1 * r, side * r * 0.72, r * 0.28, r * 0.24, accent);
  }
  blob(ctx, -r * 0.1, 0, r * 0.75, r * 0.85, color);
  poly(ctx, r, [[-1.2, 0], [-0.3, -0.55], [0.65, 0], [-0.3, 0.55]], '#713f12');
}

// Massiccio, scudo davanti e costole in vista
function drawGuardian(ctx, r, m, color, accent, step) {
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#1e293b';
  for (const side of [-1, 1]) blob(ctx, step * 4 * side, side * r * 0.82, r * 0.38, r * 0.32, color);
  blob(ctx, -r * 0.15, 0, r * 0.85, r * 0.8, color);
  ctx.strokeStyle = accent;
  for (const x of [-0.55, -0.2, 0.15]) {
    ctx.beginPath();
    ctx.moveTo(x * r, -r * 0.55);
    ctx.lineTo(x * r, r * 0.55);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1e293b';
  blob(ctx, r * 0.45, 0, r * 0.42, r * 0.42, color);
  poly(ctx, r, [[1, -0.8], [1.35, -0.5], [1.35, 0.5], [1, 0.8]], '#78716c');
}

// Veste a punta e globo d'ombra che pulsa mentre carica
function drawCultist(ctx, r, m, color, accent, step) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  poly(ctx, r, [[-1.5, step * 0.25], [-0.4, -0.95], [0.75, -0.55], [0.75, 0.55], [-0.4, 0.95]], color);
  blob(ctx, r * 0.25, 0, r * 0.55, r * 0.55, '#1e1b4b');
  const charge = m.telegraph ? 0.55 : 0.3;
  blob(ctx, r * 1.2, r * 0.6, r * charge, r * charge, accent);
}

// Corona di braci, mantello e spalle corazzate
function drawLord(ctx, r, m, color, accent, step) {
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1e293b';
  poly(ctx, r, [[-1.6, step * 0.2], [-0.8, -0.9], [0.3, -0.7], [0.3, 0.7], [-0.8, 0.9]], '#7c2d12');
  for (const side of [-1, 1]) poly(ctx, r, [[-0.35, side * 0.6], [0.15, side * 1.25], [0.55, side * 0.6]], '#57534e');
  blob(ctx, 0, 0, r * 0.75, r * 0.72, color);
  poly(ctx, r, [[0.25, -0.55], [1.05, -0.5], [0.65, -0.2], [1.2, 0], [0.65, 0.2], [1.05, 0.5], [0.25, 0.55]], accent);
}

export const RUIN_SHAPES = {
  ruin_raider: drawRaider, bone_guardian: drawGuardian, shadow_cultist: drawCultist, ash_lord: drawLord,
};
