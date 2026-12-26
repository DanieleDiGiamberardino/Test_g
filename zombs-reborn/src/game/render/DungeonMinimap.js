// Minimappa delle spedizioni: la sagoma delle sale, inquadrata a tutto riquadro
import { EXPEDITION_BY_ID } from '../../data/config.js';
import { layoutBounds } from './DungeonRenderer.js';

export function dungeonView(layout, size) {
  const box = layoutBounds(layout);
  const s = size / Math.max(box.w, box.h);
  return { s, ox: (size - box.w * s) / 2 - box.x * s, oy: (size - box.h * s) / 2 - box.y * s };
}

// Si chiama con il contesto già traslato di `ox`, `oy`
export function drawDungeonPlan(ctx, game, s) {
  const { layout, open, id } = game.dungeon;
  const { theme } = EXPEDITION_BY_ID[id];
  const fill = (shape, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape.radius !== undefined) ctx.arc(shape.x * s, shape.y * s, shape.radius * s, 0, Math.PI * 2);
    else ctx.rect(shape.x * s, shape.y * s, shape.w * s, shape.h * s);
    ctx.fill();
  };
  for (const { shape } of layout.corridors) fill(shape, theme.border);
  for (const room of layout.rooms) fill(room.shape, room.alcove ? theme.border : theme.floor);
  ctx.fillStyle = '#94a3b8';
  for (const n of game.nodes) ctx.fillRect(n.x * s - 1.5, n.y * s - 1.5, 3, 3);
  // Ciò che si può ancora prendere
  ctx.fillStyle = '#facc15';
  for (const c of game.dungeon.chests || []) if (!c.open) ctx.fillRect(c.x * s - 2.5, c.y * s - 2.5, 5, 5);
  const { shrine } = game.dungeon;
  if (shrine && !shrine.used) {
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(shrine.x * s - 2.5, shrine.y * s - 2.5, 5, 5);
  }
  if (open) return;
  ctx.fillStyle = theme.accent;
  for (const { shape, barrier } of layout.corridors) if (barrier) ctx.fillRect(shape.x * s - 2, barrier * s - 1.5, shape.w * s + 4, 3);
}
