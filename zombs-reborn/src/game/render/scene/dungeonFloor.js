// Pavimento di una spedizione al buio: lastre, sporco, muri in pietra e buio di contatto lungo i muri.
// Colori chiari: a scurire pensa la lightmap. Si cuoce una volta per pianta e profilo
import { layoutBounds, trace } from '../DungeonRenderer.js';
import { noise } from '../vfx/seed.js';
import { gritTile } from './textures.js';

const TILE = 256;
const ROWS = 4;
const AO = 1 / 8;
// Un pavimento pesa 15-25 MB: si tengono gli ultimi due, chi torna in una spedizione lo ricuoce
const KEEP = 2;
const baked = [];
// Fili di luce e d'ombra delle lastre e crepe, se il profilo non ne dà di suoi
const SLAB = ['rgba(214, 224, 255, 0.16)', 'rgba(16, 16, 44, 0.2)', 'rgba(20, 20, 50, 0.45)'];

function canvasOf(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas;
}

// Lastre sfalsate che si ripetono senza giunte: quelle a cavallo del bordo si disegnano due volte
function slabs({ stones, joint, slab: [lit, dim, crack] = SLAB }) {
  const canvas = canvasOf(TILE, TILE);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = joint;
  ctx.fillRect(0, 0, TILE, TILE);
  const rh = TILE / ROWS;
  for (let row = 0; row < ROWS; row++) {
    const cuts = [0, 1, 2].map((i) => (i / 3) * TILE + (noise(row, i) - 0.5) * 34 + (row % 2) * 42);
    cuts.forEach((x, i) => {
      const w = (cuts[i + 1] ?? cuts[0] + TILE) - x;
      const tone = noise(row * 7 + 3, i);
      for (const at of [x - TILE, x, x + TILE]) {
        ctx.fillStyle = stones[Math.floor(tone * stones.length)];
        ctx.beginPath();
        ctx.roundRect(at + 1.5, row * rh + 1.5, w - 3, rh - 3, 5);
        ctx.fill();
        // Filo di luce in alto a sinistra, ombra in basso a destra
        ctx.lineWidth = 2;
        ctx.strokeStyle = lit;
        ctx.beginPath();
        ctx.moveTo(at + 3.5, (row + 1) * rh - 7);
        ctx.lineTo(at + 3.5, row * rh + 3.5);
        ctx.lineTo(at + w - 7, row * rh + 3.5);
        ctx.stroke();
        ctx.strokeStyle = dim;
        ctx.beginPath();
        ctx.moveTo(at + w - 3.5, row * rh + 7);
        ctx.lineTo(at + w - 3.5, (row + 1) * rh - 3.5);
        ctx.lineTo(at + 7, (row + 1) * rh - 3.5);
        ctx.stroke();
        // Qualche lastra incrinata
        if (tone > 0.72) {
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = crack;
          ctx.beginPath();
          ctx.moveTo(at + w * 0.3, row * rh + 3);
          ctx.lineTo(at + w * 0.42, row * rh + rh * 0.45);
          ctx.lineTo(at + w * 0.36, row * rh + rh * 0.7);
          ctx.lineTo(at + w * 0.55, (row + 1) * rh - 4);
          ctx.stroke();
        }
      }
    });
  }
  return canvas;
}

function union(ctx, shapes) {
  ctx.beginPath();
  for (const s of shapes) {
    if (s.radius === undefined) ctx.rect(s.x, s.y, s.w, s.h);
    else {
      ctx.moveTo(s.x + s.radius, s.y);
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    }
  }
}

// Buio lungo i muri: il fuori della pianta, piccolo e mediato attorno, scostato verso il basso a destra
function paintWallShade(ctx, box, shapes, tint) {
  const mask = canvasOf(box.w * AO, box.h * AO);
  const m = mask.getContext('2d');
  m.fillStyle = `rgb(${tint})`;
  m.fillRect(0, 0, mask.width, mask.height);
  m.globalCompositeOperation = 'destination-out';
  m.scale(AO, AO);
  m.translate(-box.x, -box.y);
  union(m, shapes);
  m.fill();
  const soft = canvasOf(mask.width, mask.height);
  const s = soft.getContext('2d');
  s.globalCompositeOperation = 'lighter';
  const rings = [[1, 1], [8, 2.2], [12, 4.6]];
  const total = rings.reduce((n, [count]) => n + count, 0);
  s.globalAlpha = 1 / total;
  for (const [count, r] of rings) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      s.drawImage(mask, Math.cos(a) * r + 1, Math.sin(a) * r + 1.6);
    }
  }
  ctx.save();
  union(ctx, shapes);
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(soft, box.x, box.y, box.w, box.h);
  ctx.restore();
}

function paint(ctx, layout, theme, look, box) {
  const shapes = [...layout.corridors, ...layout.rooms].map((r) => r.shape);
  const [ink, stone, lit] = look.floor.wall;
  // Muro a conci: fondo scuro, pietra, giunti, filo chiaro sul bordo interno
  for (const [width, color, dash, shift] of [[46, ink, [], 0], [40, stone, [], 0], [40, ink, [2.5, 31], 0], [22, lit, [30, 3.5], 0], [22, ink, [2.5, 31], 15], [7, ink, [], 0]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.lineDashOffset = shift;
    for (const s of shapes) { trace(ctx, s); ctx.stroke(); }
  }
  ctx.setLineDash([]);
  const grit = gritTile(look.floor.dirt);
  for (const tile of [slabs(look.floor), grit]) {
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.globalAlpha = tile === grit ? 0.5 : 1;
    for (const s of shapes) { trace(ctx, s); ctx.fill(); }
  }
  // Cerchi runici: Sala Boss e sale tonde
  ctx.strokeStyle = theme.ring;
  for (const { shape: s, boss } of layout.rooms) {
    if (s.radius === undefined) continue;
    const rings = boss ? [70, 82, 210, s.radius - 96] : [s.radius * 0.42, s.radius * 0.42 + 9];
    for (const [i, r] of rings.entries()) {
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = i % 2 ? 1.5 : 3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  paintWallShade(ctx, box, shapes, look.light.tint);
}

export function darkFloor(layout, theme, look) {
  let entry = baked.find((b) => b.layout === layout && b.look === look);
  if (!entry) {
    const box = layoutBounds(layout);
    const canvas = canvasOf(box.w, box.h);
    const ctx = canvas.getContext('2d');
    ctx.translate(-box.x, -box.y);
    paint(ctx, layout, theme, look, box);
    entry = { layout, look, canvas, box };
    baked.push(entry);
    if (baked.length > KEEP) baked.shift();
  }
  return entry;
}
