// Bauli e Santuario sul pavimento della spedizione: sprite (o riserva vettoriale) ed etichette
import { CHESTS, SHRINES } from '../../data/dungeonInteractables.js';
import { EXPEDITION_BY_ID } from '../../data/config.js';
import { getZone } from '../ZoneSystem.js';
import { isUnlocked } from '../DungeonSystem.js';
import { inShape } from '../DungeonLayout.js';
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
}

export function drawInteractables(ctx, d, now) {
  for (const chest of d.chests || []) drawChest(ctx, chest);
  if (d.shrine) drawShrine(ctx, d.shrine, now);
}

const PLATE = 18;
const EDGE = 8;

// Dove sta la targhetta larga `width` di un oggetto in (x, y): a distanza `up` sopra, o `down` sotto se
// sopra la sala è finita, sempre dentro i muri (rettangolo o corda del cerchio). Ritorna il centro
export function labelSpot(layout, x, y, width, { up, down, below = false }) {
  const room = layout?.rooms.find((r) => inShape(r.shape, x, y, 0))?.shape;
  if (!room) return { x, y: below ? y + down : y - up };
  const top = room.radius === undefined ? room.y : room.y - room.radius;
  const bottom = room.radius === undefined ? room.y + room.h : room.y + room.radius;
  const fits = (cy) => cy - PLATE / 2 >= top + EDGE && cy + PLATE / 2 <= bottom - EDGE
    && (room.radius === undefined || chord(room, cy) * 2 >= width + EDGE * 2);
  const [first, second] = below ? [y + down, y - up] : [y - up, y + down];
  const cy = fits(first) ? first : second;
  const [left, right] = room.radius === undefined ? [room.x, room.x + room.w] : [room.x - chord(room, cy), room.x + chord(room, cy)];
  return { x: Math.max(left + EDGE + width / 2, Math.min(right - EDGE - width / 2, x)), y: cy };
}

// Metà larghezza della sala tonda al bordo della targhetta più lontano dal centro
function chord(room, cy) {
  const dy = Math.abs(cy - room.y) + PLATE / 2;
  return Math.sqrt(Math.max(0, room.radius ** 2 - dy ** 2));
}

function plate(ctx, layout, ent, text, color, offsets) {
  const w = ctx.measureText(text).width + 16;
  const at = labelSpot(layout, ent.x, ent.y, w, offsets);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.92)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(at.x - w / 2, at.y - PLATE / 2, w, PLATE, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, at.x, at.y + 4);
}

// Targhette scure, disegnate sopra nemici e pilastri
export function drawInteractableLabels(ctx, d) {
  ctx.font = '800 12px Rubik, sans-serif';
  ctx.textAlign = 'center';
  for (const chest of d.chests || []) {
    if (chest.open) continue;
    const def = CHESTS[chest.kind];
    // Bloccato: sotto, per non coprire la targhetta del Guardiano che gli sta davanti
    plate(ctx, d.layout, chest, chest.locked ? def.locked : `${def.name} [E]`, chest.locked ? '#fca5a5' : '#fde68a',
      { up: 42, down: 38, below: chest.locked });
  }
  const { shrine } = d;
  if (shrine && !shrine.used) {
    const def = SHRINES[shrine.id];
    plate(ctx, d.layout, shrine, `${def.name} [E]`, def.color, { up: 60, down: 46 });
  }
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
