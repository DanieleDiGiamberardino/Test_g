// Aspetto delle difficoltà: velature, oggetti scenici e atmosfera. Solo lettura e generatore locale
import { WORLD_SIZE } from '../../data/config.js';
import { DIFFICULTY_THEMES } from '../../data/difficultyThemes.js';
import { RNG } from '../../core/RNG.js';
import { getZone } from '../ZoneSystem.js';
import { isReserved } from '../WorldSystem.js';
import { registerSprites, getSprite } from './SpriteRegistry.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

function stamp(ctx, kind, y) {
  const sprite = getRaster(`prop/${kind}`);
  if (sprite) drawSprite(ctx, sprite, 0, y);
  return Boolean(sprite);
}

export const difficultyLook = (game) => (game.dungeon ? null : DIFFICULTY_THEMES[game.difficulty] || null);

export const sceneTheme = (game) => ({ ...game.chapter.theme, ...difficultyLook(game)?.theme });

function line(ctx, points, width, color) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

function shape(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Spezzata irregolare dal centro: fenditure e crepe
function jagged(rng, length) {
  const angle = rng.next() * Math.PI * 2;
  return Array.from({ length: 6 }, (_, i) => {
    const d = (i / 5 - 0.5) * length;
    const off = (rng.next() - 0.5) * 22;
    return [Math.cos(angle) * d - Math.sin(angle) * off, Math.sin(angle) * d + Math.cos(angle) * off];
  });
}

const PROPS = {
  banner(ctx) {
    if (stamp(ctx, 'banner', 14)) return;
    ctx.strokeStyle = '#1c1008';
    line(ctx, [[0, 14], [0, -38]], 4, '#4a3018');
    ctx.lineWidth = 2;
    shape(ctx, [[2, -38], [26, -34], [22, -20], [27, -8], [2, -12]], '#8f1d1d');
    line(ctx, [[9, -30], [17, -18]], 2.5, '#fbbf24');
  },
  barricade(ctx, rng) {
    ctx.rotate((rng.next() - 0.5) * 1.2);
    if (stamp(ctx, 'barricade', 0)) return;
    ctx.strokeStyle = '#1c1008';
    ctx.lineWidth = 2;
    for (const x of [-22, -7, 8]) shape(ctx, [[x, 12], [x + 10, -10], [x + 16, -8], [x + 7, 13]], '#6b4423');
    line(ctx, [[-28, 3], [30, 0]], 5, '#4a3018');
  },
  fissure(ctx, rng) {
    const points = jagged(rng, 60 + rng.next() * 90);
    line(ctx, points, 9, 'rgba(10, 4, 8, 0.75)');
    line(ctx, points, 3, 'rgba(244, 63, 94, 0.85)');
  },
  crack(ctx, rng) {
    const points = jagged(rng, 70 + rng.next() * 110);
    line(ctx, points, 14, 'rgba(99, 102, 241, 0.22)');
    line(ctx, points, 6, 'rgba(4, 2, 18, 0.9)');
    line(ctx, points, 1.6, 'rgba(253, 224, 138, 0.8)');
  },
  pillar(ctx) {
    if (stamp(ctx, 'pillar', 14)) return;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(4, 14, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0b0820';
    ctx.lineWidth = 2.5;
    shape(ctx, [[-11, 14], [-8, -34], [0, -46], [8, -34], [11, 14]], '#38306a');
    line(ctx, [[-3, -28], [3, -20], [-3, -12], [3, -4]], 2, '#fde08a');
  },
};

registerSprites('prop', PROPS);

// Va disegnata sul terreno in cache, prima di villaggio e strade: non copre l'area sicura
export function drawDifficultyGround(ctx, game) {
  const look = difficultyLook(game);
  if (!look) return;
  const zone = getZone(game);
  const rng = new RNG(game.worldSeed).fork(`scenery_${zone.id}_${game.difficulty}`);
  ctx.fillStyle = look.wash;
  ctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);
  ctx.fillStyle = look.shade;
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.ellipse(rng.next() * WORLD_SIZE, rng.next() * WORLD_SIZE, 90 + rng.next() * 200, 60 + rng.next() * 140, rng.next() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Oggetti scenici dopo le strade, solo nelle aree esterne e lontano da sentieri e tane
export function drawDifficultyProps(ctx, game) {
  const look = difficultyLook(game);
  if (!look) return;
  const zone = getZone(game);
  const rng = new RNG(game.worldSeed).fork(`props_${zone.id}_${game.difficulty}`);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const { kind, count, flat } of look.props) {
    for (let i = 0; i < count; i++) {
      for (let tries = 0; tries < 20; tries++) {
        const x = 120 + rng.next() * (WORLD_SIZE - 240);
        const y = 120 + rng.next() * (WORLD_SIZE - 240);
        if (isReserved(zone, x, y, flat ? 20 : 40)) continue;
        ctx.save();
        ctx.translate(x, y);
        getSprite(`prop/${kind}`)(ctx, rng);
        ctx.restore();
        break;
      }
    }
  }
}

export function drawDifficultyMotes(ctx, game, motes, w, h, now) {
  const look = difficultyLook(game);
  if (!look) return;
  const { colors, rise, drift } = look.particles;
  motes.forEach((m, i) => {
    const x = ((m.x * w + Math.sin(now + m.phase) * drift + now * 9 * m.speed) % w + w) % w;
    const y = ((m.y * h + now * rise * m.speed) % h + h) % h;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x, y, m.size * 0.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawDifficultyVignette(ctx, game, w, h) {
  const look = difficultyLook(game);
  if (!look) return;
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.36, w / 2, h / 2, Math.max(w, h) * 0.7);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, look.vignette);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
