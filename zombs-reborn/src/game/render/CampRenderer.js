// Stazioni del Campo Base: ogni livello aggiunge dettagli. Uno sprite registrato con `camp/<stazione>`
// sostituisce il disegno. Solo disegno, nessuna casualità
import { registerSprite, getSprite } from './SpriteRegistry.js';
import { getZone } from '../ZoneSystem.js';
import { STATIONS, FACILITIES, campSpots } from '../../data/camp.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

const OUTLINE = '#1e293b';

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
}

function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function flame(ctx, x, y, size, now, phase, color) {
  const sway = Math.sin(now * 7 + phase) * size * 0.18;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.5, y);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.7, x + sway, y - size * (1.25 + Math.sin(now * 11 + phase) * 0.1));
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.7, x + size * 0.5, y);
  ctx.closePath();
  ctx.fill();
}

// Stazione a sprite con le sue animazioni; origine ai piedi. `false` se non è pronta
function drawStation(ctx, id, level, now) {
  const sprite = getRaster(`camp/${id}`, level ? { lv: level } : {});
  if (!sprite) return false;
  drawSprite(ctx, sprite, 0, 0);
  ANIMATE[id]?.(ctx, level, now);
  return true;
}

function sparks(ctx, x, y, count, height, now) {
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < count; i++) {
    const rise = (now * 34 + i * 17) % height;
    ctx.globalAlpha = 1 - rise / height;
    ctx.fillRect(x + Math.sin(now * 5 + i * 2.3) * 9, y - rise, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
}

// Coordinate rispetto ai piedi della stazione (x = 48, y = 68 della griglia)
const ANIMATE = {
  fire(ctx, level, now) {
    flame(ctx, 0, -5, 20 + level * 3, now, 0, '#ea580c');
    if (level >= 3) { flame(ctx, -9, -4, 13, now, 2, '#f97316'); flame(ctx, 9, -4, 13, now, 4, '#f97316'); }
    flame(ctx, 0, -5, 11 + level * 2, now, 1, level >= 5 ? '#fef9c3' : '#fde047');
    sparks(ctx, 0, -26, 3 + level, 30 + level * 4, now);
  },
  forge(ctx, level, now) {
    flame(ctx, -23, -4, 9, now, 0, '#fde047');
    if (level >= 3) sparks(ctx, 15, -22, 2 + level, 22, now);
  },
  altar(ctx, level, now) {
    const crystal = getRaster('camp/crystal', { lv: level });
    if (crystal) drawSprite(ctx, crystal, 0, -48 + Math.sin(now * 2) * 3);
    ctx.fillStyle = '#f0abfc';
    for (let i = 0; i < level - 1; i++) {
      const a = now + (i / Math.max(1, level - 1)) * Math.PI * 2;
      disc(ctx, Math.cos(a) * 26, -46 + Math.sin(a) * 9, 3, '#f0abfc');
    }
  },
};

// Sprite: (ctx, level, now), origine al centro della stazione
const DRAWS = {
  fire(ctx, level, now) {
    ctx.globalAlpha = 0.16 + Math.sin(now * 3) * 0.04;
    disc(ctx, 0, 0, 34 + level * 6, '#fb923c');
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6 + level; i++) {
      const a = (i / (6 + level)) * Math.PI * 2;
      disc(ctx, Math.cos(a) * 20, 6 + Math.sin(a) * 10, 5, '#64748b');
    }
    flame(ctx, 0, 8, 22 + level * 3, now, 0, '#ea580c');
    if (level >= 3) { flame(ctx, -9, 8, 14, now, 2, '#f97316'); flame(ctx, 9, 8, 14, now, 4, '#f97316'); }
    flame(ctx, 0, 8, 12 + level * 2, now, 1, level >= 5 ? '#fef9c3' : '#fde047');
  },
  forge(ctx, level, now) {
    box(ctx, -24, -20, 26, 32, '#57534e');
    disc(ctx, -11, -2, 8, '#f97316');
    flame(ctx, -11, 3, 9, now, 0, '#fde047');
    box(ctx, -18, -34, 12, 14, '#44403c');
    box(ctx, 6, 0, 22, 8, level >= 4 ? '#e2e8f0' : '#94a3b8');
    box(ctx, 12, 8, 10, 8, '#475569');
    if (level >= 2) { box(ctx, 14, -12, 4, 12, '#92400e'); box(ctx, 8, -16, 16, 7, '#cbd5e1'); }
    if (level >= 3) { box(ctx, -38, -2, 10, 16, '#92400e'); box(ctx, -38, 3, 10, 3, '#facc15'); }
    if (level >= 5) for (let i = 0; i < 4; i++) disc(ctx, 16 + Math.sin(now * 9 + i * 2) * 10, -4 - ((now * 30 + i * 9) % 24), 1.8, '#fde047');
  },
  board(ctx, level) {
    box(ctx, -26, -4, 6, 24, '#78350f');
    box(ctx, 20, -4, 6, 24, '#78350f');
    box(ctx, -30, -28, 60, 30, '#92400e');
    if (level >= 3) box(ctx, -34, -36, 68, 8, level >= 5 ? '#e6c36a' : '#b45309');
    for (let i = 0; i < Math.min(level + 1, 5); i++) {
      const x = -25 + i * 11;
      box(ctx, x, -23 + (i % 2) * 5, 9, 14, '#fef3c7');
      disc(ctx, x + 4.5, -20 + (i % 2) * 5, 1.8, '#dc2626');
    }
  },
  stable(ctx) {
    box(ctx, -34, -20, 68, 34, '#a9713f');
    box(ctx, -18, -8, 36, 22, '#1c1210');
    box(ctx, -40, -34, 80, 16, '#8f3b2a');
  },
  altar(ctx, level, now) {
    box(ctx, -24, 6, 48, 10, '#4c1d95');
    box(ctx, -16, -10, 32, 16, '#64748b');
    for (let i = 0; i < level - 1; i++) {
      const a = now + (i / Math.max(1, level - 1)) * Math.PI * 2;
      disc(ctx, Math.cos(a) * 24, -20 + Math.sin(a) * 8, 3, '#f0abfc');
    }
    const lift = Math.sin(now * 2) * 3;
    ctx.fillStyle = level >= 5 ? '#fde68a' : '#c084fc';
    ctx.beginPath();
    for (const [x, y] of [[0, -34], [9, -22], [0, -12], [-9, -22]]) ctx.lineTo(x, y + lift);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
};

for (const [id, draw] of Object.entries(DRAWS)) registerSprite(`camp/${id}`, draw);

// Manichino: stessa firma dei nemici; la versione Boss ha elmo e corazza
registerSprite('mob/training_dummy', (ctx, r, m, color, accent) => {
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = OUTLINE;
  box(ctx, -r * 0.18, -r * 1.05, r * 0.36, r * 2.1, '#78350f');
  disc(ctx, 0, 0, r * 0.8, color);
  ctx.stroke();
  for (const [size, fill] of [[0.55, '#fef3c7'], [0.33, '#dc2626'], [0.12, '#fef3c7']]) disc(ctx, 0, 0, r * size, fill);
  if (m.def.isBoss) for (const s of [-1, 1]) box(ctx, -r * 0.35, s * r * 0.85 - r * 0.2, r * 0.7, r * 0.4, accent);
});

export function drawCamp(ctx, game, now) {
  const spots = getZone(game).camp;
  for (const id of campSpots(spots)) {
    const { short, color } = STATIONS[id] || FACILITIES[id];
    const p = spots[id];
    // La Stalla non ha livelli
    const level = STATIONS[id] ? game.camp?.stations[id] || 1 : 0;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(3, 14, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, 14);
    if (!drawStation(ctx, id, level, now)) {
      ctx.translate(0, -14);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      getSprite(`camp/${id}`)(ctx, level, now);
    }
    ctx.restore();
    ctx.font = '700 12px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f172a';
    const text = level ? `${short} ${'I II III IV V'.split(' ')[level - 1]}` : short;
    ctx.strokeText(text, p.x, p.y - 58);
    ctx.fillStyle = color;
    ctx.fillText(text, p.x, p.y - 58);
  }
}
