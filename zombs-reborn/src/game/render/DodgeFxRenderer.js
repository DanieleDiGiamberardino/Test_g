// Scia della schivata, anello degli i-frame e guardia della parata: solo lettura
import { isInvulnerable } from '../DodgeSystem.js';
import { drawHeroGhost } from './HeroSprite.js';

// Arco di scudo davanti all'eroe, sopra il suo disegno: si accorcia con la finestra che si chiude
export function drawParry(ctx, hero) {
  const { parry } = hero;
  if (!parry) return;
  const half = Math.PI * 0.45 * (0.35 + 0.65 * (parry.time / parry.window));
  const radius = hero.radius + 22;
  ctx.lineCap = 'round';
  for (const [width, color, alpha] of [[9, '#fbbf24', 0.35], [4, '#fef3c7', 0.95]]) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(hero.x, hero.y, radius, hero.angle - half, hero.angle + half);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineCap = 'butt';
}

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
