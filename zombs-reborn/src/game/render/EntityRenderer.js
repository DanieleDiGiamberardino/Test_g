import { SHOP_ITEMS } from '../../data/config.js';
import { inViewCircle } from './renderUtils.js';

export function drawSlashes(ctx, slashes) {
  for (let i = 0; i < slashes.length; i++) {
    const sl = slashes[i];
    const alpha = Math.max(0, sl.life / sl.maxLife);
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = 12 * alpha + 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, sl.radius * 0.86, -1.05, 1.05);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4 * alpha;
    ctx.beginPath();
    ctx.arc(0, 0, sl.radius * 0.9, -0.85, 0.85);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawShockwaves(ctx, shockwaves) {
  for (let i = 0; i < shockwaves.length; i++) {
    const sw = shockwaves[i];
    const p = 1 - sw.life / sw.maxLife;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8 * (1 - p) + 2;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius * (0.2 + p * 0.85), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawProjectiles(ctx, projectiles, enemyProjectiles, camX, camY, w, h) {
  for (let i = 0; i < projectiles.length; i++) {
    const pr = projectiles[i];
    if (!inViewCircle(pr.x, pr.y, pr.radius + 26, camX, camY, w, h)) continue;

    const ang = Math.atan2(pr.vy, pr.vx);
    const tailLen = pr.splash > 0 ? 18 : 22;

    ctx.save();
    ctx.strokeStyle = pr.slow > 0 ? 'rgba(125, 211, 252, 0.55)' : pr.splash > 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = pr.radius * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pr.x, pr.y);
    ctx.lineTo(pr.x - Math.cos(ang) * tailLen, pr.y - Math.sin(ang) * tailLen);
    ctx.stroke();

    ctx.translate(pr.x, pr.y);
    ctx.rotate(ang);
    ctx.fillStyle = pr.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;

    if (pr.slow > 0) {
      ctx.beginPath();
      ctx.moveTo(pr.radius + 4, 0);
      ctx.lineTo(0, -pr.radius * 0.85);
      ctx.lineTo(-pr.radius - 3, 0);
      ctx.lineTo(0, pr.radius * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pr.splash > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(2, -1, pr.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pr.radius + 5, 0);
      ctx.lineTo(-pr.radius - 3, -pr.radius * 0.65);
      ctx.lineTo(-pr.radius + 1, 0);
      ctx.lineTo(-pr.radius - 3, pr.radius * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  for (let i = 0; i < enemyProjectiles.length; i++) {
    const ep = enemyProjectiles[i];
    if (!inViewCircle(ep.x, ep.y, ep.radius + 18, camX, camY, w, h)) continue;
    const ang = Math.atan2(ep.vy, ep.vx);

    ctx.strokeStyle = 'rgba(163, 230, 53, 0.45)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ep.x, ep.y);
    ctx.lineTo(ep.x - Math.cos(ang) * 14, ep.y - Math.sin(ang) * 14);
    ctx.stroke();

    ctx.fillStyle = '#a3e635';
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawEffects(ctx, explosions, particles, floatingTexts, camX, camY, w, h) {
  for (let i = 0; i < explosions.length; i++) {
    const ex = explosions[i];
    if (!inViewCircle(ex.x, ex.y, ex.radius + 10, camX, camY, w, h)) continue;
    const p = 1 - ex.life / ex.maxLife;
    const rad = ex.radius * (0.35 + p * 0.7);
    ctx.globalAlpha = (1 - p) * 0.75;
    ctx.fillStyle = ex.color || '#fb923c';
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4 * (1 - p) + 1;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, rad * 0.92, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    if (!inViewCircle(pt.x, pt.y, pt.size + 4, camX, camY, w, h)) continue;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.font = '800 13px Rubik, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < floatingTexts.length; i++) {
    const ft = floatingTexts[i];
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
}

export function drawZombie(ctx, z, now) {
  const id = z.def.id;
  const r = z.radius;
  const phase = now * (z.speed * 0.095) + (z.animSeed || 0);
  const sway = Math.sin(phase);
  const step = Math.cos(phase);
  const lunge = Math.sin((z.attackAnim || 0) * Math.PI) * (r * 0.42);
  const spitRecoil = Math.sin((z.spitAnim || 0) * Math.PI) * (r * 0.28);
  const hitSquash = z.hitFlash > 0.2 ? 0.88 : 1;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(z.x + 4, z.y + 7, r * 1.12, r * 0.78, z.angle, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(z.x, z.y);
  ctx.rotate(z.angle + sway * (id === 'runner' ? 0.14 : 0.08));
  ctx.scale(hitSquash, 2 - hitSquash);

  const flash = z.hitFlash > 0.25;
  let skinCol = flash ? '#ffffff' : z.def.color;
  let coatCol = flash ? '#f8fafc' : '#1e293b';
  let clawCol = flash ? '#ffffff' : z.def.handColor;

  if (id === 'walker') coatCol = flash ? '#f8fafc' : '#2c363f';
  else if (id === 'runner') coatCol = flash ? '#f8fafc' : '#3f1d2e';
  else if (id === 'spitter') coatCol = flash ? '#f8fafc' : '#2e1045';
  else if (id === 'brute') coatCol = flash ? '#f8fafc' : '#1f2937';
  else if (id === 'bomber') {
    const pulseFast = z.fused ? now * 26 : now * 12;
    skinCol = flash ? '#ffffff' : Math.sin(pulseFast) > 0 ? '#ef4444' : '#991b1b';
    coatCol = flash ? '#f8fafc' : '#3b0d0c';
  } else if (z.def.isBoss) {
    coatCol = flash ? '#f8fafc' : '#240046';
  }

  if (z.def.isBoss) {
    ctx.save();
    ctx.rotate(now * 1.4);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 10 + Math.sin(now * 5) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(-r * 0.25 + step * 5, -r * 0.42, r * 0.3, r * 0.18, 0, 0, Math.PI * 2);
  ctx.ellipse(-r * 0.25 - step * 5, r * 0.42, r * 0.3, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  const armBase = id === 'runner' ? r * 1.15 : id === 'brute' ? r * 0.95 : r * 0.9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const swing = sway * side * (id === 'runner' ? 6 : 3.5);
    const sx = -r * 0.12;
    const sy = side * r * 0.78;
    const ex = armBase + swing + lunge - spitRecoil;
    const ey = side * r * (id === 'brute' ? 0.85 : 0.56);

    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = id === 'brute' || z.def.isBoss ? 11 : 7.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = clawCol;
    ctx.lineWidth = id === 'brute' || z.def.isBoss ? 6.5 : 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    if (id === 'brute' || z.def.isBoss) {
      ctx.fillStyle = z.def.isBoss ? '#c084fc' : '#64748b';
      ctx.strokeStyle = '#090d14';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ex + 2, ey, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = id === 'spitter' ? '#a3e635' : '#e2e8f0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ex + 1, ey - 2);
      ctx.lineTo(ex + 6, ey - 3.5);
      ctx.moveTo(ex + 1, ey + 2);
      ctx.lineTo(ex + 6, ey + 3.5);
      ctx.stroke();
    }
  }

  ctx.fillStyle = coatCol;
  ctx.strokeStyle = '#090d14';
  ctx.lineWidth = z.def.isBoss ? 3.8 : 2.6;
  ctx.beginPath();
  ctx.ellipse(-r * 0.16 - spitRecoil * 0.4, 0, r * 0.72, r * (id === 'brute' ? 1.18 : 1.02), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (id === 'brute') {
    ctx.fillStyle = '#475569';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, side * r * 0.85, r * 0.42, r * 0.34, side * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'spitter') {
    const charge = z.spitCooldown > 0 ? Math.max(0.65, 1 - z.spitCooldown / (z.def.attackRate || 2)) : 1.15;
    const sacPulse = 1 + Math.sin(now * 10 + (z.animSeed || 0)) * 0.14;
    const sacs = [
      [-r * 0.38, -r * 0.56, r * 0.34 * charge * sacPulse],
      [-r * 0.38,  r * 0.56, r * 0.34 * charge * sacPulse],
      [-r * 0.62,  0,        r * 0.28 * charge * sacPulse],
    ];
    for (const [bx, by, br] of sacs) {
      ctx.fillStyle = '#bef264';
      ctx.strokeStyle = '#1a2e05';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx - spitRecoil * 0.5, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath();
      ctx.arc(bx - spitRecoil * 0.5 + 1.5, by - 1.5, br * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'bomber') {
    const glow = 0.65 + Math.sin(now * (z.fused ? 28 : 12)) * 0.35;
    ctx.fillStyle = `rgba(251, 146, 60, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-r * 0.3, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-r * 0.3, 0, r * 0.32 * glow, 0, Math.PI * 2);
    ctx.fill();
  }

  const headX = r * 0.2 + lunge * 0.45 - spitRecoil * 0.6;
  const headR = id === 'brute' ? r * 0.68 : id === 'runner' ? r * 0.74 : r * 0.8;
  ctx.fillStyle = skinCol;
  ctx.strokeStyle = '#090d14';
  ctx.lineWidth = z.def.isBoss ? 3.5 : 2.6;
  ctx.beginPath();
  ctx.arc(headX, 0, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (z.spitAnim > 0.1 || z.attackAnim > 0.15) {
    ctx.fillStyle = id === 'spitter' ? '#a3e635' : '#450a0a';
    ctx.beginPath();
    ctx.arc(headX + headR * 0.72, 0, headR * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  if (z.def.isBoss) {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(headX - 4, side * headR * 0.7);
      ctx.quadraticCurveTo(headX + 10, side * (headR + 12), headX + 20, side * (headR + 4));
      ctx.lineTo(headX + 6, side * headR * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  const eyeCol =
    z.def.isBoss ? '#f472b6'
    : id === 'spitter' ? '#d9f99d'
    : id === 'runner' || id === 'bomber' ? '#fde047'
    : '#f87171';
  ctx.fillStyle = eyeCol;
  const eyeX = headX + headR * 0.44;
  const eyeY = headR * 0.36;
  const eyeR = z.def.isBoss ? 3.6 : 2.3;
  ctx.beginPath();
  ctx.ellipse(eyeX, -eyeY, eyeR * 1.25, eyeR * 0.85, -0.35, 0, Math.PI * 2);
  ctx.ellipse(eyeX,  eyeY, eyeR * 1.25, eyeR * 0.85,  0.35, 0, Math.PI * 2);
  ctx.fill();

  if (z.rallyTimer > 0) {
    ctx.strokeStyle = 'rgba(217, 70, 239, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (z.slowTimer > 0) {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 3.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  if (z.hp < z.maxHp && !z.def.isBoss) {
    const bw = Math.max(26, r * 2.1);
    const bx = z.x - bw / 2;
    const by = z.y - r - 13;
    ctx.fillStyle = '#090d14';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = z.slowTimer > 0 ? '#38bdf8' : '#ef4444';
    ctx.fillRect(bx, by, bw * Math.max(0, z.hp / z.maxHp), 4);
  }
}

export function drawPlayer(ctx, game) {
  const p = game.player;
  const swingOffset = Math.sin((p.swingTimer / 0.22) * Math.PI) * 0.95;
  const walkSway = Math.sin(p.walkPhase || 0) * 2.2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 6, p.radius, p.radius * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  if (game.activeWeapon === 'bow' && game.gear.bow > 0) {
    const bowCol = SHOP_ITEMS.bow.levels[game.gear.bow - 1].color;
    ctx.save();
    ctx.strokeStyle = bowCol;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -18);
    ctx.quadraticCurveTo(30, 0, 14, 18);
    ctx.stroke();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, -17);
    ctx.lineTo(10 - swingOffset * 5, 0);
    ctx.lineTo(14, 17);
    ctx.stroke();
    ctx.restore();
  } else if (game.activeWeapon === 'sword' && game.gear.sword > 0) {
    const swCol = SHOP_ITEMS.sword.levels[game.gear.sword - 1].color;
    ctx.save();
    ctx.rotate(-0.65 + swingOffset * 1.45);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.fillRect(10, 11, 10, 5);
    ctx.strokeRect(10, 11, 10, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 5, 4, 17);
    ctx.strokeRect(18, 5, 4, 17);
    ctx.fillStyle = swCol;
    ctx.beginPath();
    ctx.moveTo(22, 10);
    ctx.lineTo(48, 13.5);
    ctx.lineTo(22, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    const pickCol = SHOP_ITEMS.pickaxe.levels[game.gear.pickaxe - 1].color;
    ctx.save();
    ctx.rotate(-0.45 + swingOffset);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.fillRect(10, 10, 26, 5);
    ctx.strokeRect(10, 10, 26, 5);
    ctx.fillStyle = pickCol;
    ctx.fillRect(30, 1, 6, 22);
    ctx.strokeRect(30, 1, 6, 22);
    ctx.restore();
  }

  ctx.fillStyle = p.hitFlash > 0.2 ? '#fca5a5' : '#fcd34d';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3.5;

  ctx.beginPath();
  ctx.arc(14 + walkSway, -15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const rx = 14 - walkSway + Math.cos(swingOffset) * 4;
  const ry = 15 - Math.sin(swingOffset) * 6;
  ctx.beginPath();
  ctx.arc(rx, ry, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = p.hitFlash > 0.2 ? '#ef4444' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (game.gear.armor > 0) {
    ctx.strokeStyle = SHOP_ITEMS.armor.levels[game.gear.armor - 1].color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius - 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(8, -5.5, 2.3, 0, Math.PI * 2);
  ctx.arc(8, 5.5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}