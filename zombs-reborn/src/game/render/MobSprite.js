// Nemici a sprite: di 3/4, specchiati verso dove guardano. I comuni sono montati a pezzi (art/foeManifest.js) e mossi da
// sprites/mobPose.js, i Boss pure (art/bossManifest.js); Manichini e Obelisco sono una figura sola. Sola lettura: le memorie stanno in WeakMap locali
import { MANIFEST } from './art/manifest.js';
import { FOE, FOES } from './art/foeManifest.js';
import { place } from './art/mobRigs.js';
import { getRaster, pickRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { breath, stride } from './sprites/anim.js';
import { mobPose } from './sprites/mobPose.js';
import { recallMob, windupOf } from './sprites/mobMotion.js';
import { groundShadow } from './scene/shadows.js';
import { bossSigns, drawBossOver, drawBossUnder } from './BossSigns.js';
import { crownTop, eliteMarks } from './EliteSigns.js';

export const MOB_FLASH = 0.52;
// I piedi stanno sotto il centro della collisione, in proporzione al raggio
const FOOT = 0.7;

// Aria tra la corona e la barra, oltre a quella che la barra tiene già
const CLEAR = 3;
const tops = new WeakMap();

// Cima del disegno: barre, nomi e segni si appoggiano qui
export const mobTop = (m) => tops.get(m) ?? m.y - m.radius;

export function spriteId(def, dungeonId) {
  if (def.art) return `boss_${def.art}`;
  if (dungeonId && def.id === 'mythic_boss') return `boss_${dungeonId}`;
  if (def.dummy) return def.isBoss ? 'training_dummy_boss' : 'training_dummy';
  return def.sprite || def.archetype || def.id;
}

const tierOf = (def, difficulty, dungeonId) => (def.variant && !def.void && !dungeonId && difficulty !== 'normal' ? difficulty : undefined);

function pulse(ctx, x, y, size, color, alpha) {
  const halo = getRaster('fx/halo', { color });
  if (!halo) return;
  ctx.globalAlpha = alpha;
  drawSprite(ctx, halo, x, y, { scale: size / 16 });
  ctx.globalAlpha = 1;
}

// Pezzi pronti per aspetto: finché non cambia, le chiavi non si ricompongono a ogni fotogramma
const settled = new Map();
const settledKey = (id, tier, west, wounded) => `${id}|${tier || ''}|${west}|${wounded}`;

function layersOf(id, tier, west, wounded = false) {
  const key = settledKey(id, tier, west, wounded);
  const kept = settled.get(key);
  if (kept) return kept;
  const opts = { tier, west };
  const { bones, bare } = FOES[id];
  let [ready, exact] = [true, true];
  // Si chiedono tutti subito, così si caricano insieme
  const layers = bones.filter(({ bone }) => (bone !== 'mark' || tier || !bare) && (bone !== 'wound' || wounded)).map(({ bone, key: part }) => {
    const raster = pickRaster(part, opts);
    ready = ready && Boolean(raster);
    exact = exact && raster === getRaster(part, opts);
    return { bone, raster };
  });
  if (!ready) return null;
  if (exact) settled.set(key, layers);
  return layers;
}

// Prepara i pezzi di chi è in zona ma non ancora in vista: un nemico per fotogramma
let turn = 0;
export function warmMobs(mobs, difficulty, dungeonId) {
  if (!mobs.length) return;
  turn = (turn + 1) % mobs.length;
  const { def } = mobs[turn];
  const id = spriteId(def, dungeonId);
  if (!FOES[id]) return;
  const tier = tierOf(def, difficulty, dungeonId);
  if (layersOf(id, tier, false)) layersOf(id, tier, true);
}

function drawBones(ctx, shape, pose, layers, flash) {
  for (const { bone, raster } of layers) {
    const { x, y, a } = place(shape, pose, bone);
    const image = flash ? raster.flash : raster.canvas;
    if (!a) { ctx.drawImage(image, x - raster.ax, y - raster.ay, raster.w, raster.h); continue; }
    // Rotazione e poi la sua inversa: una decina di pezzi per nemico, `save` e `restore` costerebbero di più
    const [c, s] = [Math.cos(a), Math.sin(a)];
    ctx.transform(c, s, -s, c, x, y);
    ctx.drawImage(image, -raster.ax, -raster.ay, raster.w, raster.h);
    ctx.transform(c, -s, s, c, -c * x - s * y, s * x - c * y);
  }
}

// Insegne agganciate a un punto dell'osso che le porta
function drawMarks(ctx, shape, pose, marks, flash) {
  for (const { bone, at, key, size, flip } of marks) {
    const raster = getRaster(key);
    if (!raster) continue;
    const s = place(shape, pose, bone);
    const [px, py] = shape.pivots[bone];
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.a) ctx.rotate(s.a);
    ctx.translate(at[0] - px, at[1] - py);
    ctx.scale(flip ? -size : size, size);
    ctx.drawImage(flash ? raster.flash : raster.canvas, -raster.ax, -raster.ay, raster.w, raster.h);
    ctx.restore();
  }
}

function drawFoe(ctx, m, now, id, { hit, difficulty, dungeonId, reduced }) {
  const { def, radius: r } = m;
  const memory = recallMob(m, now, dungeonId);
  const { side, wounded } = memory;
  const tier = tierOf(def, difficulty, dungeonId);
  // Finché aspetto e lato non cambiano i pezzi sono gli stessi
  const same = memory.layers && memory.layersId === id && memory.layersTier === tier && memory.layersSide === side && memory.layersWound === wounded;
  const layers = same ? memory.layers : layersOf(id, tier, side < 0, wounded);
  if (!layers) return false;
  if (!same && settled.has(settledKey(id, tier, side < 0, wounded))) Object.assign(memory, { layers, layersId: id, layersTier: tier, layersSide: side, layersWound: wounded });
  const { shape, boss } = FOES[id];
  const scale = (r / FOE.r) * (shape.size || 1);
  const feet = m.y + r * FOOT;
  // La cima viene dal raggio, non dalla sagoma; quella degli Élite sta sopra la punta della corona
  const top = feet - (boss ? (FOE.feet[1] - Math.min(2, shape.peak ?? 2)) * scale : FOE.top * (r / FOE.r));
  tops.set(m, def.elite ? Math.min(top, feet - (FOE.feet[1] - crownTop(shape)) * scale - CLEAR) : top);
  const windup = windupOf(m, memory, now);
  const pose = mobPose(shape.rig, {
    now, seed: m.homeX || 0, phase: memory.phase, moving: now < memory.movingUntil, strike: m.attackAnim, windup, aim: shape.aim, aimB: shape.aimB,
    hurt: Math.max(0, m.hitFlash), down: m.broken > 0 || m.stun > 0 ? 1 : 0, fierce: memory.fierce, still: reduced,
  });
  const lunge = Math.sin(m.attackAnim * Math.PI) * r * 0.45;
  const x = m.x + hit.x + Math.cos(m.angle) * lunge;
  const y = feet + hit.y + Math.sin(m.angle) * lunge;

  groundShadow(ctx, m.x + 3, feet + 1, r * 1.05, r * 0.42);
  ctx.save();
  ctx.translate(x, y + pose.bob * scale);
  ctx.scale(side * scale, scale);
  ctx.translate(-FOE.feet[0], -FOE.feet[1]);
  const flash = m.hitFlash > (hit.flash ?? MOB_FLASH);
  const marks = def.elite && eliteMarks(def, shape);
  const signs = boss && bossSigns(m, memory, dungeonId);
  if (signs) drawBossUnder(ctx, shape.points, signs, now, reduced);
  if (marks) drawMarks(ctx, shape, pose, marks.under, flash);
  drawBones(ctx, shape, pose, layers, flash);
  if (marks) drawMarks(ctx, shape, pose, marks.over, flash);
  if (signs) drawBossOver(ctx, shape.points, signs, now, reduced);
  // Il colpo annunciato si accende dove parte: lama, asta, bocca da fuoco, pungiglione
  const { focus } = shape.points;
  const beat = reduced ? 0 : Math.sin(now * 9);
  if (def.archetype === 'detonator') pulse(ctx, focus[0], focus[1], 26, '#ff8a1f', 0.3 + beat * 0.14);
  if (windup) {
    const bone = shape.focusOn || 'armF';
    const s = place(shape, pose, bone);
    const [px, py] = shape.pivots[bone];
    const [dx, dy] = [focus[0] - px, focus[1] - py];
    const [c, q] = [Math.cos(s.a), Math.sin(s.a)];
    pulse(ctx, s.x + dx * c - dy * q, s.y + dx * q + dy * c, 8 + windup * 12, shape.light || def.accent, 0.35 + windup * 0.35 + beat * 0.12);
  }
  ctx.restore();
  return true;
}

// Vero quando il nemico si può già disegnare coi suoi pezzi: serve all'anteprima del Boss, ferma su un fotogramma
export const mobReady = (def, dungeonId) => {
  const id = spriteId(def, dungeonId);
  return FOES[id] ? Boolean(layersOf(id, undefined, false)) : Boolean(getRaster(`mob/${id}`));
};

// Manichini e Obelisco: una figura sola
function drawWhole(ctx, m, now, key, { hit, difficulty, dungeonId, reduced }) {
  const { def, radius: r } = m;
  const spec = MANIFEST[key];
  if (!spec) return false;
  const { side } = recallMob(m, now, dungeonId);
  const sprite = pickRaster(key, { tier: tierOf(def, difficulty, dungeonId), west: side < 0 });
  if (!sprite) return false;

  const scale = r / spec.r;
  const feet = m.y + r * FOOT;
  tops.set(m, feet - (spec.ay - (spec.top ?? 0) - (spec.oy || 0)) * scale);
  let pose = { ...breath(now + (m.homeX || 0) / 2.6), bob: 0, tilt: 0 };
  if (def.dummy) pose = { sx: 1, sy: 1, bob: 0, tilt: Math.sin(now * 28) * Math.max(0, m.hitFlash) * 0.28 };
  else if (def.obelisk) pose = { sx: 1, sy: 1, bob: 0, tilt: 0 };
  else if (m.state !== 'idle') pose = stride(now * 11 + (m.homeX || 0));
  const lunge = Math.sin(m.attackAnim * Math.PI) * r * 0.45;
  const x = m.x + hit.x + Math.cos(m.angle) * lunge;
  const y = feet + hit.y + Math.sin(m.angle) * lunge + pose.bob * scale;

  groundShadow(ctx, m.x + 3, feet + 1, r * 1.05, r * 0.42);
  if (m.telegraph || m.cast) pulse(ctx, x, y - r, r * 1.7, def.accent, 0.45 + (reduced ? 0 : Math.sin(now * 9) * 0.25));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.rotate(pose.tilt);
  ctx.scale(pose.sx * scale, pose.sy * scale);
  drawSprite(ctx, sprite, 0, 0, { flash: m.hitFlash > (hit.flash ?? MOB_FLASH) });
  ctx.restore();
  return true;
}

// `false` se lo sprite non è pronto: chi chiama disegna la sagoma vettoriale
export function drawMobSprite(ctx, m, now, scene) {
  const id = spriteId(m.def, scene.dungeonId);
  return FOES[id] ? drawFoe(ctx, m, now, id, scene) : drawWhole(ctx, m, now, `mob/${id}`, scene);
}
