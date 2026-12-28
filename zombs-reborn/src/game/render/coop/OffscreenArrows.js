// Frecce ai bordi verso i compagni fuori schermo: direzione ammorbidita, classe e distanza
import { getClass } from '../../../data/config.js';

export const PIXELS_PER_METER = 32;
// Margini liberi dall'HUD: colonne ai lati, barra del Boss sopra, barra azioni sotto
const INSET = { left: 290, right: 270, top: 80, bottom: 160 };
const SMOOTH = 0.1;
const angles = new Map();
let lastNow = 0;

const ICON = { warrior: 'G', cleric: 'C', mage: 'M', archer: 'A' };

function smooth(id, target, dt) {
  const prev = angles.get(id) ?? target;
  const diff = Math.atan2(Math.sin(target - prev), Math.cos(target - prev));
  const next = prev + diff * Math.min(1, dt / SMOOTH);
  angles.set(id, next);
  return next;
}

// Punto del rettangolo libero nella direzione dell'alleato
export function edgePoint(angle, w, h) {
  const dx = Math.cos(angle) || 1e-6;
  const dy = Math.sin(angle) || 1e-6;
  // Su schermi piccoli i margini non superano un quarto del lato
  const side = dx > 0 ? Math.min(INSET.right, w / 4) : Math.min(INSET.left, w / 4);
  const edge = dy > 0 ? Math.min(INSET.bottom, h / 4) : Math.min(INSET.top, h / 4);
  const k = Math.min((w / 2 - side) / Math.abs(dx), (h / 2 - edge) / Math.abs(dy));
  return { x: w / 2 + dx * k, y: h / 2 + dy * k };
}

export function drawOffscreenArrows(ctx, game, camX, camY, w, h, now) {
  const dt = Math.min(0.1, now - lastNow);
  lastNow = now;
  for (const ally of game.allies.values()) {
    const sx = ally.hero.x - camX;
    const sy = ally.hero.y - camY;
    if (sx >= 0 && sx <= w && sy >= 0 && sy <= h) continue;
    const angle = smooth(ally.id, Math.atan2(sy - h / 2, sx - w / 2), dt);
    const { x, y } = edgePoint(angle, w, h);
    const down = Boolean(ally.down);
    const color = down ? '#f87171' : getClass(ally.classId).color;
    ctx.save();
    ctx.translate(x, y);
    if (down) ctx.globalAlpha = 0.6 + Math.sin(now * 9) * 0.4;
    ctx.fillStyle = 'rgba(10, 10, 16, 0.85)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.lineTo(17, -7);
    ctx.lineTo(17, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = '900 14px Rubik, sans-serif';
    ctx.fillText(down ? '✚' : ICON[getClass(ally.classId).id], 0, 5);
    ctx.font = '800 11px Rubik, sans-serif';
    ctx.fillText(`${Math.round(Math.hypot(ally.hero.x - game.hero.x, ally.hero.y - game.hero.y) / PIXELS_PER_METER)} m`, 0, 29);
    ctx.restore();
  }
}
