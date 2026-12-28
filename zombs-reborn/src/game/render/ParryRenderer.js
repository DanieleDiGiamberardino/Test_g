// Guardia della Parata: una silhouette per classe, con dettagli e ampiezza della skill. Solo lettura
import { SKILL_BY_ID, CLASS_SKILLS } from '../../data/config.js';
import { INK, ink, poly } from './vfx/brush.js';
import { blade } from './vfx/kit/blade.js';
import { streak } from './vfx/kit/trail.js';

const TAU = Math.PI * 2;
const at = (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r];

function shield(ctx, r, half, detail) {
  // Muro di lastre d'acciaio: quella al centro è più alta e porta una punta
  const plates = 3 + detail * 2;
  const cell = (half * 2) / plates;
  ctx.lineJoin = 'round';
  for (let i = 0; i < plates; i++) {
    const mid = -half + cell * (i + 0.5);
    const main = i === (plates - 1) / 2;
    const w = cell * 0.46;
    const [low, high] = [r - 5, r + (main ? 12 : 8)];
    const face = (inner, outer, from, to) => poly(ctx, [at(mid + from, inner), at(mid + from, outer - 2), at(mid + (from + to) / 2, outer + 1), at(mid + to, outer - 2), at(mid + to, inner)]);
    face(low, high, -w, w);
    ink(ctx, '#475569', 3);
    // Metà in luce, metà in ombra: la costa sta nel mezzo
    face(low + 2, high - 1, -w * 0.85, 0);
    ink(ctx, '#94a3b8', 0);
    ctx.fillStyle = '#cbd5e1';
    streak(ctx, ...at(mid - w * 0.7, high - 3), ...at(mid + w * 0.6, high - 2), 3);
    if (!main) continue;
    poly(ctx, [at(mid - 0.09, high), at(mid, high + 9), at(mid + 0.09, high)]);
    ink(ctx, '#d6b25e', 2);
  }
}

function crystal(ctx, r, half, detail) {
  // Corona di prismi di ghiaccio: grandi sul lato esposto, piccoli alle spalle
  const count = 11 + detail;
  ctx.lineJoin = 'round';
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) / count) * TAU - Math.PI;
    const facing = Math.max(0.25, 1 - Math.abs(angle) / (half + 0.9));
    const len = 9 + facing * 19;
    const w = 0.13 + facing * 0.08;
    const base = r - 6;
    poly(ctx, [at(angle, base - 3), at(angle - w, base + 4), at(angle - w * 0.6, base + len * 0.72), at(angle + 0.03, base + len), at(angle + w * 0.6, base + len * 0.6), at(angle + w, base + 4)]);
    ink(ctx, '#2f86b8', 2.2);
    poly(ctx, [at(angle, base - 1), at(angle - w * 0.75, base + 4), at(angle - w * 0.45, base + len * 0.7), at(angle + 0.02, base + len - 1)]);
    ink(ctx, '#bae6fd', 0);
  }
}

function blades(ctx, r, half, detail) {
  // Lame di vento sfalsate, che si rincorrono davanti all'arciere
  const count = 2 + detail;
  const alpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    const reach = r + 4 + i * 9;
    const sweep = half * (1.15 - i * 0.14);
    const turn = side * i * 0.16;
    const [from, to] = [turn - side * sweep, turn + side * sweep];
    blade(ctx, reach + 1.5, from, to, 15, i + 11, INK, alpha * 0.45);
    blade(ctx, reach, from, to, 12, i + 11, i % 2 ? '#86efac' : '#22c55e', alpha);
    blade(ctx, reach + 1, from + (to - from) * 0.35, to, 5, i + 12, '#bbf7d0', alpha);
  }
}

function halo(ctx, r, half, detail, angle) {
  // Raggiera spezzata attorno all'eroe e croce di luce sul lato esposto
  const rays = 10 + detail * 4;
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU + 0.15;
    const long = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < half + 0.3;
    streak(ctx, ...at(a, r - 2), ...at(a, r + (long ? 16 : 8)), long ? 6 : 4);
  }
  const alpha = ctx.globalAlpha;
  for (let i = 0; i < 3; i++) blade(ctx, r, (i / 3) * TAU + 0.5, (i / 3) * TAU + 2.3, 4.5, i + 3, '#fde68a', alpha);
  // Arco pieno solo dove la guardia copre davvero
  blade(ctx, r + 5, -half, half, 8, 9, INK, alpha * 0.4);
  blade(ctx, r + 4, -half, half, 6, 9, '#fcd34d', alpha);
  ctx.globalAlpha = alpha;
  ctx.translate(r + 9, 0);
  ctx.rotate(-angle);
  poly(ctx, [[0, -17], [3.4, -5], [11, -3], [3.4, 0], [0, 17], [-3.4, 0], [-11, -3], [-3.4, -5]]);
  ink(ctx, '#fde68a', 2);
}

export const PARRY_SHAPES = { warrior: shield, mage: crystal, archer: blades, cleric: halo };

export function drawParry(ctx, hero, alpha = 1) {
  const { parry, classId } = hero;
  if (!parry || !alpha) return;
  const skill = SKILL_BY_ID[parry.id];
  const peers = (CLASS_SKILLS[classId] || CLASS_SKILLS.warrior).filter((s) => s.shape === 'parry');
  const detail = Math.max(0, peers.findIndex((s) => s.id === parry.id));
  // La guardia si stringe con la finestra che si chiude; più blocca, più è ampia
  const left = parry.window ? Math.max(0, Math.min(1, parry.time / parry.window)) : 1;
  const half = Math.PI * (0.18 + (skill?.block ?? 0.6) * 0.32) * (0.5 + 0.5 * left);
  ctx.save();
  ctx.translate(hero.x, hero.y);
  ctx.rotate(hero.angle);
  ctx.globalAlpha = alpha * (0.65 + 0.35 * left);
  (PARRY_SHAPES[classId] || shield)(ctx, hero.radius + 18, half, detail, hero.angle);
  ctx.restore();
}
