// Elementi propri delle Rovine: colonne, macerie e tende

export function drawRuinNode(ctx, n, theme) {
  ctx.strokeStyle = theme.stoneStroke;
  ctx.lineWidth = 4;
  if (n.type === 'column') {
    // Capitello quadrato sopra il fusto spezzato
    ctx.save();
    ctx.rotate(n.seed);
    ctx.fillStyle = theme.stoneOuter;
    const half = n.radius * 0.82;
    ctx.fillRect(-half, -half, half * 2, half * 2);
    ctx.strokeRect(-half, -half, half * 2, half * 2);
    ctx.restore();
    ctx.fillStyle = theme.stoneInner;
    ctx.beginPath();
    ctx.arc(0, 0, n.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.moss;
    ctx.beginPath();
    ctx.arc(n.radius * 0.3, -n.radius * 0.35, n.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  for (const [i, k] of [[0, 0.62], [1, 0.45], [2, 0.38]]) {
    const a = n.seed + i * 2.1;
    const size = n.radius * k;
    const x = Math.cos(a) * n.radius * 0.45;
    const y = Math.sin(a) * n.radius * 0.45;
    ctx.fillStyle = i === 0 ? theme.stoneInner : theme.stoneOuter;
    ctx.beginPath();
    ctx.rect(x - size, y - size * 0.75, size * 2, size * 1.5);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawTent(ctx, h) {
  const cx = h.x + h.w / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, h.y + h.h, h.w * 0.6, h.h * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = h.roof;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, h.y);
  ctx.lineTo(h.x + h.w, h.y + h.h);
  ctx.lineTo(h.x, h.y + h.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(cx, h.y + h.h * 0.4);
  ctx.lineTo(cx + h.w * 0.16, h.y + h.h);
  ctx.lineTo(cx - h.w * 0.16, h.y + h.h);
  ctx.closePath();
  ctx.fill();
}
