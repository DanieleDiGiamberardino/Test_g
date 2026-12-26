// Caso apparente dei VFX: un hash di numeri (posizione, scatto di tempo, indice). Stessi dati, stesso disegno
export function hash(...values) {
  let h = 2166136261;
  for (const v of values) {
    h = Math.imul(h ^ (Math.round(v) | 0), 16777619);
    h ^= h >>> 13;
  }
  return h >>> 0;
}

export const noise = (seed, i) => (hash(seed, i) % 1024) / 1024;

// Linea spezzata da (x1, y1) a (x2, y2): saette e crepe. Traccia soltanto, lo stile è di chi chiama
export function jagged(ctx, x1, y1, x2, y2, seed, amp = 10, steps = 5) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    const off = (noise(seed, i) - 0.5) * 2 * amp;
    ctx.lineTo(x1 + (x2 - x1) * k + nx * off, y1 + (y2 - y1) * k + ny * off);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
