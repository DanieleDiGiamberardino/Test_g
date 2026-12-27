import { WORLD_SIZE, EXPEDITION_BY_ID } from '../../data/config.js';
import { dungeonView, drawDungeonPlan } from './DungeonMinimap.js';
import { getZone } from '../ZoneSystem.js';
import { landscapeOf } from '../../data/landscape.js';
import { drawMapIcon } from './mapIcons.js';
import { difficultyLook, sceneTheme } from './DifficultyScenery.js';
import { bountyHint } from '../BountyGuide.js';
import { drawEventMark, drawBountyMark } from './ZoneEventRenderer.js';
import { getObjectiveSpawn, getObjectiveExit } from '../ObjectiveGuide.js';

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
  const theme = sceneTheme(game);
  const s = size / WORLD_SIZE;
  const zone = getZone(game);
  ctx.fillStyle = theme.minimapBg;
  ctx.fillRect(0, 0, size, size);
  const look = difficultyLook(game);
  if (look) {
    ctx.fillStyle = look.minimapWash;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.strokeStyle = theme.road?.[1] || '#b69367';
  ctx.lineWidth = 2.5;
  for (const road of [...zone.roads, ...(zone.gateTrails || [])]) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * s, y * s) : ctx.lineTo(x * s, y * s)));
    ctx.stroke();
  }
  dot(ctx, zone.village.x * s, zone.village.y * s, zone.village.radius * s, theme.camp || 'rgba(214, 190, 140, 0.75)');
  for (const n of game.nodes) {
    ctx.fillStyle = ['tree', 'cactus', 'snowpine', 'spire'].includes(n.type) ? theme.treeStroke : theme.stoneOuter;
    ctx.fillRect(n.x * s - 1, n.y * s - 1, 2.5, 2.5);
  }
  for (const p of landscapeOf(zone.id).landmarks) drawMapIcon(ctx, p.icon, p.x * s, p.y * s, 3.6);
  renderer.minimapBg = bg;
  renderer.minimapDirty = false;
}

export function renderMinimap(renderer, game, camX, camY, viewW, viewH) {
  const ctx = renderer.minimapCtx;
  const size = renderer.minimapCanvas.width;
  if (renderer.minimapDirty) rebuildBackground(renderer, game, size);
  const view = game.dungeon ? dungeonView(game.dungeon.layout, size) : { s: size / WORLD_SIZE, ox: 0, oy: 0 };
  const { s } = view;
  ctx.save();
  if (game.dungeon) {
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, size, size);
    ctx.translate(view.ox, view.oy);
    drawDungeonPlan(ctx, game, s);
  } else ctx.drawImage(renderer.minimapBg, 0, 0);

  // Cerchio giallo sull'obiettivo, o sul varco che porta alla sua zona
  const exit = game.dungeon ? null : getObjectiveExit(game);
  const spawn = game.dungeon ? null : getObjectiveSpawn(game) || (exit && { ...exit, radius: 0 });
  if (spawn) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(spawn.x * s, spawn.y * s, Math.max(7, spawn.radius * s) + Math.sin(performance.now() * 0.006) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!game.dungeon) {
    const { npcs, portal, exits, stash } = getZone(game);
    dot(ctx, stash.x * s, stash.y * s, 2.8, '#b45309');
    for (const npc of npcs) dot(ctx, npc.x * s, npc.y * s, 2.4, '#38bdf8');
    if (portal) dot(ctx, portal.x * s, portal.y * s, 3.2, '#f0abfc');
    for (const w of getZone(game).waypoints) dot(ctx, w.x * s, w.y * s, 3.2, '#7dd3fc');
    for (const e of getZone(game).entrances) dot(ctx, e.x * s, e.y * s, 3.2, EXPEDITION_BY_ID[e.id].theme.ring);
    for (const e of exits) dot(ctx, e.x * s, e.y * s, 3.2, '#fdba74');
  }
  if (!game.dungeon) {
    const hint = bountyHint(game);
    if (hint?.point) drawBountyMark(ctx, hint.point.x * s, hint.point.y * s, 4.5);
    if (game.zoneEvent) drawEventMark(ctx, game.zoneEvent, s, 5, performance.now() * 0.001);
  }
  for (const m of game.mobs) {
    if (m.dead || m.def.dummy) continue;
    if (m.def.hunter) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x * s, m.y * s, 8 + Math.sin(performance.now() * 0.008) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    dot(ctx, m.x * s, m.y * s, m.def.isBoss ? 4.5 : 1.8, m.def.mapColor || (m.def.isBoss ? '#c084fc' : m.def.id === 'wolf' ? '#e2e8f0' : '#ef4444'));
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(camX * s, camY * s, viewW * s, viewH * s);
  dot(ctx, game.hero.x * s, game.hero.y * s, 4, '#0f172a');
  dot(ctx, game.hero.x * s, game.hero.y * s, 2.8, '#ffffff');
  ctx.restore();
}
