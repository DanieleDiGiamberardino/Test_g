// Scia della schivata e anello degli i-frame: solo lettura
import { isInvulnerable } from '../DodgeSystem.js';
import { drawHeroGhost } from './HeroSprite.js';

export function drawDodgeFx(ctx, game, now) {
  const { hero } = game;
  const d = hero.dodge;
  if (d) {
    ctx.fillStyle = '#67e8f9';
    d.trail.forEach((p, i) => {
      const alpha = 0.08 + (0.3 * i) / d.trail.length;
      if (drawHeroGhost(ctx, game, p.x, p.y, alpha)) return;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, hero.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  const reflex = Boolean(game.buffs?.perfect_reflex);
  if (!reflex && !isInvulnerable(game)) return;
  ctx.lineWidth = 2;
  ctx.strokeStyle = reflex ? '#fbbf24' : '#67e8f9';
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -now * 40;
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, hero.radius + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}
