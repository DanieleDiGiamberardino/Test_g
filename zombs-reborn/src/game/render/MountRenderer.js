// Destriero sotto l'eroe: zampe lontane, corpo e sella, eroe, testa e zampe vicine. Solo lettura;
// il galoppo dipende dal passo percorso, mai dal caso
import { MOUNT, MOUNT_BY_ID } from '../../data/mounts.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { facing } from './sprites/anim.js';
import { INK } from './art/bible.js';

// Anche rispetto al punto a terra e sfasamento del passo
const FAR = [{ x: -11, y: -20, shift: Math.PI }, { x: 17, y: -20, shift: 0.7 }];
const NEAR = [{ x: -17, y: -18, shift: Math.PI - 0.7 }, { x: 12, y: -18, shift: 0 }];
const SWING = 0.65;
// Il destriero è più grande dell’eroe che lo monta
const SCALE = 1.3;

const memory = new WeakMap();

function recall(hero, now) {
  let m = memory.get(hero);
  if (!m) {
    m = { side: 1, x: hero.x, y: hero.y, movingUntil: 0 };
    memory.set(hero, m);
  }
  if (Math.hypot(hero.x - m.x, hero.y - m.y) > 0.4) m.movingUntil = now + 0.12;
  m.x = hero.x;
  m.y = hero.y;
  m.side = facing(hero.angle, m.side);
  return m;
}

export const gallop = (walkPhase, moving) => ({
  bob: moving ? -Math.abs(Math.sin(walkPhase * 0.8)) * 3 : 0,
  angle: (shift) => (moving ? Math.sin(walkPhase * 0.8 + shift) * SWING : 0),
});

function rasters(id) {
  const parts = Object.fromEntries(['body', 'head', 'leg', 'legfar'].map((p) => [p, getRaster(`mount/${id}/${p}`)]));
  return Object.values(parts).every(Boolean) ? parts : null;
}

// Riserva vettoriale: senza DOM o mentre gli sprite si caricano
function vector(ctx, part, mount) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.fillStyle = part === 'legfar' ? mount.coat[1] : mount.coat[0];
  ctx.beginPath();
  if (part === 'body') ctx.ellipse(0, -22, 23, 11, 0, 0, Math.PI * 2);
  else if (part === 'head') {
    ctx.moveTo(-5, 2);
    ctx.lineTo(9, -24);
    ctx.lineTo(24, -15);
    ctx.lineTo(8, 5);
    ctx.closePath();
  } else ctx.rect(-3, 0, 6, 19);
  ctx.fill();
  ctx.stroke();
}

function place(ctx, parts, part, x, y, angle, mount) {
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  if (parts) drawSprite(ctx, parts[part], 0, 0);
  else vector(ctx, part, mount);
  ctx.restore();
}

// Coordinate locali: origine a terra sotto l'eroe, già specchiate verso dove guarda
function layer(ctx, hero, side, ground, fn) {
  ctx.save();
  ctx.translate(hero.x, ground);
  ctx.scale(side * SCALE, SCALE);
  fn();
  ctx.restore();
}

export function drawMounted(ctx, hero, now, feet, drawRider) {
  const mount = MOUNT_BY_ID[hero.mount] || MOUNT_BY_ID.lightshire;
  const m = recall(hero, now);
  const step = gallop(hero.walkPhase, now < m.movingUntil);
  const ground = hero.y + feet;
  const parts = rasters(mount.id);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(hero.x + 4, ground, 39, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  layer(ctx, hero, m.side, ground, () => {
    for (const l of FAR) place(ctx, parts, 'legfar', l.x, l.y + step.bob, step.angle(l.shift), mount);
    place(ctx, parts, 'body', 0, step.bob, 0, mount);
  });
  ctx.save();
  ctx.translate(0, step.bob - MOUNT.ride);
  drawRider();
  ctx.restore();
  layer(ctx, hero, m.side, ground, () => {
    place(ctx, parts, 'head', 19, -23 + step.bob, 0, mount);
    for (const l of NEAR) place(ctx, parts, 'leg', l.x, l.y + step.bob, step.angle(l.shift), mount);
  });
}
