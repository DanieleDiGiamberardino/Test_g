import { DUNGEON } from '../../data/config.js';
import { arenaFloor } from './sprites/tiles.js';

export function drawArena(ctx, theme, now) {
  const a = DUNGEON.arena;
  ctx.fillStyle = theme.floor;
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
  ctx.fill();
  const floor = arenaFloor(theme, a.radius);
  if (floor) ctx.drawImage(floor, a.x - a.radius, a.y - a.radius);
  ctx.lineWidth = 3;
  ctx.strokeStyle = theme.ring;
  ctx.globalAlpha = 0.2;
  for (let r = 140; r < a.radius; r += 140) {
    ctx.beginPath();
    ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.strokeStyle = theme.border;
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([26, 22]);
  ctx.lineDashOffset = -now * 30;
  ctx.lineWidth = 6;
  ctx.strokeStyle = theme.accent;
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
