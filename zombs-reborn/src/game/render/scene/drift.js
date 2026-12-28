// Aria dei biomi: foschia rasoterra, bruma e fumo lungo i corsi, foglie, cenere, neve e braci.
// Nessuna casualità: posizioni da `noise`, moto dal tempo. Con gli effetti ridotti non si disegna niente
import { noise } from '../vfx/seed.js';
import { getZone } from '../../ZoneSystem.js';
import { cloudTile } from './textures.js';
import { glowSprite } from './glow.js';
import { streamPoints } from './streamPoints.js';

const calm = (game) => (game.difficulty || 'normal') === 'normal';
const wrap = (v, span) => ((v % span) + span) % span;

// Sbuffi attorno ai punti di un corso: nascono, salgono di `rise` px e svaniscono
function drawPuffs(ctx, points, { color, alpha, size, rise, speed, every }, now, visible) {
  const sprite = glowSprite(color);
  if (!sprite) return;
  points.forEach(([x, y], i) => {
    if (i % every || !visible({ x, y }, size + rise)) return;
    const trip = now * speed + noise(31, i);
    const [age, turn] = [trip % 1, Math.floor(trip)];
    const px = x + (noise(32 + turn, i) - 0.5) * 60 + age * 26;
    const py = y + (noise(33 + turn, i) - 0.5) * 30 - age * rise;
    const r = size * (0.6 + age * 0.7);
    ctx.globalAlpha = alpha * Math.sin(age * Math.PI);
    ctx.drawImage(sprite, px - r, py - r * 0.55, r * 2, r * 1.1);
  });
}

// Subito dopo il terreno: passa sotto eroi, nemici e preavvisi
export function drawMist(ctx, game, look, { now, reduced, visible, camX, camY, w, h }) {
  const { mist, puffs } = look.air || {};
  if (reduced || (!mist && !puffs)) return;
  // Le difficoltà superiori hanno già una velatura: qui la foschia si dirada
  const k = calm(game) ? 1 : 0.55;
  ctx.save();
  if (puffs) drawPuffs(ctx, streamPoints(game, getZone(game))[puffs.from], { ...puffs, alpha: puffs.alpha * k }, now, visible);
  const tile = mist && cloudTile(mist.tint);
  const pattern = tile && ctx.createPattern(tile, 'repeat');
  for (const { size, wind, alpha } of pattern ? mist.layers : []) {
    const s = size / tile.width;
    const [ox, oy] = wind.map((v) => (now * v) % size);
    ctx.save();
    ctx.globalAlpha = alpha * k;
    ctx.translate(ox, oy);
    // Più larga che alta: banchi distesi, non nuvole viste da sopra
    ctx.scale(s, s * 0.5);
    ctx.fillStyle = pattern;
    ctx.fillRect((camX - ox) / s, (camY - oy) / (s * 0.5), w / s, h / (s * 0.5));
    ctx.restore();
  }
  ctx.restore();
}

const SHAPES = {
  // Foglia o scaglia di cenere: due archi, girata dal proprio volteggio
  leaf(ctx, x, y, size, spin) {
    const [c, s] = [Math.cos(spin) * size, Math.sin(spin) * size];
    const flat = 0.3 + 0.5 * Math.abs(Math.sin(spin * 1.7));
    ctx.beginPath();
    ctx.moveTo(x - c, y - s);
    ctx.quadraticCurveTo(x - s * flat, y + c * flat, x + c, y + s);
    ctx.quadraticCurveTo(x + s * flat, y - c * flat, x - c, y - s);
    ctx.fill();
  },
  flake(ctx, x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  },
  ember(ctx, x, y, size, spin, color) {
    const halo = glowSprite(color);
    if (halo) ctx.drawImage(halo, x - size * 5, y - size * 5, size * 10, size * 10);
    ctx.fillRect(x - size * 0.6, y - size * 0.6, size * 1.2, size * 1.2);
  },
};

// Particelle a schermo. `depth` è la parallasse: 1 = ferme rispetto al terreno, oltre 1 = più vicine all'occhio.
// `ctx` nelle coordinate del mondo. Oltre la Normale ci sono già quelle della difficoltà
export function drawDrift(ctx, game, look, { now, reduced, camX, camY, w, h }) {
  const layers = look.air?.drift;
  if (!layers || reduced || !calm(game)) return;
  ctx.save();
  ctx.translate(camX, camY);
  layers.forEach(({ shape, count, colors, size, wind, sway, alpha, depth }, layer) => {
    const [sw, sh] = [w + 60, h + 60];
    if (shape === 'ember') ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const seed = layer * 1000 + i;
      const pace = 0.6 + noise(41, seed) * 0.8;
      const x = wrap(noise(42, seed) * sw + now * wind[0] * pace - camX * depth + Math.sin(now * (0.5 + pace * 0.5) + seed) * sway, sw) - 30;
      const y = wrap(noise(43, seed) * sh + now * wind[1] * pace - camY * depth, sh) - 30;
      // Le braci si spengono salendo
      const fade = shape === 'ember' ? Math.max(0, Math.min(1, (y / h) * 1.3)) * (0.7 + 0.3 * Math.sin(now * 5 + seed)) : 1;
      const color = colors[i % colors.length];
      ctx.globalAlpha = alpha * (0.55 + 0.45 * noise(44, seed)) * fade;
      ctx.fillStyle = color;
      SHAPES[shape](ctx, x, y, size * (0.7 + 0.6 * noise(45, seed)), now * pace + seed, color);
    }
    ctx.globalCompositeOperation = 'source-over';
  });
  ctx.restore();
}
