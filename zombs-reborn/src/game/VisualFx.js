import { FX, MAX_FX } from '../data/fx.js';

// Generatore proprio: gli effetti non devono consumare il Math.random della simulazione
let seed = 1;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

export function spawnFx(game, type, x, y, color = null) {
  const spec = FX[type];
  game.fx ||= [];
  if (game.fx.length >= MAX_FX) game.fx.shift();
  const bits = Array.from({ length: spec.bits }, (_, i) => ({
    angle: ((i + rand()) / spec.bits) * Math.PI * 2,
    reach: 0.5 + rand() * 0.5,
    size: 2 + rand() * 3,
  }));
  game.fx.push({ type, x, y, color: color || spec.color, follow: Boolean(spec.follow), bits, life: spec.life, maxLife: spec.life });
}

export function updateFx(game, dt) {
  if (!game.fx) return;
  for (const fx of game.fx) fx.life -= dt;
  game.fx = game.fx.filter((fx) => fx.life > 0);
}
