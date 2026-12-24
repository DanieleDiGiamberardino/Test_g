export function drawTelegraphs(ctx, mobs) {
  for (const m of mobs) {
    if (m.dead || !(m.slamWindup > 0)) continue;
    const { radius, windup } = m.def.slam;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(m.x, m.y, radius * (1 - m.slamWindup / windup), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawDrops(ctx, drops, now) {
  for (const d of drops) {
    const bob = Math.sin(now * 5 + d.x) * 3;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 9, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (d.kind === 'quest') {
      ctx.arc(d.x, d.y + bob, 6, 0, Math.PI * 2);
    } else {
      ctx.moveTo(d.x, d.y - 9 + bob);
      ctx.lineTo(d.x + 8, d.y + bob);
      ctx.lineTo(d.x, d.y + 9 + bob);
      ctx.lineTo(d.x - 8, d.y + bob);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
  }
}

export function drawCombatEffects(ctx, game) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const s of game.slashes) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 12 * alpha + 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius * 0.82, s.angle - s.arc / 2, s.angle + s.arc / 2);
    ctx.stroke();
  }
  for (const r of game.rings) {
    const p = 1 - r.life / r.maxLife;
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 9 * (1 - p) + 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius * (0.25 + p * 0.8), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3;
  for (const l of game.lightnings) {
    ctx.globalAlpha = Math.max(0, l.life / l.maxLife);
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo((l.x1 + l.x2) / 2 + 9, (l.y1 + l.y2) / 2 - 9);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();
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

export function drawFloatingTexts(ctx, texts) {
  ctx.font = '800 14px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#0f172a';
  for (const t of texts) {
    ctx.globalAlpha = Math.min(1, t.life / 0.35);
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
