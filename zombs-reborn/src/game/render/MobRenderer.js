import { RUIN_SHAPES } from './RuinMobShapes.js';
import { registerVariantSprites } from './VariantOrnaments.js';
import { registerSprites, getSprite } from './SpriteRegistry.js';
import { COMBO_STATES, ELITE, ELITE_AFFIXES } from '../../data/config.js';

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawRatkin(ctx, r, m, color, accent, step) {
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, 0);
  ctx.quadraticCurveTo(-r * 1.6, step * r * 0.7, -r * 2, -step * r * 0.3);
  ctx.stroke();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ellipse(ctx, -r * 0.1, 0, r, r * 0.78, color);
  for (const side of [-1, 1]) ellipse(ctx, r * 0.45, side * r * 0.66, r * 0.36, r * 0.36, accent);
  ellipse(ctx, r * 0.75, 0, r * 0.58, r * 0.46, color);
  ellipse(ctx, r * 1.3, 0, r * 0.14, r * 0.14, accent);
}

function drawWolf(ctx, r, m, color, accent, step) {
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ellipse(ctx, -r * 0.6 + step * 6 * side, side * r * 0.68, r * 0.28, r * 0.2, '#334155');
    ellipse(ctx, r * 0.45 - step * 6 * side, side * r * 0.68, r * 0.28, r * 0.2, '#334155');
  }
  ellipse(ctx, -r * 1.3, step * 4, r * 0.55, r * 0.22, color);
  ellipse(ctx, -r * 0.15, 0, r * 1.15, r * 0.66, color);
  ellipse(ctx, r * 0.95, 0, r * 0.6, r * 0.52, color);
  for (const side of [-1, 1]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(r * 0.75, side * r * 0.45);
    ctx.lineTo(r * 0.55, side * r * 0.95);
    ctx.lineTo(r * 1.1, side * r * 0.4);
    ctx.fill();
    ctx.stroke();
  }
  ellipse(ctx, r * 1.5, 0, r * 0.3, r * 0.22, accent);
}

function drawKing(ctx, r, m, color, accent, step) {
  drawRatkin(ctx, r, m, color, '#f472b6', step);
  ctx.fillStyle = accent;
  ctx.beginPath();
  for (const [x, y] of [[0.3, -0.5], [0.95, -0.55], [0.6, -0.2], [1.05, 0], [0.6, 0.2], [0.95, 0.55], [0.3, 0.5]]) ctx.lineTo(x * r, y * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

registerSprites('mob', { ratkin: drawRatkin, wolf: drawWolf, ratkin_king: drawKing, ...RUIN_SHAPES });
registerVariantSprites();

// Micro-spinta lontano dall'eroe e tremolio finché dura il flash: solo disegno
function hitOffset(m, hero, now) {
  const k = Math.max(0, m.hitFlash);
  if (!k || !hero) return { x: 0, y: 0 };
  const dx = m.x - hero.x;
  const dy = m.y - hero.y;
  const d = Math.hypot(dx, dy) || 1;
  const push = k * k * (m.def.isBoss ? 3 : 7);
  const wobble = Math.sin(now * 70) * k * 1.8;
  return { x: (dx / d) * push - (dy / d) * wobble, y: (dy / d) * push + (dx / d) * wobble };
}

// Stati di Combo: alone sul corpo se Congelato o Consacrato, un rombo per gli altri sopra il livello
function drawStates(ctx, m, by) {
  const on = Object.keys(COMBO_STATES).filter((id) => m.states?.[id] > 0);
  for (const id of ['frozen', 'consecrated']) {
    if (!on.includes(id)) continue;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = COMBO_STATES[id].color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  on.forEach((id, i) => {
    const x = m.x + (i - (on.length - 1) / 2) * 11;
    const y = by - 19;
    ctx.fillStyle = COMBO_STATES[id].color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 4.5, y);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x - 4.5, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

// Anello a terra del capobranco Élite
function drawEliteRing(ctx, m, now) {
  ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
  ctx.strokeStyle = ELITE.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(m.x, m.y + 3, m.radius + 9 + Math.sin(now * 4) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// Corona, nome e affissi: si disegnano dopo tutti i nemici, per restare leggibili nel branco
export function drawEliteTag(ctx, m) {
  const by = m.y - m.radius - 16;
  ctx.font = '700 11px Rubik, sans-serif';
  ctx.textAlign = 'center';
  const affixes = m.def.elite.map((id) => ELITE_AFFIXES[id]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  const text = (value, y, color) => {
    ctx.strokeText(value, m.x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, m.x, y);
  };
  text(`[Élite] Lv.${m.def.level}`, by - 17, ELITE.color);
  text(affixes.map((a) => a.name).join(' • '), by - 5, affixes[0].color);
  ctx.fillStyle = ELITE.color;
  ctx.beginPath();
  for (const [x, y] of [[-10, 0], [-10, -11], [-5, -5], [0, -13], [5, -5], [10, -11], [10, 0]]) ctx.lineTo(m.x + x, by - 31 + y);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
}

// Alone degli Obelischi: chi ci sta dentro è potenziato
export function drawObeliskAuras(ctx, mobs, now) {
  for (const o of mobs) {
    if (!o.def.obelisk || o.dead) continue;
    ctx.fillStyle = 'rgba(244, 63, 94, 0.07)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -now * 14;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.def.buffRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawMob(ctx, m, now, hero) {
  const { def, radius: r } = m;
  const step = m.state === 'idle' ? Math.sin(now * 2 + m.homeX) * 0.3 : Math.sin(now * 14 + m.homeX);
  const lunge = Math.sin(m.attackAnim * Math.PI) * r * 0.45;
  const flash = m.hitFlash > 0.35;

  if (def.elite) drawEliteRing(ctx, m, now);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(m.x + 4, m.y + 7, r * 1.1, r * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();

  const hit = hitOffset(m, hero, now);
  ctx.save();
  ctx.translate(m.x + hit.x, m.y + hit.y);
  ctx.rotate(m.angle);
  ctx.translate(lunge, 0);
  getSprite(`mob/${def.sprite || def.shape || def.id}`)(ctx, r, m, flash ? '#ffffff' : def.color, flash ? '#ffffff' : def.accent, step);
  ctx.fillStyle = '#ef4444';
  for (const side of def.obelisk ? [] : [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.95, side * r * 0.22, Math.max(2, r * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const bw = Math.max(30, r * 2);
  const by = m.y - r - 16;
  if (m.hp < m.maxHp || def.isBoss || def.elite) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(m.x - bw / 2 - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = def.isBoss ? '#c084fc' : '#ef4444';
    ctx.fillRect(m.x - bw / 2, by, bw * Math.max(0, m.hp / m.maxHp), 4);
  }
  if (m.bleed) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(m.x + bw / 2 + 7, by + 2 + Math.sin(now * 8) * 1.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Incenerito dal Set delle Ceneri
  if (m.ash > 0) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(m.x - bw / 2 - 7, by + 2 + Math.sin(now * 9) * 1.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Marchiato dal Set del Conquistatore
  if (m.mark > 0) {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (m.stun > 0) {
    ctx.fillStyle = '#facc15';
    for (let i = 0; i < 3; i++) {
      const a = now * 5 + (i * Math.PI * 2) / 3;
      ctx.fillRect(m.x + Math.cos(a) * r - 2, m.y - r + Math.sin(a) * 4 - 2, 4, 4);
    }
  }
  // Gli Élite hanno più righe di testo: gli stati di Combo salgono sopra
  drawStates(ctx, m, def.elite ? by - 40 : by);
  ctx.font = '700 11px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = def.isBoss ? '#e9d5ff' : '#f1f5f9';
  const named = def.isBoss || def.variant || def.obelisk || def.dummy;
  if (!def.elite) ctx.fillText(named ? `${def.name} Lv.${def.level}` : `Lv.${def.level}`, m.x, by - 5);
}
