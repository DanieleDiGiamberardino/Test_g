import { RARITIES } from '../../data/config.js';
import { INK, circle } from './heroes/shared.js';
import { drawWarrior } from './heroes/warrior.js';
import { drawMage } from './heroes/mage.js';
import { drawArcher } from './heroes/archer.js';
import { drawCleric } from './heroes/cleric.js';
import { registerSprites, getSprite } from './SpriteRegistry.js';
import { drawHeroSprite, FEET } from './HeroSprite.js';
import { drawBuffGround, drawBuffOver } from './BuffAuraRenderer.js';
import { drawMounted } from './MountRenderer.js';
import { getSettings } from '../../core/Settings.js';

// Un modello per classe: nel registro se ne può sostituire uno senza toccare gli altri
registerSprites('hero', { warrior: drawWarrior, mage: drawMage, archer: drawArcher, cleric: drawCleric });

const rarityColor = (item) => (item ? RARITIES[item.rarity].color : null);

export function drawHero(ctx, game, now) {
  const p = game.hero;

  // Ombretta sotto i piedi, spostata a destra: la luce viene da sinistra. In sella la fa il destriero
  if (!p.mount) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + 2, p.y + FEET, p.radius * 0.95, p.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const reduced = getSettings().reducedFx;
  drawBuffGround(ctx, game, now, reduced);

  if (p.shield > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
    ctx.lineWidth = 2.5;
    circle(ctx, p.x, p.y, p.radius + 13);
  }

  const rider = () => { if (!drawHeroSprite(ctx, game, now)) drawVectorHero(ctx, game, now); };
  if (p.mount) drawMounted(ctx, p, now, FEET, rider);
  else rider();
  drawBuffOver(ctx, game, now, reduced);
}

// Riserva vettoriale: durante il caricamento degli sprite e senza DOM
function drawVectorHero(ctx, game, now) {
  const p = game.hero;
  const { weapon, armor, helm } = game.equipped;
  const rare = weapon && !['common', 'uncommon'].includes(weapon.rarity);
  const look = {
    r: p.radius, now,
    swing: Math.sin((p.swingTimer / 0.2) * Math.PI),
    sway: Math.sin(p.walkPhase) * 2.2,
    flash: p.hitFlash > 0.2,
    weapon: rarityColor(weapon), armor: rarityColor(armor), helm: rarityColor(helm),
    glow: rare ? rarityColor(weapon) : null,
  };

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  // Respiro
  const breath = 1 + Math.sin(now * 2.6) * 0.022;
  ctx.scale(breath, breath);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  (getSprite(`hero/${p.classId}`) || getSprite('hero/warrior'))(ctx, look);
  ctx.restore();
}
