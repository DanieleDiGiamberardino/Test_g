// Portali di Aldemara sul campo: sprite (o arco vettoriale di riserva) e vortice se già scoperto
import { getZone } from '../ZoneSystem.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

function drawFallback(ctx, p, lit) {
  ctx.lineWidth = 9;
  ctx.strokeStyle = lit ? '#cbd5e1' : '#64748b';
  ctx.beginPath();
  ctx.moveTo(p.x - 24, p.y + 26);
  ctx.lineTo(p.x - 24, p.y - 10);
  ctx.arc(p.x, p.y - 10, 24, Math.PI, 0);
  ctx.lineTo(p.x + 24, p.y + 26);
  ctx.stroke();
  ctx.fillStyle = lit ? '#b7791f' : '#475569';
  ctx.fillRect(p.x - 36, p.y + 24, 72, 9);
}

function swirl(ctx, p, now) {
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const a = -now * 1.6 + (i * Math.PI * 2) / 3;
    ctx.strokeStyle = i === 1 ? '#fde68a' : '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2, 4 + i * 4, 7 + i * 6, 0, a, a + 3.4);
    ctx.stroke();
  }
}

export function drawWaypoints(ctx, game, now) {
  const found = game.discoveredPortals || [];
  for (const p of getZone(game).waypoints) {
    const lit = found.includes(p.id);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 32, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    const sprite = getRaster('world/waypoint', lit ? { lit: 'on' } : {});
    if (sprite) drawSprite(ctx, sprite, p.x, p.y + 32);
    else drawFallback(ctx, p, lit);
    if (lit) swirl(ctx, p, now);
    ctx.font = '700 13px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText(p.name, p.x, p.y - 62);
    ctx.fillStyle = lit ? '#bae6fd' : '#94a3b8';
    ctx.fillText(p.name, p.x, p.y - 62);
  }
}
