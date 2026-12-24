import { DUNGEON } from '../../data/config.js';

export function drawArena(ctx, now) {
  const a = DUNGEON.arena;
  ctx.fillStyle = '#2a2140';
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.18)';
  for (let r = 140; r < a.radius; r += 140) {
    ctx.beginPath();
    ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#7e22ce';
  ctx.stroke();
  ctx.setLineDash([26, 22]);
  ctx.lineDashOffset = -now * 30;
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f0abfc';
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Preavviso delle esplosioni dei nemici
export function drawHazards(ctx, hazards) {
  for (const h of hazards) {
    ctx.fillStyle = `rgba(249, 115, 22, ${0.15 + 0.3 * (1 - h.time / h.delay)})`;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
