import { RARITIES } from '../../data/config.js';
import { parseLook, HIDDEN } from '../../data/gearLooks.js';
import { MATERIALS } from '../../ui/icons/defs.js';
import { lookFor } from './HeroLayers.js';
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

// Colore di un aspetto per la riserva vettoriale
function colorOf(id) {
  const look = parseLook(id);
  if (!look) return null;
  return look.setId ? MATERIALS[`set-${look.setId}`][1] : RARITIES[look.rarity].color;
}

// Salto Brutale: durante il balzo il corpo si stacca dall'ombra. La durata si ricorda al primo disegno
const jumps = new WeakMap();
function jumpLift({ dash }) {
  if (!dash?.impact) return 0;
  if (!jumps.has(dash)) jumps.set(dash, dash.time);
  return Math.sin((1 - Math.max(0, dash.time) / jumps.get(dash)) * Math.PI) * 46;
}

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
  else {
    ctx.save();
    ctx.translate(0, -jumpLift(p));
    rider();
    ctx.restore();
  }
  drawBuffOver(ctx, game, now, reduced);
}

// Riserva vettoriale: durante il caricamento degli sprite e senza DOM
function drawVectorHero(ctx, game, now) {
  const p = game.hero;
  const gear = lookFor(game);
  const rarity = parseLook(gear.weapon)?.rarity;
  const rare = rarity && !['common', 'uncommon'].includes(rarity);
  const look = {
    r: p.radius, now,
    swing: Math.sin((p.swingTimer / 0.2) * Math.PI),
    sway: Math.sin(p.walkPhase) * 2.2,
    flash: p.hitFlash > 0.2,
    weapon: colorOf(gear.weapon), armor: colorOf(gear.armor),
    // Elmo nascosto: al suo posto il colore della pelle
    helm: gear.helm === HIDDEN ? '#f6c79b' : colorOf(gear.helm),
    glow: rare ? colorOf(gear.weapon) : null,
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
