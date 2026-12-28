// Sale, corridoi, barriera e pilastri delle spedizioni. Il pavimento si disegna una volta per
// pianta e tema, poi è un solo `drawImage`
import { arenaFloor } from './sprites/tiles.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { openShapes } from '../DungeonLayout.js';

const MARGIN = 24;
const floors = new Map();

export function trace(ctx, s) {
  ctx.beginPath();
  if (s.radius !== undefined) ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
  else ctx.roundRect(s.x, s.y, s.w, s.h, 18);
}

const bounds = (s) => (s.radius !== undefined
  ? [s.x - s.radius, s.y - s.radius, s.x + s.radius, s.y + s.radius]
  : [s.x, s.y, s.x + s.w, s.y + s.h]);

export function layoutBounds(layout) {
  const boxes = [...layout.rooms, ...layout.corridors].map((r) => bounds(r.shape));
  const [x0, y0] = [0, 1].map((i) => Math.min(...boxes.map((b) => b[i])) - MARGIN);
  const [x1, y1] = [2, 3].map((i) => Math.max(...boxes.map((b) => b[i])) + MARGIN);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// Ritaglio sull'area percorribile. Forme tutte nello stesso verso (orario) e regola `nonzero`: dove un
// corridoio entra in una sala le aree si sommano invece di bucarsi
export function clipDungeon(ctx, dungeon) {
  ctx.beginPath();
  for (const s of openShapes(dungeon.layout, dungeon.open)) {
    if (s.radius === undefined) ctx.rect(s.x, s.y, s.w, s.h);
    else {
      ctx.moveTo(s.x + s.radius, s.y);
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2, false);
    }
  }
  ctx.clip('nonzero');
}

// Preavvisi e pericoli a terra non escono dai muri; all'aperto si disegnano e basta
export function withDungeonClip(ctx, dungeon, draw) {
  if (!dungeon) return draw();
  ctx.save();
  clipDungeon(ctx, dungeon);
  draw();
  ctx.restore();
}

// Prima i contorni di tutte le forme, poi i pavimenti: restano visibili solo i bordi esterni
function paint(ctx, layout, theme) {
  const shapes = [...layout.corridors, ...layout.rooms].map((r) => r.shape);
  const outline = (width, color, dash = []) => {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    for (const s of shapes) { trace(ctx, s); ctx.stroke(); }
  };
  outline(30, '#14141c');
  outline(22, theme.border);
  outline(8, theme.accent, [22, 18]);
  ctx.setLineDash([]);
  ctx.fillStyle = theme.floor;
  for (const s of shapes) { trace(ctx, s); ctx.fill(); }
  // Lastre di pietra dentro ogni sala
  for (const { shape } of layout.rooms) {
    const [x0, y0, x1, y1] = bounds(shape);
    const radius = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
    const tile = arenaFloor(theme, shape.radius ?? radius);
    if (!tile) continue;
    ctx.save();
    trace(ctx, shape);
    ctx.clip();
    ctx.drawImage(tile, (x0 + x1) / 2 - tile.width / 2, (y0 + y1) / 2 - tile.height / 2);
    ctx.restore();
  }
  // Assi dei ponti e anelli runici nella Sala Boss
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = theme.ring;
  ctx.lineWidth = 3;
  for (const { shape: s } of layout.corridors) {
    const upright = s.h >= s.w;
    for (let k = 40; k < (upright ? s.h : s.w) - 20; k += 46) {
      ctx.beginPath();
      ctx.moveTo(upright ? s.x + 22 : s.x + k, upright ? s.y + k : s.y + 22);
      ctx.lineTo(upright ? s.x + s.w - 22 : s.x + k, upright ? s.y + k : s.y + s.h - 22);
      ctx.stroke();
    }
  }
  const boss = layout.rooms.find((r) => r.boss).shape;
  for (let r = 140; r < boss.radius; r += 140) {
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function floorFor(layout, theme) {
  const key = `${layout.id}|${theme.floor}`;
  if (!floors.has(key)) {
    const box = layoutBounds(layout);
    const canvas = document.createElement('canvas');
    canvas.width = box.w;
    canvas.height = box.h;
    const ctx = canvas.getContext('2d');
    ctx.translate(-box.x, -box.y);
    paint(ctx, layout, theme);
    floors.set(key, { canvas, box });
  }
  return floors.get(key);
}

// Cortina di rune sul corridoio che porta al Boss
export function drawBarrier(ctx, layout, theme, now) {
  for (const { shape, barrier } of layout.corridors) {
    if (!barrier) continue;
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.22 + Math.sin(now * 3) * 0.08;
    ctx.fillRect(shape.x, barrier - 26, shape.w, 26);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = -now * 40;
    ctx.beginPath();
    ctx.moveTo(shape.x, barrier);
    ctx.lineTo(shape.x + shape.w, barrier);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const x = shape.x + 24 + i * ((shape.w - 48) / 3);
      ctx.save();
      ctx.translate(x, barrier - 13 + Math.sin(now * 2 + i) * 3);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();
    }
  }
}

export function drawDungeon(ctx, theme, d, now) {
  const { canvas, box } = floorFor(d.layout, theme);
  ctx.drawImage(canvas, box.x, box.y);
  if (!d.open) drawBarrier(ctx, d.layout, theme, now);
}

export function drawPillar(ctx, n, theme) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(n.x + 6, n.y + 12, n.radius * 0.85, n.radius * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Basamento grande quanto la collisione
  ctx.fillStyle = theme.floor;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(n.x, n.y, n.radius * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const sprite = getRaster('prop/pillar');
  if (sprite) {
    drawSprite(ctx, sprite, n.x, n.y + n.radius * 0.45, { scale: n.radius / 30 });
    return;
  }
  ctx.fillStyle = theme.border;
  ctx.fillRect(n.x - 14, n.y - 62, 28, 70);
}

// Preavviso delle esplosioni dei nemici
export function drawHazards(ctx, hazards) {
  for (const h of hazards) {
    ctx.fillStyle = `rgba(249, 115, 22, ${0.15 + 0.3 * (1 - h.time / h.delay)})`;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
