// Fondo di bioma: grandi variazioni di tono e gruppi di dettagli. Contrasto basso, per non
// rubare la scena a eroi, nemici e preavvisi
import { WORLD_SIZE } from '../../../data/config.js';
import { blob, polyline, scatter } from './paint.js';

const spot = (rng, pad = 0) => pad + rng.next() * (WORLD_SIZE - pad * 2);

// Aloni larghi e sfumati: danno rilievo al colore di fondo
function tones(ctx, rng, colors, count) {
  for (let i = 0; i < count; i++) {
    const x = spot(rng);
    const y = spot(rng);
    const r = 220 + rng.next() * 340;
    const [color, clear] = colors[i % colors.length];
    const grad = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, clear);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

const tone = (rgb, alpha) => [`rgba(${rgb}, ${alpha})`, `rgba(${rgb}, 0)`];

// Ciuffi fitti raccolti in un prato
function meadow(ctx, rng, x, y, radius, count, color, height) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const a = rng.next() * Math.PI * 2;
    const d = Math.sqrt(rng.next()) * radius;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.7;
    ctx.moveTo(px - 3, py - height);
    ctx.lineTo(px, py);
    ctx.lineTo(px + 3, py - height * 0.8);
  }
  ctx.stroke();
}

// Spezzata irregolare: crepe e venature
function vein(rng, x, y, steps, stride) {
  let angle = rng.next() * Math.PI * 2;
  const points = [[x, y]];
  for (let i = 0; i < steps; i++) {
    angle += (rng.next() - 0.5) * 1.3;
    const [px, py] = points[i];
    points.push([px + Math.cos(angle) * stride, py + Math.sin(angle) * stride]);
  }
  return points;
}

const PAINTERS = {
  lightshire(ctx, rng) {
    tones(ctx, rng, [tone('24, 70, 34', 0.3), tone('170, 214, 110', 0.2), tone('120, 130, 50', 0.16)], 46);
    for (let i = 0; i < 90; i++) {
      const x = spot(rng, 60);
      const y = spot(rng, 60);
      meadow(ctx, rng, x, y, 46 + rng.next() * 50, 26, i % 2 ? 'rgba(160, 214, 110, 0.42)' : 'rgba(26, 72, 34, 0.4)', 9);
      if (i % 3 === 0) scatter(ctx, rng, x, y, 48, 12, [1.8, 3], i % 2 ? 'rgba(254, 240, 138, 0.8)' : 'rgba(248, 250, 252, 0.75)');
    }
  },
  valscura(ctx, rng) {
    tones(ctx, rng, [tone('14, 18, 26', 0.36), tone('86, 130, 96', 0.2), tone('112, 96, 120', 0.16)], 46);
    for (let i = 0; i < 110; i++) {
      const x = spot(rng, 60);
      const y = spot(rng, 60);
      scatter(ctx, rng, x, y, 42, 16, [2, 7], i % 3 ? 'rgba(150, 156, 168, 0.22)' : 'rgba(18, 20, 28, 0.32)');
      if (i % 2) meadow(ctx, rng, x + 34, y + 12, 34, 14, 'rgba(120, 140, 96, 0.34)', 11);
    }
    for (let i = 0; i < 40; i++) polyline(ctx, vein(rng, spot(rng), spot(rng), 5, 24), 2, 'rgba(10, 12, 18, 0.45)');
  },
  deserto(ctx, rng) {
    tones(ctx, rng, [tone('126, 58, 20', 0.3), tone('255, 222, 148', 0.28), tone('176, 76, 40', 0.2)], 46);
    ctx.lineCap = 'round';
    // Campi di dune: creste parallele
    for (let i = 0; i < 34; i++) {
      const x = spot(rng);
      const y = spot(rng);
      const w = 90 + rng.next() * 120;
      for (let j = 0; j < 5; j++) {
        const yy = y + j * 22;
        const shift = x + j * 16 + rng.next() * 14;
        ctx.beginPath();
        ctx.moveTo(shift, yy);
        ctx.quadraticCurveTo(shift + w / 2, yy - 20, shift + w, yy - 3);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(255, 230, 172, 0.3)';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(shift + 8, yy + 6);
        ctx.quadraticCurveTo(shift + w / 2, yy - 11, shift + w - 6, yy + 4);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(110, 56, 20, 0.22)';
        ctx.stroke();
      }
    }
    for (let i = 0; i < 70; i++) scatter(ctx, rng, spot(rng, 60), spot(rng, 60), 38, 11, [2, 8], 'rgba(122, 50, 32, 0.38)');
  },
  tundra(ctx, rng) {
    tones(ctx, rng, [tone('244, 251, 255', 0.42), tone('52, 100, 134', 0.22), tone('170, 214, 240', 0.3)], 50);
    for (let i = 0; i < 90; i++) {
      const x = spot(rng, 60);
      const y = spot(rng, 60);
      const r = 26 + rng.next() * 44;
      const a = (rng.next() - 0.5) * 0.6;
      blob(ctx, x + 5, y + 6, r, r * 0.42, a, 'rgba(60, 100, 134, 0.18)');
      blob(ctx, x, y, r, r * 0.42, a, 'rgba(246, 252, 255, 0.5)');
    }
    for (let i = 0; i < 60; i++) {
      const points = vein(rng, spot(rng), spot(rng), 5, 26);
      polyline(ctx, points, 3.5, 'rgba(50, 96, 130, 0.3)');
      polyline(ctx, points, 1.2, 'rgba(255, 255, 255, 0.55)');
    }
    for (let i = 0; i < 70; i++) scatter(ctx, rng, spot(rng), spot(rng), 60, 14, [1, 2.4], 'rgba(255, 255, 255, 0.7)');
  },
  ossidiana(ctx, rng) {
    tones(ctx, rng, [tone('6, 2, 12', 0.46), tone('150, 46, 30', 0.2), tone('98, 56, 150', 0.2)], 48);
    // Venature laviche: alone, crosta e filo incandescente
    for (let i = 0; i < 46; i++) {
      const points = vein(rng, spot(rng), spot(rng), 7, 28);
      polyline(ctx, points, 13, 'rgba(160, 42, 14, 0.2)');
      polyline(ctx, points, 5, 'rgba(20, 6, 8, 0.7)');
      polyline(ctx, points, 1.8, 'rgba(251, 146, 60, 0.55)');
    }
    for (let i = 0; i < 100; i++) scatter(ctx, rng, spot(rng, 50), spot(rng, 50), 40, 13, [2, 7], i % 3 ? 'rgba(8, 5, 14, 0.45)' : 'rgba(150, 132, 176, 0.2)');
  },
};

export function drawBiomeGround(ctx, zoneId, rng) {
  ctx.save();
  (PAINTERS[zoneId] || PAINTERS.lightshire)(ctx, rng);
  ctx.restore();
}
