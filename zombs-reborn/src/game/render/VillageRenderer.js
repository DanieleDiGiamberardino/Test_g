import { DUNGEON } from '../../data/config.js';
import { getZone } from '../ZoneSystem.js';
import { drawTent } from './RuinsRenderer.js';
import { roundedRectPath } from './renderUtils.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { breath } from './sprites/anim.js';
import { campStage } from './campStage.js';

export function drawVillageGround(ctx, zone, theme) {
  const v = zone.village;
  ctx.fillStyle = theme.camp || 'rgba(214, 190, 140, 0.55)';
  ctx.beginPath();
  ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(120, 72, 30, 0.75)';
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawHouses(ctx, zone) {
  for (const h of zone.houses) {
    const sprite = getRaster(h.tent ? 'world/tent' : 'world/house', { sw: h.w, sh: h.h, roof: h.roof });
    if (sprite) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(h.x + h.w / 2 + 8, h.y + h.h, h.w * 0.6, h.h * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawSprite(ctx, sprite, h.x, h.y);
      continue;
    }
    if (h.tent) { drawTent(ctx, h); continue; }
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

// `note`: riga sotto il nome, per un portale ancora chiuso
function gateLabel(ctx, p, y, color, note) {
  if (note) label(ctx, note, p.x, y, color);
  label(ctx, p.name, p.x, note ? y - 16 : y, note ? '#94a3b8' : color);
}

// Arco a sprite con il vortice animato nell'apertura
function drawArch(ctx, p, now, glow, lv, warm, note) {
  const sprite = getRaster('camp/portal', { lv, glow, warm });
  if (!sprite) return false;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 30, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSprite(ctx, sprite, p.x, p.y + 30);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = glow;
  for (let i = 0; i < 3; i++) {
    const a = now * 2 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 6, 5 + i * 5, 7 + i * 7, 0, a, a + 3.6);
    ctx.stroke();
  }
  gateLabel(ctx, p, p.y - (lv >= 5 ? 62 : 50), glow, note);
  return true;
}

function drawGate(ctx, p, now, fill, glow, { lv = 1, warm = false, note = '' } = {}) {
  if (drawArch(ctx, p, now, glow, lv, warm, note)) return;
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 26, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = glow;
  for (let i = 0; i < 3; i++) {
    const a = now * 2 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 7 + i * 6, 11 + i * 7, 0, a, a + 3.6);
    ctx.stroke();
  }
  gateLabel(ctx, p, p.y - 44, glow, note);
}

// Portale Mitico e varchi verso le altre zone
export function drawPortals(ctx, game, now) {
  const zone = getZone(game);
  const lv = campStage(game.camp);
  // Sotto il livello richiesto è spento e fermo, come gli archi delle spedizioni chiuse
  if (zone.portal && game.hero.level < DUNGEON.unlockLevel) {
    drawGate(ctx, zone.portal, 0, 'rgba(30, 41, 59, 0.75)', '#64748b', { lv, note: `dal Lv. ${DUNGEON.unlockLevel}` });
  } else if (zone.portal) drawGate(ctx, zone.portal, now, 'rgba(88, 28, 135, 0.75)', '#f0abfc', { lv });
  for (const exit of zone.exits) drawGate(ctx, exit, now, 'rgba(124, 45, 18, 0.75)', '#fcd34d', { warm: true });
}

function drawStash(ctx, p, lv) {
  const sprite = getRaster('camp/stash', { lv });
  if (sprite) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 12, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSprite(ctx, sprite, p.x, p.y + 14);
    label(ctx, p.name, p.x, p.y - 30, '#fde68a');
    return;
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(p.x - 17, p.y - 6, 40, 24);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  ctx.fillStyle = '#92400e';
  roundedRectPath(ctx, p.x - 20, p.y - 14, 40, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b45309';
  ctx.fillRect(p.x - 18, p.y - 12, 36, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(p.x - 4, p.y - 5, 8, 9);
  label(ctx, p.name, p.x, p.y - 22, '#fde68a');
}

export function drawNpcs(ctx, game, now) {
  const zone = getZone(game);
  drawStash(ctx, zone.stash, campStage(game.camp));
  for (const npc of zone.npcs) {
    const sprite = getRaster(`npc/${npc.id}`);
    if (sprite) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(npc.x + 2, npc.y + 14, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const { sx, sy } = breath(now + npc.x);
      ctx.save();
      ctx.translate(npc.x, npc.y + 14);
      ctx.scale(sx, sy);
      drawSprite(ctx, sprite, 0, 0);
      ctx.restore();
      label(ctx, npc.name, npc.x, npc.y - 46, '#fef3c7');
      if (npc.questGiver) label(ctx, '!', npc.x, npc.y - 64 + Math.sin(now * 4) * 3, '#facc15');
      continue;
    }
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
  label(ctx, zone.name.toUpperCase(), zone.village.x, zone.village.y - zone.village.radius - 16, '#fde68a');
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
