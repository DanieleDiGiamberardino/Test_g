// Ping tattici nel mondo e sulla minimappa, più i compagni sulla minimappa
import { PING_KINDS, WORLD_SIZE, getClass } from '../../../data/config.js';
import { dungeonView } from '../DungeonMinimap.js';

export function drawPings(ctx, game, now) {
  for (const p of game.pings) {
    const { color, icon, name } = PING_KINDS[p.kind];
    const pulse = (now * 1.6) % 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 1 - pulse;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + pulse * 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = '900 20px Rubik, sans-serif';
    ctx.fillText(icon, 0, 7);
    ctx.font = '800 11px Rubik, sans-serif';
    ctx.fillText(name, 0, -20);
    ctx.restore();
  }
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCoopMinimap(ctx, game, size, now) {
  const view = game.dungeon ? dungeonView(game.dungeon.layout, size) : { s: size / WORLD_SIZE, ox: 0, oy: 0 };
  const { s } = view;
  ctx.save();
  ctx.translate(view.ox, view.oy);
  for (const ally of game.allies.values()) {
    dot(ctx, ally.hero.x * s, ally.hero.y * s, 4.2, '#000');
    dot(ctx, ally.hero.x * s, ally.hero.y * s, 3, ally.down ? '#f87171' : getClass(ally.classId).color);
  }
  for (const p of game.pings) {
    ctx.strokeStyle = PING_KINDS[p.kind].color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x * s, p.y * s, 5 + Math.sin(now * 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
