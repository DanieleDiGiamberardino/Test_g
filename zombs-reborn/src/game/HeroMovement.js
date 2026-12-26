// Il passo con WASD: lo usano la simulazione e la predizione del client, che devono coincidere
import { resolveCollisions } from './WorldSystem.js';
import { moveSpeed } from './MountSystem.js';

export function keyAxis(keys) {
  const x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  return { x, y };
}

export function stepKeys(game, hero, mx, my, dt) {
  hero.angle = Math.atan2(my, mx);
  const len = Math.hypot(mx, my);
  const speed = moveSpeed(game, hero);
  hero.x += (mx / len) * speed * dt;
  hero.y += (my / len) * speed * dt;
  hero.walkPhase += dt * 13;
  resolveCollisions(game, hero);
}
