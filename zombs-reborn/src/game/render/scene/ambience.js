// Aria di una regione con profilo: ombre di nuvole, chiome al vento, polline, velatura e refoli di sabbia.
// Passa tutto prima dei bordi dei preavvisi. Nessuna casualità: posizioni dall'indice, moto dal tempo
import { noise } from '../vfx/seed.js';
import { cloudTile, softStrip } from './textures.js';
import { glowSprite } from './glow.js';

const calm = (game) => (game.difficulty || 'normal') === 'normal';

// Ombre di nuvole ferme rispetto al mondo, che scorrono col vento. Le difficoltà oltre la Normale hanno già il loro cielo
export function drawClouds(ctx, game, look, { now, reduced, camX, camY, w, h }) {
  const clouds = look.air?.clouds;
  if (!clouds || reduced || !calm(game)) return;
  const tile = cloudTile(clouds.tint);
  const pattern = tile && ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  for (const { size, wind, alpha } of clouds.layers) {
    const k = size / tile.width;
    const [ox, oy] = wind.map((v) => (now * v) % size);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ox, oy);
    ctx.scale(k, k);
    ctx.fillStyle = pattern;
    ctx.fillRect((camX - ox) / k, (camY - oy) / k, w / k, h / k);
    ctx.restore();
  }
}

// Spostamento della cima di un albero, in px: una raffica che attraversa il bosco
export function swayOf(look, n, now, reduced) {
  const most = look?.air?.sway;
  if (!most || reduced) return 0;
  return most * (Math.sin(now * 1.1 + n.x * 0.006 + n.seed) * 0.65 + Math.sin(now * 2.3 + n.y * 0.01) * 0.35);
}

// Polline e lucciole attorno agli alberi in vista, non a tutto schermo
export function drawMotes(ctx, game, look, trees, { now, reduced }) {
  const motes = look.air?.motes;
  if (!motes || reduced || !calm(game) || !trees.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < Math.min(motes.count, trees.length * 3); i++) {
    const n = trees[i % trees.length];
    const seed = Math.round(n.x + n.y) + i;
    const a = noise(seed, 1) * Math.PI * 2 + now * (0.12 + noise(seed, 2) * 0.2);
    const d = n.radius * (1.1 + noise(seed, 3) * 1.5);
    const x = n.x + Math.cos(a) * d + Math.sin(now * 0.9 + seed) * 9;
    const y = n.y - 8 + Math.sin(a) * d * 0.7 + Math.cos(now * 0.7 + seed) * 7;
    const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(now * (0.8 + noise(seed, 4)) + seed));
    const color = motes.colors[i % motes.colors.length];
    const halo = glowSprite(color);
    ctx.globalAlpha = pulse * 0.4;
    if (halo) ctx.drawImage(halo, x - 9, y - 9, 18, 18);
    ctx.globalAlpha = pulse * 0.9;
    ctx.fillStyle = color;
    ctx.fillRect(x - 1.1, y - 1.1, 2.2, 2.2);
  }
  ctx.restore();
}

// Calura in alto e sabbia portata dal vento, a schermo: `ctx` nelle coordinate del mondo
export function drawAir(ctx, look, { now, reduced, camX, camY, w, h }) {
  const { haze, gusts } = look.air || {};
  if (!haze && !gusts) return;
  ctx.save();
  ctx.translate(camX, camY);
  const veil = haze && softStrip('haze', haze.color);
  if (veil) {
    ctx.globalAlpha = haze.alpha;
    ctx.drawImage(veil, 0, 0, w, h * haze.height);
  }
  const streak = !reduced && gusts && softStrip('gust', gusts.color);
  if (streak) {
    for (let i = 0; i < gusts.count; i++) {
      const [length, speed] = [150 + noise(11, i) * 190, 190 + noise(12, i) * 170];
      const span = w + length * 2;
      const trip = (now * speed + noise(13, i) * span) / span;
      const x = (trip % 1) * span - length;
      const y = noise(14 + Math.floor(trip), i) * h + Math.sin(now * 1.3 + i) * 9;
      ctx.globalAlpha = gusts.alpha * (0.45 + 0.55 * noise(15, i)) * Math.sin((trip % 1) * Math.PI);
      ctx.drawImage(streak, x, y, length, 5 + noise(16, i) * 9);
    }
  }
  ctx.restore();
}
