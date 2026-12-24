import { ZONE } from '../../data/config.js';
import { roundedRectPath } from './renderUtils.js';

export function drawVillageGround(ctx) {
  const v = ZONE.village;
  ctx.fillStyle = 'rgba(214, 190, 140, 0.55)';
  ctx.beginPath();
  ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(120, 72, 30, 0.75)';
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawHouses(ctx) {
  for (const h of ZONE.houses) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(h.x + 8, h.y + 10, h.w, h.h);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e293b';
    ctx.fillStyle = h.roof;
    roundedRectPath(ctx, h.x, h.y, h.w, h.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(h.x + 4, h.y + 4, h.w - 8, h.h / 2 - 4);
    ctx.beginPath();
    ctx.moveTo(h.x + 6, h.y + h.h / 2);
    ctx.lineTo(h.x + h.w - 6, h.y + h.h / 2);
    ctx.stroke();
    ctx.fillStyle = '#44291a';
    ctx.fillRect(h.x + h.w / 2 - 12, h.y + h.h - 26, 24, 26);
  }
}

function label(ctx, text, x, y, color) {
  ctx.font = '700 13px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawPortal(ctx, now) {
  const p = ZONE.portal;
  ctx.fillStyle = 'rgba(88, 28, 135, 0.75)';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 26, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f0abfc';
  for (let i = 0; i < 3; i++) {
    const a = now * 2 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 7 + i * 6, 11 + i * 7, 0, a, a + 3.6);
    ctx.stroke();
  }
  label(ctx, p.name, p.x, p.y - 44, '#f0abfc');
}

export function drawNpcs(ctx, game, now) {
  for (const npc of ZONE.npcs) {
    ctx.fillStyle = npc.color;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(npc.x, npc.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fcd9a8';
    ctx.beginPath();
    ctx.arc(npc.x, npc.y - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    label(ctx, npc.name, npc.x, npc.y - 26, '#fef3c7');
    if (npc.questGiver) label(ctx, '!', npc.x, npc.y - 44 + Math.sin(now * 4) * 3, '#facc15');
  }
  label(ctx, ZONE.name.toUpperCase(), ZONE.village.x, ZONE.village.y - ZONE.village.radius - 16, '#fde68a');
}

export function drawMoveMarker(ctx, hero, now) {
  const p = hero.moveTarget;
  if (!p || hero.dead) return;
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 9 + Math.sin(now * 8) * 3, 0, Math.PI * 2);
  ctx.stroke();
}
