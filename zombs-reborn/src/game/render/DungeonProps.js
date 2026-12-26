// Bauli e Santuario sul pavimento della spedizione: sprite (o riserva vettoriale) ed etichette
import { CHESTS, SHRINES, LOCKED_LABEL } from '../../data/dungeonInteractables.js';
import { EXPEDITION_BY_ID } from '../../data/config.js';
import { getZone } from '../ZoneSystem.js';
import { isUnlocked } from '../DungeonSystem.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

export function drawLabel(ctx, text, x, y, color) {
  ctx.font = '700 13px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y, w, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, chest) {
  const treasure = chest.kind === 'treasure';
  shadow(ctx, chest.x, chest.y + 18, treasure ? 30 : 24);
  const sprite = getRaster(treasure ? 'dprop/treasure' : 'dprop/chest', chest.open ? { open: 'on' } : {});
  if (sprite) drawSprite(ctx, sprite, chest.x, chest.y + 18);
  else {
    ctx.fillStyle = treasure ? '#6d2f4a' : '#8a5a2b';
    ctx.fillRect(chest.x - 22, chest.y - (chest.open ? 2 : 14), 44, chest.open ? 20 : 32);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(chest.x - 22, chest.y + 2, 44, 5);
  }
  if (chest.open) return;
  const text = chest.locked ? LOCKED_LABEL : `${CHESTS[chest.kind].name} [E]`;
  // Bloccato: sotto, per non coprire la targhetta del Guardiano che gli sta davanti
  drawLabel(ctx, text, chest.x, chest.y + (chest.locked ? 38 : -38), chest.locked ? '#fca5a5' : '#fde68a');
}

function drawShrine(ctx, shrine, now) {
  const def = SHRINES[shrine.id];
  shadow(ctx, shrine.x, shrine.y + 24, 30);
  const sprite = getRaster('dprop/shrine', { rune: shrine.id, color: def.color, ...(shrine.used ? { used: 'on' } : {}) });
  if (sprite) drawSprite(ctx, sprite, shrine.x, shrine.y + 24);
  else {
    ctx.fillStyle = shrine.used ? '#475569' : def.color;
    ctx.fillRect(shrine.x - 14, shrine.y - 40, 28, 64);
  }
  if (shrine.used) return;
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(shrine.x, shrine.y + 22, 36 + Math.sin(now * 3) * 3, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawLabel(ctx, `${def.name} [E]`, shrine.x, shrine.y - 56, def.color);
}

export function drawInteractables(ctx, d, now) {
  for (const chest of d.chests || []) drawChest(ctx, chest);
  if (d.shrine) drawShrine(ctx, d.shrine, now);
}

// Gli archi nel mondo aperto: nome e livello richiesto, spenti se la spedizione è ancora chiusa
export function drawEntrances(ctx, game, now) {
  for (const e of getZone(game).entrances) {
    const { name, level, theme } = EXPEDITION_BY_ID[e.id];
    const open = isUnlocked(game, e.id);
    const color = open ? theme.ring : '#64748b';
    shadow(ctx, e.x, e.y + 30, 46);
    const sprite = getRaster('dprop/entrance', { color });
    if (sprite) drawSprite(ctx, sprite, e.x, e.y + 30);
    else {
      ctx.fillStyle = '#5b6577';
      ctx.fillRect(e.x - 36, e.y - 46, 72, 76);
      ctx.fillStyle = color;
      ctx.fillRect(e.x - 20, e.y - 24, 40, 54);
    }
    drawLabel(ctx, name, e.x, e.y - 84 + Math.sin(now * 2) * 2, open ? '#f8fafc' : '#94a3b8');
    drawLabel(ctx, `Lv. ${level}${open ? '' : ' • chiusa'}`, e.x, e.y - 68 + Math.sin(now * 2) * 2, color);
  }
}
