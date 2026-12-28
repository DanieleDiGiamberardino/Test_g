import { getTacticalMap } from '../MapModel.js';
import { bountyHint } from '../BountyGuide.js';
import { drawEventMark, drawBountyMark } from './ZoneEventRenderer.js';
import { drawMapIcon } from './mapIcons.js';
import { drawFog } from './FogRenderer.js';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

// Terreno (strade e case incluse) e ostacoli: si ridisegna solo al cambio zona
function buildBackground(renderer, game, size, scale) {
  const bg = document.createElement('canvas');
  bg.width = size;
  bg.height = size;
  const ctx = bg.getContext('2d');
  const theme = game.chapter.theme;
  ctx.drawImage(renderer.terrainCanvas, 0, 0, size, size);
  for (const n of game.nodes) {
    ctx.fillStyle = n.type === 'tree' ? theme.treeStroke : theme.stoneOuter;
    circle(ctx, n.x * scale, n.y * scale, Math.max(2, n.radius * scale));
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
  ctx.fillRect(0, 0, size, size);
  return bg;
}

function drawArea(ctx, area, scale, now) {
  const x = area.x * scale;
  const y = area.y * scale;
  const r = Math.max(14, area.radius * scale);
  if (area.quest) {
    const primary = area.quest === 'primary';
    const pulse = primary ? (Math.sin(now * 4) + 1) / 2 : 0.3;
    ctx.fillStyle = `rgba(250, 204, 21, ${0.12 + pulse * 0.18})`;
    circle(ctx, x, y, r + 6 + pulse * 8);
    ctx.fill();
    ctx.setLineDash(primary ? [] : [9, 7]);
    ctx.lineWidth = primary ? 3.5 : 2.5;
    ctx.strokeStyle = '#facc15';
  } else {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.75)';
  }
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawHeroMarker(ctx, hero, scale, now) {
  const x = hero.x * scale;
  const y = hero.y * scale;
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 - ((now * 0.9) % 1) * 0.8})`;
  ctx.lineWidth = 2;
  circle(ctx, x, y, 9 + ((now * 0.9) % 1) * 14);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hero.angle);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-7, 8);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, -8);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

export function renderTacticalMap(renderer, game, now) {
  if (game.panel !== 'map' || (game.mapTab || 'zone') !== 'zone' || game.dungeon) return;
  const base = document.getElementById('tactical-base');
  const top = document.getElementById('tactical-hero');
  if (!base || !top) return;
  const model = getTacticalMap(game);
  const size = base.width;
  const scale = size / model.size;
  renderer.mapBg ||= buildBackground(renderer, game, size, scale);

  const ctx = base.getContext('2d');
  ctx.drawImage(renderer.mapBg, 0, 0);
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)';
  ctx.lineWidth = 2.5;
  circle(ctx, model.safe.x * scale, model.safe.y * scale, model.safe.radius * scale);
  ctx.stroke();
  for (const area of model.areas) if (!area.quest) drawArea(ctx, area, scale, now);
  for (const p of model.landmarks) drawMapIcon(ctx, p.icon, p.x * scale, p.y * scale, 10);
  drawFog(ctx, game, size);
  for (const area of model.areas) if (area.quest) drawArea(ctx, area, scale, now);
  // Sopra la targhetta dell'area, che ne coprirebbe il centro
  const hint = bountyHint(game);
  if (hint?.point) drawBountyMark(ctx, hint.point.x * scale, hint.point.y * scale - 26, 9);
  if (game.zoneEvent) drawEventMark(ctx, game.zoneEvent, scale, 12, now);

  const over = top.getContext('2d');
  over.clearRect(0, 0, size, size);
  drawHeroMarker(over, model.hero, scale, now);
}
