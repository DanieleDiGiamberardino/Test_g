import { WORLD_SIZE, ZONE, DUNGEON } from '../../data/config.js';
import { getQuestSpawn } from '../QuestSystem.js';

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rebuildBackground(renderer, game, size) {
  const bg = document.createElement('canvas');
  bg.width = size;
  bg.height = size;
  const ctx = bg.getContext('2d');
  const theme = game.chapter.theme;
  const s = size / WORLD_SIZE;
  ctx.fillStyle = theme.minimapBg;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#b69367';
  ctx.lineWidth = 2.5;
  for (const road of ZONE.roads) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * s, y * s) : ctx.lineTo(x * s, y * s)));
    ctx.stroke();
  }
  dot(ctx, ZONE.village.x * s, ZONE.village.y * s, ZONE.village.radius * s, 'rgba(214, 190, 140, 0.75)');
  for (const n of game.nodes) {
    ctx.fillStyle = n.type === 'tree' ? theme.treeStroke : theme.stoneOuter;
    ctx.fillRect(n.x * s - 1, n.y * s - 1, 2.5, 2.5);
  }
  renderer.minimapBg = bg;
  renderer.minimapDirty = false;
}

export function renderMinimap(renderer, game, camX, camY, viewW, viewH) {
  const ctx = renderer.minimapCtx;
  const size = renderer.minimapCanvas.width;
  if (renderer.minimapDirty) rebuildBackground(renderer, game, size);
  const s = size / WORLD_SIZE;
  if (game.dungeon) {
    const a = DUNGEON.arena;
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, size, size);
    dot(ctx, a.x * s, a.y * s, a.radius * s, '#3b2a5c');
  } else ctx.drawImage(renderer.minimapBg, 0, 0);

  const spawn = game.dungeon ? null : getQuestSpawn(game);
  if (spawn) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(spawn.x * s, spawn.y * s, Math.max(7, spawn.radius * s) + Math.sin(performance.now() * 0.006) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!game.dungeon) {
    for (const npc of ZONE.npcs) dot(ctx, npc.x * s, npc.y * s, 2.4, '#38bdf8');
    dot(ctx, ZONE.portal.x * s, ZONE.portal.y * s, 3.2, '#f0abfc');
  }
  for (const m of game.mobs) {
    if (m.dead) continue;
    dot(ctx, m.x * s, m.y * s, m.def.isBoss ? 4.5 : 1.8, m.def.isBoss ? '#c084fc' : m.def.id === 'wolf' ? '#e2e8f0' : '#ef4444');
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(camX * s, camY * s, viewW * s, viewH * s);
  dot(ctx, game.hero.x * s, game.hero.y * s, 4, '#0f172a');
  dot(ctx, game.hero.x * s, game.hero.y * s, 2.8, '#ffffff');
}
