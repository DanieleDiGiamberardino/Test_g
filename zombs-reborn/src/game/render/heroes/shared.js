// Mattoni comuni dei modelli eroe. Spazio locale: l'eroe guarda verso +x, la sua destra è +y
export const INK = '#1e293b';

export function circle(ctx, x, y, r, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, fill, angle = 0) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function eyes(ctx, x, gap) {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x, -gap, 2, 0, Math.PI * 2);
  ctx.arc(x, gap, 2, 0, Math.PI * 2);
  ctx.fill();
}

// Mantello che ondeggia col passo
export function cape(ctx, s, fill, length = 30, width = 17) {
  ctx.fillStyle = s.flash ? '#fca5a5' : fill;
  ctx.beginPath();
  ctx.moveTo(-4, -width);
  ctx.quadraticCurveTo(-length, -width - 2 + s.sway, -length + 2, s.sway * 2);
  ctx.quadraticCurveTo(-length, width + 2 + s.sway, -4, width);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function hands(ctx, s, right, left, fill = '#fcd34d') {
  const color = s.flash ? '#fca5a5' : fill;
  circle(ctx, right[0] + s.sway, right[1], 6, color);
  circle(ctx, left[0] - s.sway, left[1], 6, color);
}

// Il colore di rarità dell'arma, con un alone da Raro in su
export function glow(ctx, s, draw) {
  ctx.save();
  if (s.glow) {
    ctx.shadowColor = s.glow;
    ctx.shadowBlur = 10 + Math.sin(s.now * 5) * 4;
  }
  draw();
  ctx.restore();
}
