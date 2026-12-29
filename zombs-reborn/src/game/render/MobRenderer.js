import { DRAGON_SHAPES } from './DragonShapes.js';
import { RUIN_SHAPES } from './RuinMobShapes.js';
import { BIOME_SHAPES } from './BiomeMobShapes.js';
import { registerVariantSprites } from './VariantOrnaments.js';
import { registerSprites, getSprite } from './SpriteRegistry.js';
import { drawMobSprite, spriteId } from './MobSprite.js';
import { impactPunch } from './juice.js';
import { drawMobStatus } from './MobStatus.js';
import { drawEliteRing } from './EliteSigns.js';

export { drawObeliskAuras } from './MobStatus.js';
export { drawEliteTag } from './EliteSigns.js';
export { warmMobs } from './MobSprite.js';
export { spriteId };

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

registerSprites('mob', { ratkin: drawRatkin, wolf: drawWolf, ratkin_king: drawKing, ...RUIN_SHAPES, ...BIOME_SHAPES, ...DRAGON_SHAPES });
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

// `scene`: difficoltà e spedizione, che cambiano l'aspetto senza toccare il nemico
export function drawMob(ctx, m, now, hero, scene = {}) {
  if (m.def.elite) drawEliteRing(ctx, m, now, scene.reduced);
  const hit = hitOffset(m, hero, now);
  const punch = impactPunch(m, scene.impacts, scene.reduced);
  if (punch) Object.assign(hit, { x: hit.x + punch.x, y: hit.y + punch.y, flash: punch.flash });
  if (!drawMobSprite(ctx, m, now, { hit, ...scene })) drawVectorMob(ctx, m, now, hit);
  // Al buio barre e nomi si disegnano dopo la lightmap
  if (!scene.deferStatus) drawMobStatus(ctx, m, now);
}

// Riserva vettoriale: durante il caricamento degli sprite e senza DOM
function drawVectorMob(ctx, m, now, hit) {
  const { def, radius: r } = m;
  const step = m.state === 'idle' ? Math.sin(now * 2 + m.homeX) * 0.3 : Math.sin(now * 14 + m.homeX);
  const lunge = Math.sin(m.attackAnim * Math.PI) * r * 0.45;
  const flash = m.hitFlash > 0.35;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(m.x + 4, m.y + 7, r * 1.1, r * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(m.x + hit.x, m.y + hit.y);
  ctx.rotate(m.angle);
  ctx.translate(lunge, 0);
  (getSprite(`mob/${def.sprite}`) || getSprite(`mob/${def.shape || def.id}`))?.(ctx, r, m, flash ? '#ffffff' : def.color, flash ? '#ffffff' : def.accent, step);
  ctx.fillStyle = '#ef4444';
  for (const side of def.obelisk ? [] : [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.95, side * r * 0.22, Math.max(2, r * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
