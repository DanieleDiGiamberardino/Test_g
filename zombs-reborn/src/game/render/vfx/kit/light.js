// Luce delle skill: alone colorato più nucleo bianco-caldo, sommati con `lighter` da sprite pre-generati.
// Regola: il nucleo dura solo il contatto e tocca solo ai propri colpi; i compagni hanno luce più bassa e senza bianco
import { ALLY_LIGHT, HOT } from '../../../../data/vfx.js';
import { glowSprite } from '../../scene/glow.js';

// Colore del filo più chiaro di una forma: bianco-caldo per i propri colpi, quello dell'elemento per gli altri
export const hot = (own, color) => (own ? HOT : color);

function add(ctx, x, y, r, ry, color, alpha) {
  const sprite = alpha > 0.01 && r > 0 ? glowSprite(color) : null;
  if (!sprite) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite, x - r, y - ry, r * 2, ry * 2);
}

// Ombra morbida a terra: bruciature senza bordo
export function shade(ctx, x, y, r, color, alpha) {
  ctx.save();
  add(ctx, x, y, r, r * 0.94, color, alpha);
  ctx.restore();
}

// `alpha` arriva già moltiplicata per l'opacità di chi ha lanciato; `core` = quota di nucleo, 0..1
export function glow(ctx, x, y, r, color, alpha, { own = true, core = 0, squash = 1 } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  add(ctx, x, y, r, r * squash, color, alpha * (own ? 1 : ALLY_LIGHT));
  if (own && core > 0) add(ctx, x, y, r * 0.5, r * 0.5 * squash, HOT, alpha * core);
  ctx.restore();
}
