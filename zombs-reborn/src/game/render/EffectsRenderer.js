import { allyAlpha } from './allyAlpha.js';
import { drawShape, drawOutline } from './TelegraphRenderer.js';
import { hash } from './vfx/seed.js';
import { bolt } from './vfx/kit/bolt.js';
import { getSettings } from '../../core/Settings.js';
import { isConsecrateRing } from './vfx/consecrate.js';
import { isParryRing } from './vfx/parries.js';

// Area dell'attacco in arrivo: il riempimento cresce fino al colpo
export function telegraphPath(ctx, t, radius) {
  ctx.beginPath();
  if (t.shape === 'cone') {
    ctx.moveTo(t.x, t.y);
    ctx.arc(t.x, t.y, radius, t.angle - t.arc / 2, t.angle + t.arc / 2);
    ctx.closePath();
  } else ctx.arc(t.x, t.y, radius, 0, Math.PI * 2);
}

// `blasts` = esplosioni degli Élite, che restano dopo la morte
export function drawAim(ctx, t) {
  const grow = 1 - t.time / t.windup;
  ctx.strokeStyle = `rgba(125, 211, 252, ${0.35 + 0.5 * grow})`;
  ctx.lineWidth = 2 + 3 * grow;
  ctx.setLineDash([12, 10]);
  for (let i = 0; i < t.count; i++) {
    const a = t.angle + (i - (t.count - 1) / 2) * t.spread;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + Math.cos(a) * t.length * 0.7, t.y + Math.sin(a) * t.length * 0.7);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

export function drawTelegraphs(ctx, mobs, blasts = []) {
  for (const t of [...mobs.filter((m) => !m.dead && m.telegraph).map((m) => m.telegraph), ...blasts]) {
    if (t.shape === 'line' || t.shape === 'donut') {
      drawShape(ctx, { ...t, color: '#ef4444' }, 1 - t.time / t.windup);
      continue;
    }
    // Ventaglio di dardi: solo le traiettorie, il danno è delle schegge
    if (t.shape === 'fan') {
      drawAim(ctx, t);
      continue;
    }
    ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 3;
    telegraphPath(ctx, t, t.radius);
    ctx.fill();
    ctx.stroke();
    telegraphPath(ctx, t, t.radius * (1 - t.time / t.windup));
    ctx.fill();
  }
}

// I bordi degli stessi preavvisi, da ripassare sopra gli effetti delle skill
// `backing`: filo scuro sotto il rosso, dove il terreno ha la stessa tinta (lava)
export function drawTelegraphOutlines(ctx, mobs, blasts = [], backing = null) {
  for (const t of [...mobs.filter((m) => !m.dead && m.telegraph).map((m) => m.telegraph), ...blasts]) {
    if (t.shape === 'line' || t.shape === 'donut') drawOutline(ctx, t, '#ef4444');
    else if (t.shape === 'fan') drawAim(ctx, t);
    else {
      if (backing) {
        ctx.strokeStyle = backing;
        ctx.lineWidth = 8;
        telegraphPath(ctx, t, t.radius);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      telegraphPath(ctx, t, t.radius);
      ctx.stroke();
    }
  }
}

// Raggio di luce verticale per i drop non comuni o migliori
const SET_COLOR = '#2dd4bf';
const BEAMS = {
  uncommon: { height: 60, width: 7 },
  rare: { height: 85, width: 9 },
  epic: { height: 115, width: 12 },
  legendary: { height: 210, width: 18 },
};

function drawBeam(ctx, d, now) {
  const beam = BEAMS[d.item?.rarity];
  if (!beam) return;
  const color = d.item.setId ? SET_COLOR : d.color;
  const pulse = 0.75 + Math.sin(now * 4 + d.x) * 0.25;
  const gradient = ctx.createLinearGradient(0, d.y - beam.height, 0, d.y + 6);
  gradient.addColorStop(0, `${color}00`);
  gradient.addColorStop(1, `${color}cc`);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = gradient;
  ctx.fillRect(d.x - beam.width / 2, d.y - beam.height, beam.width, beam.height + 6);
  ctx.fillRect(d.x - 1.5, d.y - beam.height * 1.15, 3, beam.height * 1.15);
  if (d.item.setId) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 7, 16 * pulse, 8 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Leggendari e Set: raggi rotanti e doppio anello a terra, sotto l'oggetto
function drawJackpot(ctx, d, now) {
  if (!d.item || (d.item.rarity !== 'legendary' && !d.item.setId)) return;
  const color = d.item.setId ? SET_COLOR : d.color;
  ctx.save();
  ctx.translate(d.x, d.y + 7);
  ctx.scale(1, 0.5);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = now * 0.8 + (i * Math.PI) / 4;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.lineTo(Math.cos(a) * (38 + (i % 2) * 10), Math.sin(a) * (38 + (i % 2) * 10));
    ctx.stroke();
  }
  const wave = (now * 0.9) % 1;
  for (const [radius, alpha] of [[22, 0.9], [22 + wave * 30, 1 - wave]]) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Disegnate sopra a tutto, così il bottino migliore non si perde nella mischia
export function drawDropBadges(ctx, drops, now) {
  ctx.font = '800 11px Rubik, sans-serif';
  ctx.textAlign = 'center';
  for (const d of drops) {
    if (!d.item || (d.item.rarity !== 'legendary' && !d.item.setId)) continue;
    const text = d.item.setId ? '◆ SET ◆' : '★ LEGGENDARIO ★';
    const color = d.item.setId ? SET_COLOR : d.color;
    const w = ctx.measureText(text).width + 14;
    const y = d.y - 34 + Math.sin(now * 3 + d.x) * 2;
    ctx.fillStyle = 'rgba(8, 12, 22, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(d.x - w / 2, y - 12, w, 17, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(text, d.x, y + 1);
  }
}

// Taglio della gemma: luce sulla faccia in alto a sinistra, ombra su quella in basso a destra
function drawFacets(ctx, x, y) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.moveTo(x, y - 7);
  ctx.lineTo(x, y);
  ctx.lineTo(x - 6, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 6, y);
  ctx.closePath();
  ctx.fill();
}

export function drawDrops(ctx, drops, now) {
  for (const d of drops) {
    drawBeam(ctx, d, now);
    drawJackpot(ctx, d, now);
    const bob = Math.sin(now * 5 + d.x) * 3;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 9, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - 9 + bob);
    ctx.lineTo(d.x + 8, d.y + bob);
    ctx.lineTo(d.x, d.y + 9 + bob);
    ctx.lineTo(d.x - 8, d.y + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (d.item) drawFacets(ctx, d.x, d.y + bob);
  }
}

export function drawCombatEffects(ctx, game) {
  ctx.save();
  ctx.lineCap = 'round';
  // Chi ha un archetipo si disegna in SkillVfxRenderer
  for (const s of game.slashes) {
    if (s.vfx) continue;
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha * 0.85 * allyAlpha(s);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 12 * alpha + 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius * 0.82, s.angle - s.arc / 2, s.angle + s.arc / 2);
    ctx.stroke();
  }
  for (const r of game.rings) {
    if (r.vfx || isConsecrateRing(r, game.areas) || isParryRing(r, game.rings)) continue;
    const p = 1 - r.life / r.maxLife;
    ctx.globalAlpha = (1 - p) * allyAlpha(r);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 9 * (1 - p) + 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius * (0.25 + p * 0.8), 0, Math.PI * 2);
    ctx.stroke();
  }
  // Catena, Scarica e fulmini dei talenti: una saetta ramificata per salto, bianca solo al contatto
  const { reducedFx } = getSettings();
  for (const l of game.lightnings) {
    const a = allyAlpha(l);
    if (!a) continue;
    const k = Math.max(0, l.life / l.maxLife);
    bolt(ctx, l.x1, l.y1, l.x2, l.y2, hash(l.x1, l.y1, l.x2, l.y2), {
      color: '#818cf8', width: 5 + 6 * k, branches: a >= 1 ? 3 : 1, alpha: a * Math.min(1, k * 1.6), own: a >= 1 && l.maxLife - l.life < 0.13, reduced: reducedFx,
    });
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}
