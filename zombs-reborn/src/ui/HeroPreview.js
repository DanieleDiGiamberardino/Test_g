import { drawHero } from '../game/render/HeroRenderer.js';
import { HERO } from '../data/config.js';

// Un eroe finto per canvas: l'aspetto risolto resta in memoria e il lato dello sprite non sfarfalla
const heroes = new WeakMap();

// Ritratto animato: fermo, di 3/4 verso destra, con un colpo ogni tanto.
// `source`: { equipped, enhance, transmog } oppure { look } già risolto
export function drawClassPreview(canvas, classId, source, now, { scale = 1.7, attack = true, lift = -2 } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2 - lift);
  const beat = now % 2.4;
  let hero = heroes.get(canvas);
  if (!hero || hero.classId !== classId) {
    hero = { classId, x: 0, y: 9, radius: HERO.radius, angle: 0.3, hd: scale > 2, hitFlash: 0, buffTimer: 0, shield: 0 };
    heroes.set(canvas, hero);
  }
  hero.swingTimer = attack && beat < 0.4 ? 0.2 * (1 - beat / 0.4) : 0;
  hero.walkPhase = Math.sin(now * 1.5) * 0.6;
  const { equipped = {}, enhance, transmog, look } = source;
  drawHero(ctx, { hero, equipped, enhance, transmog, look }, now);
}

export function drawHeroPreview(canvas, game, now = performance.now() * 0.001) {
  drawClassPreview(canvas, game.hero.classId, game, now);
}
