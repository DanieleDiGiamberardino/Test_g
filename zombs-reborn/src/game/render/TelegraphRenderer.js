// Preavvisi, pozze, dardi e segni dei minion. Solo lettura, nessun shadowBlur
import { mobTop } from './MobSprite.js';

let stripes = null;

// Strisce diagonali 16×16 delle pozze persistenti, disegnate una volta sola
function stripePattern(ctx) {
  if (stripes) return stripes;
  const tile = document.createElement('canvas');
  tile.width = 16;
  tile.height = 16;
  const t = tile.getContext('2d');
  t.strokeStyle = 'rgba(163, 230, 53, 0.55)';
  t.lineWidth = 5;
  t.beginPath();
  for (const o of [-16, 0, 16]) {
    t.moveTo(o, 16);
    t.lineTo(o + 16, 0);
  }
  t.stroke();
  stripes = ctx.createPattern(tile, 'repeat');
  return stripes;
}

// Traccia la forma; `k` (0..1) è la parte già riempita
export function traceShape(ctx, t, k = 1) {
  ctx.beginPath();
  if (t.shape === 'circle') ctx.arc(t.x, t.y, t.radius * k, 0, Math.PI * 2);
  else if (t.shape === 'donut') {
    ctx.arc(t.x, t.y, t.inner + (t.radius - t.inner) * k, 0, Math.PI * 2);
    ctx.arc(t.x, t.y, t.inner, 0, Math.PI * 2, true);
  } else if (t.shape === 'cone') {
    const a = Math.atan2(t.uy, t.ux);
    ctx.moveTo(t.x, t.y);
    ctx.arc(t.x, t.y, t.radius * k, a - t.arc / 2, a + t.arc / 2);
    ctx.closePath();
  } else {
    const w = t.width / 2;
    const at = (u, v) => [t.x + t.ux * u - t.uy * v, t.y + t.uy * u + t.ux * v];
    ctx.moveTo(...at(0, -w));
    ctx.lineTo(...at(t.length * k, -w));
    ctx.lineTo(...at(t.length * k, w));
    ctx.lineTo(...at(0, w));
    ctx.closePath();
  }
}

export function drawShape(ctx, t, progress) {
  ctx.fillStyle = t.color;
  ctx.globalAlpha = 0.14;
  traceShape(ctx, t);
  ctx.fill();
  ctx.globalAlpha = 0.3;
  traceShape(ctx, t, progress);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = t.color;
  ctx.lineWidth = 2.5;
  traceShape(ctx, t);
  ctx.stroke();
}

// Solo il bordo, ridisegnato sopra gli effetti delle skill: il pericolo si legge sempre
export function drawOutline(ctx, t, color = t.color) {
  ctx.globalAlpha = 1;
  for (const [width, style] of [[5, 'rgba(20, 20, 28, 0.55)'], [2.5, color]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    traceShape(ctx, t);
    ctx.stroke();
  }
}

export function drawDungeonOutlines(ctx, dungeon) {
  for (const t of dungeon.telegraphs) {
    if (t.shape === 'none') continue;
    for (const o of t.soak ? t.towers : [t]) drawOutline(ctx, o, t.color);
  }
}

// Pozze persistenti, di spedizione e di mondo aperto
export function drawPools(ctx, pools) {
  for (const p of pools) {
    // Il riempimento a strisce si ritira con la durata
    ctx.fillStyle = 'rgba(63, 98, 18, 0.25)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = stripePattern(ctx);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * Math.max(0.15, p.time / p.duration), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawDungeonTelegraphs(ctx, game) {
  const d = game.dungeon;
  drawPools(ctx, d.pools);
  for (const t of d.telegraphs) {
    if (t.shape === 'none') continue;
    const progress = Math.max(0, Math.min(1, 1 - t.time / t.windup));
    if (!t.soak) drawShape(ctx, t, progress);
    else for (const tower of t.towers) drawShape(ctx, { ...tower, color: t.color }, progress);
  }
}

export function drawHostileShots(ctx, shots) {
  for (const s of shots) {
    ctx.fillStyle = s.color;
    ctx.strokeStyle = '#ecfeff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

const GLYPHS = { sniper: '◎', shielder: '⛨', detonator: '✸', hazard_placer: '☣' };

function castBar(ctx, m, now) {
  const t = m.cast;
  const w = Math.max(44, m.radius * 2.4);
  const x = m.x - w / 2;
  const y = m.y + m.radius + 8;
  ctx.fillStyle = 'rgba(3, 3, 8, 0.8)';
  ctx.fillRect(x, y, w, 7);
  // Lampeggia solo ciò che si può interrompere
  ctx.fillStyle = !t.interruptible ? t.color : Math.floor(now * 8) % 2 ? '#fef08a' : '#f97316';
  ctx.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, 1 - t.time / t.windup), 5);
  if (!t.interruptible) return;
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡', x - 8, y + 9);
}

export function drawDungeonMarks(ctx, game, now) {
  ctx.textAlign = 'center';
  for (const m of game.mobs) {
    if (m.dead) continue;
    const { def } = m;
    if (def.aura) {
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(m.x, m.y, def.aura.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (def.archetype) {
      ctx.fillStyle = def.accent;
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(GLYPHS[def.archetype], m.x, mobTop(m) - 28);
    }
    if (m.broken > 0) {
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('✦ ✦ ✦', m.x, mobTop(m) - 46);
    }
    if (m.cast) castBar(ctx, m, now);
  }
}
