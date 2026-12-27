// Pennellate comuni del terreno. Ogni chiamata raggruppa molte forme in un solo tracciato
export function trace(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

export function polyline(ctx, points, width, color) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  trace(ctx, points);
  ctx.stroke();
}

export function ribbon(ctx, { left, right }, fill) {
  ctx.fillStyle = fill;
  trace(ctx, left);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function blob(ctx, x, y, rx, ry, angle, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

// Ciottoli sparsi in un cerchio: un solo riempimento
export function scatter(ctx, rng, x, y, radius, count, [small, big], fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const a = rng.next() * Math.PI * 2;
    const d = Math.sqrt(rng.next()) * radius;
    const r = small + rng.next() * (big - small);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d;
    ctx.moveTo(px + r, py);
    ctx.ellipse(px, py, r, r * 0.7, a, 0, Math.PI * 2);
  }
  ctx.fill();
}

// Poligono irregolare attorno a un centro
export function jaggedRing(rng, x, y, radius, sides, jitter) {
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    const r = radius * (1 + (rng.next() - 0.5) * jitter);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
}
