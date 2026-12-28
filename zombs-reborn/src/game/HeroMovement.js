// Il passo con WASD: lo usano la simulazione e la predizione del client, che devono coincidere
import { resolveCollisions } from './WorldSystem.js';
import { moveSpeed } from './MountSystem.js';
import { getClass } from '../data/classes.js';
import { BRAKE } from '../data/mobMoves.js';

export function keyAxis(keys) {
  const x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  return { x, y };
}

// Corre dritto via dai nemici: niente attacco base, velocità piena
export const isFleeing = (hero) => (hero.track?.flee || 0) >= BRAKE.flee;

// Quota di velocità dopo un tiro. Il client non la calcola: gli arriva già dentro la velocità del server
export const brakePace = (hero) => (hero.brake > 0 && !isFleeing(hero) ? 1 - getClass(hero.classId).brake : 1);

export function applyBrake(hero) {
  if (getClass(hero.classId).brake) hero.brake = BRAKE.time;
}

export function stepKeys(game, hero, mx, my, dt) {
  hero.angle = Math.atan2(my, mx);
  const len = Math.hypot(mx, my);
  const speed = moveSpeed(game, hero) * brakePace(hero);
  hero.x += (mx / len) * speed * dt;
  hero.y += (my / len) * speed * dt;
  hero.walkPhase += dt * 13;
  resolveCollisions(game, hero);
}
