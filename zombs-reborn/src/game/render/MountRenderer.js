// Destriero sotto l'eroe: zampe lontane, corpo e sella, eroe, testa e zampe vicine. Solo lettura;
// il galoppo dipende dal passo percorso, mai dal caso
import { MOUNT, MOUNT_BY_ID } from '../../data/mounts.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { facing } from './sprites/anim.js';
import { INK } from './art/bible.js';
import { groundShadow } from './scene/shadows.js';

// Anche rispetto al punto a terra e sfasamento del passo
const FAR = [{ x: -13, y: -20.5, shift: Math.PI, hind: true }, { x: 17, y: -20.5, shift: 0.7 }];
const NEAR = [{ x: -18, y: -19, shift: Math.PI - 0.7, hind: true }, { x: 13, y: -19, shift: 0 }];
const SWING = 0.65;
// Dall'anca al ginocchio, e quanto lo stinco si raccoglie mentre la zampa torna avanti
const KNEE = 9;
const FOLD = 1.15;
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
  fold: (shift) => (moving ? Math.max(0, -Math.cos(walkPhase * 0.8 + shift)) * FOLD : 0),
  // Il corpo beccheggia, collo e coda gli vanno contro
  pitch: moving ? Math.sin(walkPhase * 0.8 + 0.6) * 0.045 : 0,
});

function rasters(id) {
  const parts = Object.fromEntries(['body', 'tail', 'head', 'leg', 'legfar', 'haunch', 'haunchfar', 'shin', 'shinfar'].map((p) => [p, getRaster(`mount/${id}/${p}`)]));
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

// Coscia e stinco; nella riserva vettoriale una zampa sola
function leg(ctx, parts, l, far, step, mount) {
  const a = step.angle(l.shift);
  const suffix = far ? 'far' : '';
  const y = l.y + step.bob;
  if (parts) place(ctx, parts, `shin${suffix}`, l.x - Math.sin(a) * KNEE, y + Math.cos(a) * KNEE, a * 0.6 + step.fold(l.shift), mount);
  place(ctx, parts, `${parts && l.hind ? 'haunch' : 'leg'}${suffix}`, l.x, y, a, mount);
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

  groundShadow(ctx, hero.x + 4, ground, 39, 11);

  layer(ctx, hero, m.side, ground, () => {
    for (const l of FAR) leg(ctx, parts, l, true, step, mount);
    if (parts) place(ctx, parts, 'tail', -23, -25 + step.bob, step.pitch * 5 + (step.pitch ? 0.35 : 0), mount);
    place(ctx, parts, 'body', 0, step.bob, step.pitch, mount);
  });
  ctx.save();
  ctx.translate(0, step.bob - MOUNT.ride);
  drawRider();
  ctx.restore();
  layer(ctx, hero, m.side, ground, () => {
    place(ctx, parts, 'head', 19, -23 + step.bob, step.pitch * -1.8 + (step.pitch ? 0.08 : 0), mount);
    for (const l of NEAR) leg(ctx, parts, l, false, step, mount);
  });
}
