// Memoria del disegno per ogni eroe: lato, corsa e lancio si leggono da ciò che cambia tra due fotogrammi. Solo lettura
import { facing } from './anim.js';

const CAST = 0.32;
const memory = new WeakMap();

// Il proprio lancio alza una ricarica; di un compagno la rete porta solo il mana, che di colpo cala
function castSignal(game, hero) {
  if (game.look) return -(hero.mana ?? 0);
  let sum = 0;
  for (const id in game.skillCd) sum += game.skillCd[id];
  return sum;
}

export function recall(game, now) {
  const { hero } = game;
  const signal = castSignal(game, hero);
  let m = memory.get(hero);
  if (!m) {
    m = { side: 1, dir: 1, x: hero.x, y: hero.y, movingUntil: 0, signal, castAt: -9 };
    memory.set(hero, m);
  }
  const dx = hero.x - m.x;
  if (Math.hypot(dx, hero.y - m.y) > 0.4) m.movingUntil = now + 0.12;
  if (signal > m.signal + 1) m.castAt = now;
  m.signal = signal;
  m.x = hero.x;
  m.y = hero.y;
  m.side = facing(hero.angle, m.side);
  if (Math.abs(dx) > 0.4) m.dir = Math.sign(dx) * m.side;
  return m;
}

export const sideOf = (hero) => memory.get(hero)?.side || 1;

// 0 → 1 → 0 durante il gesto
export function castOf(m, now) {
  const u = (now - m.castAt) / CAST;
  return u > 0 && u < 1 ? Math.min(1, Math.sin(u * Math.PI) * 1.3) : 0;
}
