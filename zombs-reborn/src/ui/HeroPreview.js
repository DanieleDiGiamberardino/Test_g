import { drawHero } from '../game/render/HeroRenderer.js';
import { HERO } from '../data/config.js';

// Un eroe finto per canvas: l'aspetto risolto resta in memoria e il lato dello sprite non sfarfalla
const heroes = new WeakMap();

// Ritratto animato: fermo, di 3/4 verso destra, con un colpo ogni tanto.
// `lift` negativo abbassa la figura: ritratti piccoli inquadrano testa e busto, gli altri l'eroe intero.
// `source`: { equipped, enhance, transmog } oppure { look } già risolto
export function drawClassPreview(canvas, classId, source, now, { scale = 1.95, attack = true, lift = -26, shift = 0 } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 + shift, canvas.height / 2 - lift);
  const beat = now % 2.4;
  let hero = heroes.get(canvas);
  if (!hero || hero.classId !== classId) {
    hero = { classId, x: 0, y: 9, radius: HERO.radius, angle: 0.3, hitFlash: 0, buffTimer: 0, shield: 0 };
    heroes.set(canvas, hero);
  }
  // Il palco grande chiede un raster alla sua misura: ingrandire quello dei ritratti lo sfocherebbe
  hero.hd = scale > 3.6 ? (scale > 5.5 ? 8 : 6) : scale > 1.8;
  hero.swingTimer = attack && beat < 0.4 ? 0.2 * (1 - beat / 0.4) : 0;
  hero.walkPhase = Math.sin(now * 1.5) * 0.6;
  const { equipped = {}, enhance, transmog, look } = source;
  drawHero(ctx, { hero, equipped, enhance, transmog, look }, now);
}

export function drawHeroPreview(canvas, game, now = performance.now() * 0.001) {
  // La figura segue il lato del canvas, con un margine per l'arma più lunga
  const k = (canvas?.width || 200) / 200;
  drawClassPreview(canvas, game.hero.classId, game, now, { scale: 1.95 * k, lift: -26 * k });
}
