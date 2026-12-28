// Bordi sfumati: passate concentriche che sommano una rampa lineare. Tutte le linee stanno in un solo
// tracciato, così agli incroci le strade si fondono senza raddoppiare l'opacità
export function softStroke(ctx, lines, half, feather, style, { alpha = 1, steps = 7, dx = 0, dy = 0, bumps = null } = {}) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = style;
  for (let k = 1; k <= steps; k++) {
    ctx.lineWidth = Math.max(1, (half + feather * (1 - (2 * (k - 1)) / Math.max(1, steps - 1)) / 2) * 2);
    ctx.globalAlpha = alpha / (steps - k + 1);
    ctx.beginPath();
    for (const line of lines) line.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
    for (const [x, y] of bumps || []) {
      ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx + 0.1, y + dy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Rigonfiamenti ai lati: punti tondi larghi quanto la strada, spostati di poco
export function edgeBumps(rng, line, reach) {
  const out = [];
  for (let i = 1; i < line.length - 1; i++) {
    const [ax, ay] = line[i - 1];
    const [x, y] = line[i];
    const length = Math.hypot(x - ax, y - ay) || 1;
    const off = (rng.next() - 0.5) * 2 * reach;
    out.push([x - ((y - ay) / length) * off, y + ((x - ax) / length) * off]);
  }
  return out;
}

// Contorno chiuso irregolare: raggio che ondeggia piano lungo il giro
export function wavyRing(rng, x, y, rx, ry, wobble, sides = 48) {
  const waves = [2, 3, 5, 8].map((n) => [n, rng.next() * Math.PI * 2, wobble / Math.sqrt(n)]);
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    const k = 1 + waves.reduce((s, [n, phase, amp]) => s + Math.sin(a * n + phase) * amp, 0);
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
  });
}

export function softShape(ctx, ring, [cx, cy], feather, style, { alpha = 1, steps = 7 } = {}) {
  const reach = Math.max(...ring.map(([x, y]) => Math.hypot(x - cx, y - cy)));
  ctx.fillStyle = style;
  for (let k = 1; k <= steps; k++) {
    const s = 1 + (feather * (0.5 - (k - 1) / Math.max(1, steps - 1))) / reach;
    ctx.globalAlpha = alpha / (steps - k + 1);
    ctx.beginPath();
    ring.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + (x - cx) * s, cy + (y - cy) * s));
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
