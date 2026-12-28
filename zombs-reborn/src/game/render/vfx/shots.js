// Proiettili con un disegno proprio (`vfx`): il contesto è già nel punto della punta e ruotato. Sola lettura
import { SKILL_BY_ID } from '../../../data/config.js';
import { HOT } from '../../../data/vfx.js';
import { TAU, INK, disc, ink, poly, chunk, noise, hash } from './brush.js';
import { glow } from './kit/light.js';
import { flameTail } from './kit/trail.js';

// Scia che sfuma all'indietro
function tail(ctx, p, length, width, alpha = 0.75) {
  const gradient = ctx.createLinearGradient(-length, 0, 0, 0);
  gradient.addColorStop(0, `${p.color}00`);
  gradient.addColorStop(1, p.color);
  const { globalAlpha } = ctx;
  ctx.globalAlpha = (globalAlpha ?? 1) * alpha;
  ctx.fillStyle = gradient;
  poly(ctx, [[-length, 0], [0, -width], [0, width]]);
  ctx.fill();
  ctx.globalAlpha = globalAlpha;
}

const scaleOf = (p) => Math.max(1, (p.size || 10) / 11);
// Battito per il tremolio: cambia con la strada fatta, non col caso
const beatOf = (p) => Math.floor((p.x + p.y) / 14);

// Dardo d'assedio: asta, cuspide d'acciaio larga e impennaggio
function heavyarrow(ctx, p, now, reduced) {
  const s = scaleOf(p) * 1.15;
  if (!reduced) tail(ctx, p, 92 * s, 7 * s);
  ctx.scale(s, s);
  ctx.fillStyle = INK;
  ctx.fillRect(-32, -3.4, 42, 6.8);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-31, -1.6, 40, 3.2);
  poly(ctx, [[25, 0], [8, -9], [12, 0], [8, 9]]);
  ink(ctx, '#e2e8f0');
  for (const side of [-1, 1]) {
    poly(ctx, [[-32, side * 2], [-20, side * 2], [-25, side * 9], [-37, side * 9]]);
    ink(ctx, p.color, 2);
  }
}

// Scheggia sfaccettata, senza asta
function icelance(ctx, p, now, reduced) {
  const s = scaleOf(p);
  if (!reduced) {
    tail(ctx, p, 64 * s, 6 * s, 0.6);
    ctx.fillStyle = '#f0f9ff';
    for (let i = 0; i < 4; i++) ctx.fillRect(-24 - i * 13, (noise(beatOf(p), i) - 0.5) * 16, 3.5, 3.5);
  }
  ctx.scale(s, s);
  poly(ctx, [[27, 0], [4, -8], [-22, -3], [-15, 0], [-22, 3], [4, 8]]);
  ink(ctx, '#7dd3fc');
  poly(ctx, [[25, 0], [4, -6], [-17, -2], [2, 0]]);
  ink(ctx, '#f8fafc', 0);
}

// Raggio di luce pieno: nessuna asta, bordi morbidi e nucleo bianco
function beam(ctx, p, now, reduced) {
  const pulse = reduced ? 1 : 1 + Math.sin(now * 40) * 0.12;
  const { globalAlpha } = ctx;
  for (const [length, w, color, k] of [[150, 11, '#fbbf24', 0.45], [118, 6.5, '#fde68a', 0.85], [86, 3, '#ffffff', 1]]) {
    ctx.globalAlpha = (globalAlpha ?? 1) * k;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-length, 0);
    ctx.quadraticCurveTo(-length * 0.3, -w * 1.5 * pulse, 14, -w * 0.5);
    ctx.quadraticCurveTo(24, 0, 14, w * 0.5);
    ctx.quadraticCurveTo(-length * 0.3, w * 1.5 * pulse, -length, 0);
    ctx.fill();
  }
  ctx.globalAlpha = globalAlpha;
  poly(ctx, [[30, 0], [9, -3.5], [6, -15], [2, -3.5], [-8, 0], [2, 3.5], [6, 15], [9, 3.5]]);
  ink(ctx, '#ffffff', 2);
}

function deadshot(ctx, p) {
  for (const [length, w, color] of [[150, 13, '#f59e0b'], [120, 7, '#fef3c7']]) {
    ctx.fillStyle = color;
    poly(ctx, [[-length, 0], [6, -w], [40, 0], [6, w]]);
    ctx.fill();
  }
  poly(ctx, [[44, 0], [8, -11], [16, 0], [8, 11]]);
  ink(ctx, '#ffffff', 3);
}

// Dardo Arcano: rombo che gira dentro un anello inclinato
function boltArcane(ctx, p, now, reduced) {
  if (!reduced) tail(ctx, p, 50, 8);
  ctx.save();
  ctx.rotate(now * 9);
  poly(ctx, [[12, 0], [0, -8], [-12, 0], [0, 8]]);
  ink(ctx, '#a78bfa');
  poly(ctx, [[6, 0], [0, -4], [-6, 0], [0, 4]]);
  ink(ctx, '#ffffff', 0);
  ctx.restore();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ddd6fe';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 6, now * 5, 0, TAU);
  ctx.stroke();
}

// Palla di Fuoco: testa incandescente, coda di fiamma che ondeggia, faville che restano indietro
function boltFire(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const beat = reduced ? 1 : beatOf(p);
  const phase = reduced ? 0 : now * 26;
  if (!reduced) glow(ctx, -12, 0, 62, '#ff7a1f', a * 0.75, { own });
  for (const [width, length, color, k] of [[15, 78, '#c2410c', 0.8], [11, 54, '#fb923c', 0.95], [6.5, 32, own ? '#fde68a' : '#fdba74', 1]]) {
    ctx.globalAlpha = a * k;
    ctx.fillStyle = color;
    flameTail(ctx, length, width, phase, hash(Math.floor(beat / 2), width), reduced ? 0 : 1);
  }
  ctx.globalAlpha = a;
  chunk(ctx, 3, 0, 7, 11, now * 8, 7, 0.3);
  ink(ctx, own ? HOT : '#fdba74', 0);
  if (reduced || !own) return;
  glow(ctx, 3, 0, 26, '#ffb35c', a, { own, core: 0.9 });
  ctx.fillStyle = '#fcd34d';
  for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = a * (0.9 - i * 0.15);
    const size = 4 - i * 0.5;
    ctx.fillRect(-46 - i * 13 - noise(beat, i) * 9, (noise(beat, i + 5) - 0.5) * 26, size, size);
  }
}

// Dardo di Luce e Castigo: stella a quattro punte con aureola
function boltHoly(ctx, p, now, reduced) {
  if (!reduced) tail(ctx, p, 58, 5);
  const s = p.explode ? 1.35 : 1;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#fde68a';
  disc(ctx, 0, 0, 11 * s);
  ctx.stroke();
  poly(ctx, [[19, 0], [4, -4], [0, -13], [-4, -4], [-14, 0], [-4, 4], [0, 13], [4, 4]].map(([x, y]) => [x * s, y * s]));
  ink(ctx, '#fffbeb', 2.5);
}

export const SHOTS = { heavyarrow, icelance, beam, deadshot, boltArcane, boltFire, boltHoly };

// Cavaliere spettrale al galoppo, lancia in resta: `now` muove le zampe
// Distanza a schermo tra i cavalieri: un po' più larga di quella dei colpi, o si coprono a vicenda
export const KNIGHT_LANE = 52;
const LANE = SKILL_BY_ID.chargeorder.lane;

// `lane` = -1, 0, 1: il capofila è al centro e un passo avanti
export function drawKnight(ctx, p, now, reduced, lane = 0) {
  ctx.translate(lane ? -26 : 26, lane * (KNIGHT_LANE - LANE));
  const back = Math.cos(p.angle) < 0;
  if (back) ctx.scale(1, -1);
  const alpha = ctx.globalAlpha ?? 1;
  const gallop = reduced ? 0 : now * 24;
  if (!reduced) tail(ctx, p, 110, 17, 0.5);
  ctx.globalAlpha = alpha * 0.9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Zampe
  for (let i = 0; i < 4; i++) {
    const root = i < 2 ? -14 : 13;
    const step = Math.sin(gallop + i * 1.7) * 9;
    for (const [w, color] of [[8, INK], [4.5, '#60a5fa']]) {
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      poly(ctx, [[root, 8], [root + step * 0.6, 17], [root + step, 27]], false);
      ctx.stroke();
    }
  }
  // Corpo, collo e testa del cavallo
  poly(ctx, [[-25, -4], [-12, -9], [12, -8], [24, -26], [31, -29], [43, -19], [40, -13], [31, -15], [23, 5], [10, 12], [-16, 12], [-25, 6]]);
  ink(ctx, '#dbeafe', 3);
  // Orecchio e occhio
  poly(ctx, [[24, -26], [25, -35], [31, -28]]);
  ink(ctx, '#dbeafe', 2.5);
  ctx.fillStyle = INK;
  ctx.fillRect(31, -25, 3, 3);
  // Coda e criniera
  for (const pts of [[[-24, -2], [-38, -8], [-46, 4], [-35, 2], [-25, 7]], [[24, -26], [12, -21], [6, -9], [15, -11]]]) {
    poly(ctx, pts);
    ink(ctx, '#60a5fa', 2);
  }
  // Cavaliere, elmo e pennacchio
  poly(ctx, [[-9, -8], [-7, -28], [6, -28], [9, -8]]);
  ink(ctx, '#1d4ed8', 3);
  disc(ctx, 0, -34, 7);
  ink(ctx, '#cbd5e1', 3);
  ctx.fillStyle = INK;
  ctx.fillRect(1, -36, 6, 3);
  poly(ctx, [[-2, -43], [-16, -47], [-12, -38]]);
  ink(ctx, '#fbbf24', 2);
  // Lancia
  poly(ctx, [[-10, -9], [64, -5], [80, -3], [64, 0], [-10, -4]]);
  ink(ctx, '#f8fafc', 2.5);
}
