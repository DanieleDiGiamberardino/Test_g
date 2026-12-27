// Nemici a sprite: di 3/4, specchiati verso dove guardano. Solo lettura: lato di specchio e cima del
// disegno stanno in WeakMap locali
import { MANIFEST } from './art/manifest.js';
import { getRaster, pickRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { breath, stride, facing } from './sprites/anim.js';

export const MOB_FLASH = 0.52;
// I piedi stanno sotto il centro della collisione, in proporzione al raggio
const FOOT = 0.7;

const sides = new WeakMap();
const tops = new WeakMap();

// Cima del disegno: barre, nomi e segni si appoggiano qui
export const mobTop = (m) => tops.get(m) ?? m.y - m.radius;

export function spriteId(def, dungeonId) {
  if (def.art) return `boss_${def.art}`;
  if (dungeonId && def.id === 'mythic_boss') return `boss_${dungeonId}`;
  if (def.dummy) return def.isBoss ? 'training_dummy_boss' : 'training_dummy';
  return def.sprite || def.archetype || def.id;
}

function pulse(ctx, x, y, size, color, now) {
  const halo = getRaster('fx/halo', { color });
  if (!halo) return;
  ctx.globalAlpha = 0.45 + Math.sin(now * 9) * 0.25;
  drawSprite(ctx, halo, x, y, { scale: size / 16 });
  ctx.globalAlpha = 1;
}

// `false` se lo sprite non è pronto: chi chiama disegna la sagoma vettoriale
export function drawMobSprite(ctx, m, now, { hit, difficulty, dungeonId }) {
  const { def, radius: r } = m;
  const key = `mob/${spriteId(def, dungeonId)}`;
  const spec = MANIFEST[key];
  if (!spec) return false;
  const still = def.obelisk || def.dummy;
  const side = still ? 1 : facing(m.angle, sides.get(m) || 1);
  sides.set(m, side);
  const tier = def.variant && !def.void && !dungeonId && difficulty !== 'normal' ? difficulty : undefined;
  const sprite = pickRaster(key, { tier, west: side < 0 });
  if (!sprite) return false;

  const scale = r / spec.r;
  const feet = m.y + r * FOOT;
  tops.set(m, feet - (spec.ay - (spec.top ?? 0) - (spec.oy || 0)) * scale);
  const phase = now * 2.6 + (m.homeX || 0);
  let pose = { ...breath(phase / 2.6), bob: 0, tilt: 0 };
  if (def.dummy) pose = { sx: 1, sy: 1, bob: 0, tilt: Math.sin(now * 28) * Math.max(0, m.hitFlash) * 0.28 };
  else if (def.obelisk) pose = { sx: 1, sy: 1, bob: 0, tilt: 0 };
  else if (m.state !== 'idle') pose = stride(now * 11 + (m.homeX || 0));
  const lunge = Math.sin(m.attackAnim * Math.PI) * r * 0.45;
  const x = m.x + hit.x + Math.cos(m.angle) * lunge;
  const y = feet + hit.y + Math.sin(m.angle) * lunge + pose.bob * scale;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(m.x + 3, feet + 1, r * 1.05, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  if (def.archetype === 'detonator') pulse(ctx, x, y - r, r * 1.9, '#ff8a1f', now);
  if (m.telegraph || m.cast) pulse(ctx, x, y - r, r * 1.7, def.accent, now);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.rotate(pose.tilt);
  ctx.scale(pose.sx * scale, pose.sy * scale);
  drawSprite(ctx, sprite, 0, 0, { flash: m.hitFlash > (hit.flash ?? MOB_FLASH) });
  ctx.restore();
  return true;
}
