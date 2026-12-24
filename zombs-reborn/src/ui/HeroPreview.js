import { drawHero } from '../game/render/HeroRenderer.js';

const SCALE = 1.7;

// Ritratto dell'eroe con l'equipaggiamento attuale: fermo, girato verso il basso
export function drawHeroPreview(canvas, game) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(SCALE, 0, 0, SCALE, canvas.width / 2, canvas.height / 2 - 10);
  const hero = {
    ...game.hero, x: 0, y: 0, angle: Math.PI / 2, swingTimer: 0, walkPhase: 0, hitFlash: 0, buffTimer: 0, shield: 0,
  };
  drawHero(ctx, { hero, equipped: game.equipped }, 0);
}
