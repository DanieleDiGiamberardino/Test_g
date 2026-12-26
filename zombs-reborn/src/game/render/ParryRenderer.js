// Guardia della Parata: una silhouette per classe, con dettagli e ampiezza della skill. Solo lettura
import { SKILL_BY_ID, CLASS_SKILLS } from '../../data/config.js';

const TAU = Math.PI * 2;

function shield(ctx, r, half, detail) {
  // Scudo d'acciaio davanti all'eroe
  ctx.beginPath();
  ctx.arc(0, 0, r + 8, -half, half);
  ctx.arc(0, 0, r - 4, half, -half, true);
  ctx.closePath();
  ctx.fillStyle = '#64748b';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  const rivets = 3 + detail * 2;
  for (let i = 0; i < rivets; i++) {
    const a = -half * 0.8 + (half * 1.6 * i) / (rivets - 1);
    ctx.fillRect(Math.cos(a) * (r + 2) - 2.5, Math.sin(a) * (r + 2) - 2.5, 5, 5);
  }
}

function crystal(ctx, r, half, detail) {
  // Esagono di ghiaccio tutto intorno, più spesso davanti
  const corner = (i, k = 1) => [Math.cos((i * TAU) / 6) * (r + 4) * k, Math.sin((i * TAU) / 6) * (r + 4) * k];
  const hexagon = (k) => {
    ctx.beginPath();
    ctx.moveTo(...corner(0, k));
    for (let i = 1; i < 6; i++) ctx.lineTo(...corner(i, k));
    ctx.closePath();
  };
  ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
  hexagon(1);
  ctx.fill();
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.lineWidth = 1.5;
  hexagon(0.72 - detail * 0.08);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(...corner(i, 0.72));
    ctx.lineTo(...corner(i));
    ctx.stroke();
  }
  ctx.fillStyle = '#e0f2fe';
  for (const i of [-1, 0, 1]) {
    const [x, y] = corner(i, 1.04);
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }
}

function blades(ctx, r, half, detail) {
  // Lame di vento a mezzaluna, sfalsate
  const count = 2 + detail;
  for (let i = 0; i < count; i++) {
    const reach = r + i * 9;
    const sweep = half * (1 - i * 0.14);
    const turn = (i % 2 ? 1 : -1) * i * 0.18;
    ctx.beginPath();
    ctx.arc(0, 0, reach + 6, turn - sweep, turn + sweep);
    ctx.quadraticCurveTo(reach * 0.72, 0, Math.cos(turn - sweep) * (reach + 6), Math.sin(turn - sweep) * (reach + 6));
    ctx.fillStyle = i % 2 ? '#bbf7d0' : '#4ade80';
    ctx.fill();
  }
}

function halo(ctx, r, half, detail, angle) {
  // Aureola attorno all'eroe e croce di luce sul lato esposto
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 8 + detail * 4; i++) {
    const a = (i * TAU) / (8 + detail * 4);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8));
    ctx.stroke();
  }
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1.5;
  ctx.translate(r + 4, 0);
  ctx.rotate(-angle);
  for (const [w, h, y] of [[6, 26, -12], [18, 6, -5]]) {
    ctx.fillRect(-w / 2, y, w, h);
    ctx.strokeRect(-w / 2, y, w, h);
  }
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
