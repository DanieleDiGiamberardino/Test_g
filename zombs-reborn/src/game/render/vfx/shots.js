// Proiettili con un disegno proprio (`vfx`): il contesto è già nel punto della punta e ruotato. Sola lettura
import { SKILL_BY_ID } from '../../../data/config.js';
import { HOT } from '../../../data/vfx.js';
import { heavyarrow } from './arrows.js';
import { INK, disc, ink, poly, chunk, noise, hash } from './brush.js';
import { glow, hot } from './kit/light.js';
import { fadeTail, flameTail, layeredTail, streak } from './kit/trail.js';

const scaleOf = (p) => Math.max(1, (p.size || 10) / 11);
// Battito per il tremolio: cambia con la strada fatta, non col caso
const beatOf = (p) => Math.floor((p.x + p.y) / 14);

// Scheggia di gelo sfaccettata: brina che si stacca e due schegge minori al seguito
function icelance(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const s = scaleOf(p) * 1.1;
  if (!reduced) {
    glow(ctx, 2, 0, 50 * s, '#7dd3fc', a * 0.65, { own });
    layeredTail(ctx, own ? [[9 * s, 74 * s, '#38bdf8', 0.5], [5 * s, 50 * s, '#e0f2fe', 0.7]] : [[8 * s, 60 * s, '#38bdf8', 0.5]], now * 14, 12, a, 0.35);
    const beat = beatOf(p);
    for (let i = 0; i < (own ? 6 : 3); i++) {
      ctx.globalAlpha = a * (0.95 - i * 0.12);
      chunk(ctx, -26 - i * 11 - noise(beat, i) * 7, (noise(beat, i + 9) - 0.5) * (16 + i * 3), 4.2 - i * 0.4, beat + i, i, 4, 0.4);
      ink(ctx, i % 2 ? '#7dd3fc' : '#f0f9ff', 0);
    }
  }
  ctx.globalAlpha = a;
  ctx.scale(s, s);
  for (const side of [-1, 1]) {
    poly(ctx, [[-2, side * 5], [-15, side * 13], [-25, side * 8], [-14, side * 4]]);
    ink(ctx, '#38bdf8', 1.8);
  }
  poly(ctx, [[31, 0], [6, -8.5], [-20, -4], [-14, 0], [-20, 4], [6, 8.5]]);
  ink(ctx, '#7dd3fc');
  poly(ctx, [[28, 0], [6, -6], [-13, -2.4], [3, 0]]);
  ink(ctx, own ? '#f0f9ff' : '#bae6fd', 0);
}

// Lancia Radiosa: luce che scorre, larga in testa e sfilacciata in coda. Il bianco sta solo in punta
function beam(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const s = scaleOf(p);
  if (!reduced) glow(ctx, -14, 0, 74, '#ffc45c', a * 0.75, { own });
  const layers = [[12 * s, 172, '#f0a92e', 0.6], [7.5 * s, 136, '#fde68a', 0.9]];
  if (own) layers.push([3.4 * s, 84, '#fffbeb', 0.95]);
  layeredTail(ctx, reduced ? layers.slice(0, 2) : layers, reduced ? 0 : now * 30, 17, a, reduced ? 0 : 0.45);
  if (!reduced && own) {
    // Filamenti che si staccano dal corpo della lancia
    const beat = Math.floor(beatOf(p) / 2);
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < 4; i++) {
      const x = -30 - i * 26 - noise(beat, i) * 12;
      const y = (i % 2 ? 1 : -1) * (9 + noise(beat, i + 6) * 7);
      ctx.globalAlpha = a * (0.75 - i * 0.13);
      streak(ctx, x, y, x - 34, y * 1.35, 3);
    }
  }
  ctx.globalAlpha = a;
  poly(ctx, [[34, 0], [12, -4], [6, -17], [2, -4.5], [-12, 0], [2, 4.5], [6, 17], [12, 4]]);
  ink(ctx, '#fde68a', 2);
  poly(ctx, [[30, 0], [8, -3], [-4, 0], [8, 3]]);
  ink(ctx, hot(own, '#fde68a'), 0);
  if (!reduced && own) glow(ctx, 12, 0, 30, '#ffd98a', a * 0.9, { own, core: 0.8 });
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

// Dardo Arcano: fiamma viola attorno a un cristallo, due schegge gli girano intorno
function boltArcane(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  if (!reduced) glow(ctx, -6, 0, 58, '#8b5cf6', a * 0.8, { own });
  layeredTail(ctx, own ? [[13, 68, '#5b21b6', 0.8], [9, 48, '#8b5cf6', 0.95], [5, 28, '#ddd6fe', 1]] : [[11, 54, '#5b21b6', 0.8], [7, 38, '#8b5cf6', 0.95]], reduced ? 0 : now * 22, 31, a, reduced ? 0 : 0.9);
  poly(ctx, [[17, 0], [4, -8], [-9, 0], [4, 8]]);
  ink(ctx, '#a78bfa', 2.2);
  poly(ctx, [[13, 0], [4, -4.5], [-3, 0], [4, 4.5]]);
  ink(ctx, hot(own, '#c4b5fd'), 0);
  if (reduced) return;
  for (let i = 0; i < (own ? 3 : 1); i++) {
    const turn = now * 11 + i * 2.1;
    ctx.save();
    ctx.translate(2 + Math.cos(turn) * 9, Math.sin(turn) * 16);
    ctx.rotate(turn);
    poly(ctx, [[5.5, 0], [0, -2.6], [-5.5, 0], [0, 2.6]]);
    ink(ctx, '#c4b5fd', 1.4);
    ctx.restore();
  }
  if (own) glow(ctx, 5, 0, 24, '#c4b5fd', a * 0.9, { own, core: 0.8 });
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

// Dardo di Luce e Castigo: cometa d'oro con una stella affilata in testa. Chi esplode è più grosso
function boltHoly(ctx, p, now, reduced, { a = 1, own = true } = {}) {
  const s = p.explode ? 1.35 : 1.05;
  if (!reduced) glow(ctx, -4, 0, 52 * s, '#ffc45c', a * 0.8, { own });
  layeredTail(ctx, own ? [[9 * s, 66 * s, '#f0a92e', 0.75], [5 * s, 42 * s, '#fde68a', 1]] : [[8 * s, 52 * s, '#f0a92e', 0.75]], reduced ? 0 : now * 24, 41, a, reduced ? 0 : 0.7);
  if (!reduced && own) {
    const beat = beatOf(p);
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = a * (0.85 - i * 0.17);
      chunk(ctx, -34 * s - i * 12, (noise(beat, i) - 0.5) * 20, 2.8, i, i, 4, 0.3);
      ctx.fill();
    }
  }
  ctx.globalAlpha = a;
  poly(ctx, [[22, 0], [5, -4], [1, -14], [-3, -4], [-12, 0], [-3, 4], [1, 14], [5, 4]].map(([x, y]) => [x * s, y * s]));
  ink(ctx, '#fcd34d', 2.2);
  poly(ctx, [[17, 0], [3, -2.6], [1, -8], [-1, -2.6], [-7, 0], [-1, 2.6], [1, 8], [3, 2.6]].map(([x, y]) => [x * s, y * s]));
  ink(ctx, hot(own, '#fde68a'), 0);
  if (!reduced && own) glow(ctx, 2, 0, 26 * s, '#ffd98a', a * 0.85, { own, core: 0.8 });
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
  if (!reduced) fadeTail(ctx, p, 110, 17, 0.5);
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
