// Landmark di regione sul campo: sprite (o ometto di pietre di riserva) e nome quando si è vicini.
// Sono a terra e non fermano nessuno: eroi e nemici vi passano sopra
import { landscapeOf } from '../../data/landscape.js';
import { getZone } from '../ZoneSystem.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

const LABEL_RANGE = 340;
// Il raster è a risoluzione doppia: ingrandire fin qui non sfoca
const SCALE = 1.4;

// Nome su fondo traslucido con contorno netto: si legge anche in corsa su sabbia e neve
export function drawLabel(ctx, name, x, y, color = '#f5e6bd') {
  ctx.font = '700 13px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  const half = ctx.measureText(name).width / 2 + 9;
  ctx.fillStyle = 'rgba(12, 14, 22, 0.58)';
  ctx.beginPath();
  ctx.roundRect(x - half, y - 15, half * 2, 21, 6);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0b0e16';
  ctx.strokeText(name, x, y);
  ctx.fillStyle = color;
  ctx.fillText(name, x, y);
}

function drawFallback(ctx, p) {
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#1e293b';
  for (const [dx, dy, r, fill] of [[-18, 0, 13, '#64748b'], [16, 2, 15, '#475569'], [-2, -12, 17, '#94a3b8']]) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawLandmarks(ctx, game, visible) {
  const { hero } = game;
  for (const p of landscapeOf(getZone(game).id).landmarks) {
    if (!visible(p, 130)) continue;
    const sprite = getRaster(`landmark/${p.kind}`);
    if (sprite) drawSprite(ctx, sprite, p.x, p.y, { scale: SCALE });
    else drawFallback(ctx, p);
    // Durante un evento parla la sua scritta (`drawEventLabel`)
    if (game.zoneEvent?.spot.id === p.id) continue;
    if (Math.hypot(hero.x - p.x, hero.y - p.y) > LABEL_RANGE) continue;
    drawLabel(ctx, p.name, p.x, p.y - 112);
  }
}
