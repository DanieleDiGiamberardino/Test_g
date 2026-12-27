// Tra uno snapshot e l'altro: posizioni interpolate, proprio eroe predetto, camera ed effetti
import { updateEffects, addFloatingText, addRing } from '../game/Effects.js';
import { updateLootFeed } from '../game/LootFeedSystem.js';
import { addImpact } from '../game/Impacts.js';
import { spawnFx } from '../game/VisualFx.js';
import { vfxLife } from '../data/vfx.js';

const decay = (v, dt, rate) => Math.max(0, (v || 0) - dt * rate);

function place(obj, interp, section, id) {
  const p = interp.at(section, id);
  if (!p) return;
  const moved = Math.hypot(p.x - obj.x, p.y - obj.y);
  obj.x = p.x;
  obj.y = p.y;
  return moved;
}

export function updateViewFrame(session, dt) {
  const { view, interp, prediction } = session;
  view.time += dt;
  for (const m of view.mobs) {
    place(m, interp, 'm', m.id);
    m.hitFlash = decay(m.hitFlash, dt, 5);
    m.attackAnim = decay(m.attackAnim, dt, 4);
  }
  for (const ally of view.allies.values()) {
    const moved = place(ally.hero, interp, 'h', ally.id);
    if (moved > 0.2) ally.hero.walkPhase += dt * 13;
    ally.hero.swingTimer = decay(ally.hero.swingTimer, dt, 1);
    ally.hero.hitFlash = decay(ally.hero.hitFlash, dt, 5);
  }
  for (const p of view.projectiles) place(p, interp, 'pr', p.id);
  for (const s of view.dungeon?.shots || view.shots) place(s, interp, 'sh', s.id);

  const { hero } = view;
  const walking = Math.hypot(prediction.x - hero.x, prediction.y - hero.y) > 0.2;
  hero.x = prediction.x;
  hero.y = prediction.y;
  if (walking) {
    hero.walkPhase += dt * 13;
    hero.angle = prediction.hero.angle;
  } else hero.angle = session.state.h[session.you].a;
  hero.dodge = prediction.hero.dodge;
  hero.swingTimer = decay(hero.swingTimer, dt, 1);
  hero.hitFlash = decay(hero.hitFlash, dt, 5);

  updateEffects(view, dt);
  updateLootFeed(view, dt);
  const follow = Math.min(1, dt * 10);
  view.camera.x += (hero.x - view.camera.x) * follow;
  view.camera.y += (hero.y - view.camera.y) * follow;
}

// Numeri, anelli, fendenti e suoni arrivati col pacchetto
export function playFx(view, snap) {
  for (const [kind, ...v] of snap.fx || []) {
    if (kind === 't') {
      addFloatingText(view, v[0], v[1], v[2], v[3], 0.95, v[4]);
      if (v[5]) view.floatingTexts.at(-1).ally = true;
    } else if (kind === 'r') {
      addRing(view, v[0], v[1], v[2], v[3], 0.3, v[4]);
      if (v[5]) view.rings.at(-1).ally = true;
    }
    else if (kind === 's') {
      const life = vfxLife(v[6]) || 0.16;
      view.slashes.push({ x: v[0], y: v[1], angle: v[2], radius: v[3], arc: v[4], color: v[5], vfx: v[6] || undefined, life, maxLife: life, ally: Boolean(v[7]) });
    }
    else if (kind === 'l') view.lightnings.push({ x1: v[0], y1: v[1], x2: v[2], y2: v[3], life: 0.16, maxLife: 0.16, ally: Boolean(v[4]) });
    else if (kind === 'i') {
      addImpact(view, { x: v[0], y: v[1], radius: v[2], weight: v[3], theme: v[4] || null });
      view.impacts.at(-1).ally = Boolean(v[5]);
    } else if (kind === 'k') {
      spawnFx(view, 'kill', v[0], v[1], v[2]);
      view.fx.at(-1).ally = Boolean(v[3]);
    } else if (kind === 'combo') view.combo = { classes: v.slice(2), until: view.time + 1.6 };
  }
  for (const [name, ally] of snap.snd || []) {
    if (ally && view.sound.playAlly) view.sound.playAlly(name);
    else view.sound[name]?.();
  }
}
