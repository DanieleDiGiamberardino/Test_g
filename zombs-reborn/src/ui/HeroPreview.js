import { drawHero } from '../game/render/HeroRenderer.js';
import { HERO } from '../data/config.js';

// Ritratto animato: fermo, di 3/4 verso destra, con un colpo ogni tanto
export function drawClassPreview(canvas, classId, equipped, now, { scale = 1.7, attack = true, lift = 10 } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2 - lift);
  const beat = now % 2.4;
  const hero = {
    classId, x: 0, y: 9, radius: HERO.radius, angle: 0.3, hd: scale > 2, hitFlash: 0, buffTimer: 0, shield: 0,
    swingTimer: attack && beat < 0.4 ? 0.2 * (1 - beat / 0.4) : 0,
    walkPhase: Math.sin(now * 1.5) * 0.6,
  };
  drawHero(ctx, { hero, equipped }, now);
}

export function drawHeroPreview(canvas, game, now = performance.now() * 0.001) {
  drawClassPreview(canvas, game.hero.classId, game.equipped, now);
}
