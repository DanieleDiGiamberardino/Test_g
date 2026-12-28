// Attesa dei colpi annunciati (`windup` delle aree) e caricati (`hero.charge`): quanto manca all'impatto.
// Solo lettura, nessuna casualità
import { SKILL_BY_ID } from '../../../data/config.js';
import { hot } from './kit/light.js';

const TAU = Math.PI * 2;
// La roccia cade solo negli ultimi istanti: tocca terra nel tick del danno
export const FALL_TIME = 0.35;

// Secondi all'impatto; null se l'area non sta aspettando
export function untilImpact(area) {
  if (!area.windup) return null;
  const left = area.time - area.duration;
  return left > 0 ? left : null;
}

export function drawWindup(ctx, area, left, a) {
  const k = 1 - Math.min(1, left / area.windup);
  ctx.strokeStyle = area.color;
  ctx.fillStyle = '#0b0b12';
  ctx.beginPath();
  ctx.ellipse(area.x, area.y, area.radius * (0.25 + k * 0.4), area.radius * (0.25 + k * 0.4) * 0.6, 0, 0, TAU);
  ctx.globalAlpha = a * (0.12 + k * 0.3);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.globalAlpha = a * (0.45 + k * 0.45);
  ctx.beginPath();
  ctx.arc(area.x, area.y, area.radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = a * 0.8;
  ctx.beginPath();
  ctx.arc(area.x, area.y, area.radius * (1 - k * 0.75), 0, TAU);
  ctx.stroke();
}

// Colpo caricato: due linee di mira convergono sulla traiettoria e l'arco si accende. Il Tiro Mortale è
// più lungo e dorato
export function drawCharge(ctx, hero, alpha = 1) {
  const { charge } = hero;
  if (!charge || !alpha) return;
  const def = SKILL_BY_ID[charge.id];
  const deadly = def?.vfx === 'deadshot';
  const color = deadly ? '#fbbf24' : '#e2e8f0';
  const reach = (def?.range || 320) * (deadly ? 1 : 0.7);
  const k = 1 - Math.max(0, Math.min(1, charge.time / charge.windup));
  const from = hero.radius + 12;
  const line = (width, stroke, a, points) => {
    ctx.globalAlpha = alpha * a;
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
    ctx.stroke();
  };
  ctx.save();
  ctx.translate(hero.x, hero.y);
  ctx.rotate(hero.angle);
  ctx.lineCap = 'round';
  // Il ventaglio si chiude: a colpo pronto resta una linea sola
  const open = (1 - k) ** 1.5 * (deadly ? 74 : 44);
  for (const side of [-1, 1]) {
    const points = [[from, side * 5 * (1 - k)], [reach, side * open]];
    line(5, '#14141c', 0.3, points);
    line(2, color, 0.45 + k * 0.5, points);
  }
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha * 0.13 * (1 - k * 0.5);
  ctx.beginPath();
  ctx.moveTo(from, 0);
  ctx.lineTo(reach, -open);
  ctx.lineTo(reach, open);
  ctx.fill();
  // Mirino in fondo alla corsa
  if (deadly) {
    const r = 24 - k * 12;
    for (const [w, c, a] of [[6, '#14141c', 0.4], [2.5, '#fef3c7', 0.4 + k * 0.6]]) {
      ctx.globalAlpha = alpha * a;
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.arc(reach, 0, r, 0, TAU);
      for (let i = 0; i < 4; i++) {
        const angle = k * 1.6 + (i * TAU) / 4;
        ctx.moveTo(reach + Math.cos(angle) * (r - 5), Math.sin(angle) * (r - 5));
        ctx.lineTo(reach + Math.cos(angle) * (r + 7), Math.sin(angle) * (r + 7));
      }
      ctx.stroke();
    }
  }
  // Arco che brilla: bagliore a mezzaluna e punta incandescente
  const size = deadly ? 1 : 0.7;
  // Colpo Caricato: il bianco arriva solo a corda tirata, e mai sull'arco di un compagno
  const core = deadly ? '#ffffff' : hot(alpha >= 1 && k > 0.7, color);
  for (const [w, c, a] of [[15, color, 0.3], [7, color, 0.8], [2.5, core, 1]]) {
    ctx.globalAlpha = alpha * a * k;
    ctx.lineWidth = w * size;
    ctx.strokeStyle = c;
    ctx.beginPath();
    ctx.arc(from - 22, 0, 30 * size + 6, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.globalAlpha = alpha * k;
  for (const [r, c] of [[11, color], [5.5, core]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(from + 6, 0, r * k * size, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
