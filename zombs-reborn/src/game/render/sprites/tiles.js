// Dettagli del terreno e pavimento dell'arena, disegnati una volta in cache. Contrasto basso: eroi,
// nemici e preavvisi restano in primo piano. Casualità solo da un generatore con seme
import { WORLD_SIZE } from '../../../data/config.js';
import { RNG } from '../../../core/RNG.js';

function pebble(ctx, x, y, rx, ry, angle, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function stroke(ctx, points, width, color) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// Dettagli di bioma (`zone.details`): creste di sabbia e oasi, lastre di ghiaccio, crepe di magma
const BIOMES = {
  dunes(ctx, rng) {
    for (let i = 0; i < 150; i++) {
      const x = rng.next() * WORLD_SIZE;
      const y = rng.next() * WORLD_SIZE;
      const w = 60 + rng.next() * 130;
      stroke(ctx, [[x, y], [x + w * 0.3, y - 12], [x + w * 0.65, y - 14], [x + w, y - 2]], 5, 'rgba(255, 228, 170, 0.22)');
      stroke(ctx, [[x + 8, y + 7], [x + w * 0.5, y - 4], [x + w - 6, y + 5]], 3, 'rgba(120, 66, 24, 0.2)');
    }
    for (let i = 0; i < 6; i++) {
      pebble(ctx, rng.next() * WORLD_SIZE, rng.next() * WORLD_SIZE, 60 + rng.next() * 50, 34 + rng.next() * 30, rng.next(), 'rgba(48, 140, 150, 0.35)');
    }
  },
  ice(ctx, rng) {
    for (let i = 0; i < 46; i++) {
      const x = rng.next() * WORLD_SIZE;
      const y = rng.next() * WORLD_SIZE;
      pebble(ctx, x, y, 40 + rng.next() * 80, 24 + rng.next() * 46, rng.next() * 3, 'rgba(200, 236, 255, 0.3)');
      stroke(ctx, [[x - 30, y - 8], [x - 4, y + 4], [x + 10, y - 6], [x + 34, y + 8]], 2, 'rgba(255, 255, 255, 0.5)');
    }
  },
  magma(ctx, rng) {
    for (let i = 0; i < 70; i++) {
      const points = [[rng.next() * WORLD_SIZE, rng.next() * WORLD_SIZE]];
      for (let j = 0; j < 4; j++) points.push([points[j][0] + 14 + rng.next() * 34, points[j][1] + (rng.next() - 0.5) * 56]);
      stroke(ctx, points, 9, 'rgba(120, 30, 10, 0.4)');
      stroke(ctx, points, 2.5, 'rgba(251, 146, 60, 0.6)');
    }
  },
};

// Sassolini ovunque; a Valscura anche lastre spezzate di un antico selciato
export function drawZoneDetails(ctx, zone, rng) {
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(20, 20, 28, 0.3)';
  for (let i = 0; i < 260; i++) {
    const x = rng.next() * WORLD_SIZE;
    const y = rng.next() * WORLD_SIZE;
    for (let j = 0; j < 3; j++) pebble(ctx, x + j * 9 - 9, y + (j % 2) * 6, 3 + rng.next() * 4, 2 + rng.next() * 3, rng.next(), 'rgba(190, 196, 204, 0.3)');
  }
  BIOMES[zone.details]?.(ctx, rng);
  if (zone.id !== 'valscura') return;
  for (let i = 0; i < 90; i++) {
    const x = rng.next() * WORLD_SIZE;
    const y = rng.next() * WORLD_SIZE;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng.next() - 0.5) * 0.7);
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = `rgba(150, 156, 168, ${0.12 + rng.next() * 0.1})`;
      const w = 34 + rng.next() * 22;
      ctx.fillRect((j % 2) * 48 - 48, Math.floor(j / 2) * 36 - 36, w, 30);
      ctx.strokeRect((j % 2) * 48 - 48, Math.floor(j / 2) * 36 - 36, w, 30);
    }
    ctx.restore();
  }
}

// Ciottolato del villaggio, ad anelli attorno al Falò
export function drawVillagePaving(ctx, zone, rng) {
  const v = zone.village;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(70, 48, 30, 0.35)';
  for (let r = 44; r < v.radius - 16; r += 24) {
    const count = Math.floor((Math.PI * 2 * r) / 27);
    for (let i = 0; i < count; i++) {
      // Radi nel villaggio, fitti al centro
      if (rng.next() < (r / v.radius) * 0.75) continue;
      const a = (i / count) * Math.PI * 2 + r;
      pebble(ctx, v.x + Math.cos(a) * r, v.y + Math.sin(a) * r, 10 + rng.next() * 2, 7 + rng.next() * 2, a + Math.PI / 2, 'rgba(255, 240, 214, 0.16)');
    }
  }
}

const floors = new Map();

function paintFloor(ctx, theme, radius) {
  const rng = new RNG(radius);
  ctx.translate(radius, radius);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  // Lastre ad anelli, sfalsate
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
  for (let r = 70; r < radius + 60; r += 56) {
    const count = Math.max(6, Math.floor((Math.PI * 2 * r) / 78));
    for (let i = 0; i < count; i++) {
      const a = ((i + (r % 2)) / count) * Math.PI * 2;
      const b = a + (Math.PI * 2) / count;
      ctx.fillStyle = rng.next() < 0.5 ? `rgba(255, 255, 255, ${rng.next() * 0.045})` : `rgba(0, 0, 0, ${rng.next() * 0.16})`;
      ctx.beginPath();
      ctx.arc(0, 0, r, a, b);
      ctx.arc(0, 0, r - 56, b, a, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  // Cerchio runico al centro e rune lungo il bordo
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  for (const r of [70, 82, radius - 46]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.translate(Math.cos(a) * (radius - 28), Math.sin(a) * (radius - 28));
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(-7, 9);
    ctx.lineTo(0, -9);
    ctx.lineTo(7, 9);
    ctx.moveTo(-5, 0);
    ctx.lineTo(i % 3 ? 5 : -1, i % 2 ? 5 : -4);
    ctx.stroke();
    ctx.restore();
  }
}

export function arenaFloor(theme, radius) {
  if (typeof document === 'undefined') return null;
  const key = `${theme.accent}:${radius}`;
  if (!floors.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = radius * 2;
    canvas.height = radius * 2;
    paintFloor(canvas.getContext('2d'), theme, radius);
    floors.set(key, canvas);
  }
  return floors.get(key);
}
