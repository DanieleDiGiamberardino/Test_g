import { MAX_PARTICLES, MAX_DECALS, swapPop } from './gameUtils.js';
import { HEAL_TEXT_INTERVAL } from '../data/fx.js';
import { updateFx } from './VisualFx.js';
import { updateImpacts } from './Impacts.js';
import { formatNumber } from '../core/format.js';
import { vfxLife } from '../data/vfx.js';

export function clearEffects(game) {
  game.particles = [];
  game.floatingTexts = [];
  game.decals = [];
  game.rings = [];
  game.slashes = [];
  game.lightnings = [];
  game.projectiles = [];
  game.areas = [];
  game.blasts = [];
  game.pools = [];
  game.shots = [];
  game.shake = 0;
  game.fx = [];
  game.impacts = [];
  game.healPool = 0;
  game.healTimer = 0;
}

export function spawnParticles(game, x, y, color, count) {
  const n = Math.min(count, MAX_PARTICLES - game.particles.length);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 115;
    game.particles.push({
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 3 + Math.random() * 4,
      color,
      life: 0.32 + Math.random() * 0.25,
      maxLife: 0.58,
    });
  }
}

export function addFloatingText(game, x, y, text, color, life = 0.95, kind = 'info') {
  game.floatingTexts.push({ x, y, text, color, life, maxLife: life, kind });
}

// Le cure ravvicinate si sommano in un solo numero
function flushHeal(game, dt) {
  game.healTimer = (game.healTimer || 0) + dt;
  if (game.healTimer < HEAL_TEXT_INTERVAL || !(game.healPool >= 1)) return;
  addFloatingText(game, game.hero.x - 32, game.hero.y - 4, `+${formatNumber(Math.floor(game.healPool))}`, '#4ade80', 0.9, 'heal');
  game.healPool = 0;
  game.healTimer = 0;
}

export function addRing(game, x, y, radius, color, life = 0.3, vfx = null) {
  // Un archetipo ha il suo disegno e la sua durata
  const own = vfxLife(vfx);
  game.rings.push({ x, y, radius, color, life: own || life, maxLife: own || life, ...(own ? { vfx } : {}) });
}

export function addShake(game, amount) {
  game.shake = Math.min(20, Math.max(game.shake || 0, amount));
}

export function addDecal(game, x, y, radius, type = 'blood') {
  if (game.decals.length >= MAX_DECALS) game.decals.shift();
  game.decals.push({ x, y, radius, type, life: 12 });
}

export function updateEffects(game, dt) {
  updateFx(game, dt);
  updateImpacts(game, dt);
  flushHeal(game, dt);
  const friction = Math.pow(0.92, dt * 60);
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= friction;
    p.vy *= friction;
    p.life -= dt;
    if (p.life <= 0) swapPop(game.particles, i);
  }
  for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
    const ft = game.floatingTexts[i];
    ft.y -= 36 * dt;
    ft.life -= dt;
    if (ft.life <= 0) swapPop(game.floatingTexts, i);
  }
  for (const list of [game.decals, game.rings, game.slashes, game.lightnings]) {
    for (let i = list.length - 1; i >= 0; i--) {
      list[i].life -= dt;
      if (list[i].life <= 0) swapPop(list, i);
    }
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 36);
}
