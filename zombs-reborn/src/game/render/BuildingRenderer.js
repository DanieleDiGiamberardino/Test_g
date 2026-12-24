import { TIERS } from '../../data/config.js';
import { roundedRectPath } from './renderUtils.js';

export function drawSelectedRange(ctx, se) {
  if (!se) return;
  const rad = se.stats.turret ? se.stats.turret.range : se.stats.lightRadius;
  if (rad <= 0) return;

  ctx.fillStyle = se.stats.turret ? 'rgba(56, 189, 248, 0.1)' : 'rgba(250, 204, 21, 0.08)';
  ctx.strokeStyle = se.stats.turret ? 'rgba(56, 189, 248, 0.6)' : 'rgba(250, 204, 21, 0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(se.cx, se.cy, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawPlacementPreview(ctx, preview) {
  if (preview.def.turret) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(preview.cx, preview.cy, preview.def.turret.range, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (preview.def.harvestRange) {
    ctx.fillStyle = preview.valid ? 'rgba(74, 222, 128, 0.12)' : 'rgba(239, 68, 68, 0.12)';
    ctx.strokeStyle = preview.valid ? 'rgba(74, 222, 128, 0.65)' : 'rgba(239, 68, 68, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(preview.cx, preview.cy, preview.def.harvestRange, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = preview.valid ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.4)';
  ctx.strokeStyle = preview.valid ? '#22c55e' : '#ef4444';
  ctx.lineWidth = 3;
  ctx.fillRect(preview.x, preview.y, preview.w, preview.h);
  ctx.strokeRect(preview.x, preview.y, preview.w, preview.h);
}

export function drawBuilding(ctx, b, isSelected, now, isNight = false) {
  const tier = TIERS[b.level] || TIERS[1];
  const x = b.x + 2;
  const y = b.y + 2;
  const w = b.w - 4;
  const h = b.h - 4;
  const r = b.def.size === 1 ? 5 : 8;

  if (!b.def.isTrap && !(b.def.isDoor && b.isOpen)) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    roundedRectPath(ctx, x + 5, y + 6, w, h, r);
    ctx.fill();
  }

  ctx.save();

  if (!b.def.isDoor) {
    let fillCol = b.def.color;
    if (b.id === 'wall') {
      fillCol = b.level === 1 ? '#8a4b1f' : b.level === 2 ? '#6b7280' : tier.trim;
    } else if (b.id === 'trap') {
      fillCol = '#2a2f38';
    } else if (b.id === 'arrow' || b.id === 'cannon' || b.id === 'frost') {
      fillCol = b.id === 'frost' ? '#133a52' : '#2f3745';
    }
    if (b.hitFlash > 0.25) fillCol = '#fca5a5';

    roundedRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = fillCol;
    ctx.fill();

    if (!b.def.isTrap) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(x, y, w, 4);
      ctx.fillRect(x, y, 4, h);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(x, y + h - 5, w, 5);
      ctx.fillRect(x + w - 4, y, 4, h);
      ctx.restore();
    }

    roundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = isSelected ? '#facc15' : '#0b0e14';
    ctx.lineWidth = isSelected ? 4 : 3;
    ctx.stroke();

    if (b.level >= 2 && b.id !== 'wall' && b.id !== 'trap') {
      roundedRectPath(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(3, r - 3));
      ctx.strokeStyle = tier.trim;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    if (b.level >= 3 && b.def.size >= 2) {
      ctx.fillStyle = b.level >= 5 ? tier.badge : '#cbd5e1';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 1.4;
      const off = 8;
      const corners = [
        [x + off, y + off],
        [x + w - off, y + off],
        [x + off, y + h - off],
        [x + w - off, y + h - off],
      ];
      for (const [rx, ry] of corners) {
        ctx.beginPath();
        ctx.arc(rx, ry, b.level >= 5 ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  drawBuildingDetails(ctx, b, tier, now, isNight);

  if (b.id === 'lumber' || b.id === 'quarry') {
    drawHarvesterArm(ctx, b, now, isNight);
  }

  const hpRatio = b.hp / b.maxHp;
  if (hpRatio < 0.65 && !b.def.isTrap) {
    ctx.strokeStyle = hpRatio < 0.35 ? 'rgba(9, 8, 7, 0.85)' : 'rgba(9, 8, 7, 0.55)';
    ctx.lineWidth = hpRatio < 0.35 ? 2.4 : 1.7;
    ctx.beginPath();
    ctx.moveTo(b.cx - w * 0.28, b.cy - h * 0.24);
    ctx.lineTo(b.cx - w * 0.06, b.cy - h * 0.04);
    ctx.lineTo(b.cx - w * 0.16, b.cy + h * 0.22);
    if (hpRatio < 0.35) {
      ctx.moveTo(b.cx + w * 0.26, b.cy - h * 0.18);
      ctx.lineTo(b.cx + w * 0.04, b.cy + h * 0.04);
      ctx.lineTo(b.cx + w * 0.2, b.cy + h * 0.28);
    }
    ctx.stroke();
  }

  ctx.restore();

  if (b.level > 1 || b.id === 'stash') {
    ctx.save();
    ctx.fillStyle = '#11100e';
    ctx.strokeStyle = tier.badge;
    ctx.lineWidth = 1.5;
    ctx.fillRect(b.x + 4, b.y + 4, 21, 14);
    ctx.strokeRect(b.x + 4, b.y + 4, 21, 14);
    ctx.fillStyle = tier.badge;
    ctx.font = '900 9.5px Rubik, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`L${b.level}`, b.x + 14.5, b.y + 14.5);
    ctx.restore();
  }

  if (b.hp < b.maxHp) {
    const pct = Math.max(0, hpRatio);
    const pad = 6;
    const bw = b.w - pad * 2;
    ctx.fillStyle = '#090807';
    ctx.fillRect(b.x + pad - 1, b.y + b.h - 11, bw + 2, 7);
    ctx.fillStyle = pct > 0.55 ? '#3ca352' : pct > 0.25 ? '#eab308' : '#dc2626';
    ctx.fillRect(b.x + pad, b.y + b.h - 10, bw * pct, 5);
  }
}

function drawBuildingDetails(ctx, b, tier, now, isNight) {
  if (b.id === 'stash') {
    ctx.fillStyle = '#26211c';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = b.cx + Math.cos(a) * 34;
      const py = b.cy + Math.sin(a) * 34;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const pulse = 1 + Math.sin(now * 3.5) * 0.04;
    ctx.fillStyle = b.level >= 5 ? tier.trim : '#facc15';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 23 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#1e160d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(b.cx - 12, b.cy + 8);
    ctx.lineTo(b.cx - 11, b.cy - 7);
    ctx.lineTo(b.cx - 4, b.cy - 1);
    ctx.lineTo(b.cx, b.cy - 11);
    ctx.lineTo(b.cx + 4, b.cy - 1);
    ctx.lineTo(b.cx + 11, b.cy - 7);
    ctx.lineTo(b.cx + 12, b.cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (b.id === 'wall') {
    if (b.level === 1) {
      ctx.strokeStyle = 'rgba(28, 15, 6, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 4, b.y + 16);
      ctx.lineTo(b.x + b.w - 4, b.y + 16);
      ctx.moveTo(b.x + 4, b.y + 32);
      ctx.lineTo(b.x + b.w - 4, b.y + 32);
      ctx.stroke();
      ctx.fillStyle = '#1f1610';
      for (const [nx, ny] of [[10, 10], [38, 10], [10, 38], [38, 38]]) {
        ctx.beginPath();
        ctx.arc(b.x + nx, b.y + ny, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (b.level === 2) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 4, b.cy);
      ctx.lineTo(b.x + b.w - 4, b.cy);
      ctx.moveTo(b.cx, b.y + 4);
      ctx.lineTo(b.cx, b.cy);
      ctx.moveTo(b.x + 15, b.cy);
      ctx.lineTo(b.x + 15, b.y + b.h - 4);
      ctx.moveTo(b.x + 33, b.cy);
      ctx.lineTo(b.x + 33, b.y + b.h - 4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(9, 13, 22, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x + 9, b.y + 9, b.w - 18, b.h - 18);
      ctx.beginPath();
      ctx.moveTo(b.x + 10, b.y + 10);
      ctx.lineTo(b.x + b.w - 10, b.y + b.h - 10);
      ctx.moveTo(b.x + b.w - 10, b.y + 10);
      ctx.lineTo(b.x + 10, b.y + b.h - 10);
      ctx.stroke();

      ctx.fillStyle = b.level >= 5 ? tier.badge : '#1e293b';
      for (const [rx, ry] of [[8, 8], [40, 8], [8, 40], [40, 40]]) {
        ctx.beginPath();
        ctx.arc(b.x + rx, b.y + ry, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (b.id === 'door') {
    const x = b.x + 2;
    const y = b.y + 2;
    const w = b.w - 4;
    const h = b.h - 4;
    const leafCol = b.hitFlash > 0.25 ? '#fca5a5' : b.level === 1 ? '#7c3f16' : tier.trim;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    const slide = b.isOpen ? 13 : 0;
    const leafW = w / 2 - 2 - slide * 0.45;
    ctx.fillStyle = leafCol;
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 2.5;

    ctx.fillRect(x + 2, y + 4, Math.max(5, leafW), h - 8);
    ctx.strokeRect(x + 2, y + 4, Math.max(5, leafW), h - 8);
    ctx.fillRect(x + w - 2 - Math.max(5, leafW), y + 4, Math.max(5, leafW), h - 8);
    ctx.strokeRect(x + w - 2 - Math.max(5, leafW), y + 4, Math.max(5, leafW), h - 8);

    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x, y, 5, h);
    ctx.fillRect(x + w - 5, y, 5, h);
    if (!b.isOpen) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(b.cx - 5, b.cy, 2.6, 0, Math.PI * 2);
      ctx.arc(b.cx + 5, b.cy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.id === 'mine') {
    ctx.fillStyle = '#1c140d';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(b.cx - 24, b.cy - 24);
    ctx.lineTo(b.cx + 24, b.cy + 24);
    ctx.moveTo(b.cx + 24, b.cy - 24);
    ctx.lineTo(b.cx - 24, b.cy + 24);
    ctx.stroke();

    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(now * (isNight ? 2.2 + b.level * 0.25 : 0.45));
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-4.5, -22, 9, 10);
      ctx.strokeRect(-4.5, -22, 9, 10);
    }
    ctx.restore();

    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 12 + (isNight ? Math.sin(now * 6) * 1.4 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.5;
    ctx.fillRect(b.x + b.w - 22, b.y + b.h - 17, 12, 6);
    ctx.strokeRect(b.x + b.w - 22, b.y + b.h - 17, 12, 6);
  } else if (b.id === 'lumber') {
    ctx.fillStyle = '#5c2d0c';
    ctx.strokeStyle = '#1e120a';
    ctx.lineWidth = 2;
    for (const ly of [11, 22, b.h - 21]) {
      ctx.fillRect(b.x + 10, b.y + ly, 26, 9);
      ctx.strokeRect(b.x + 10, b.y + ly, 26, 9);
    }
    ctx.fillStyle = '#d99a5b';
    ctx.fillRect(b.x + 33, b.y + 12, 3, 7);
    ctx.fillRect(b.x + 33, b.y + 23, 3, 7);

    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(b.cx + 12, b.cy, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(b.cx + 12, b.cy);
    ctx.rotate(now * (isNight ? 6.5 + b.level * 0.6 : 1.4));
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 17 : 12;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (b.id === 'quarry') {
    ctx.fillStyle = '#1e242e';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(-now * (isNight ? 3.8 + b.level * 0.4 : 0.9));
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.lineTo(7, -6);
      ctx.lineTo(-7, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (b.id === 'torch') {
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#090807';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const flick = Math.sin(now * 16 + b.uid) * 1.8;
    const sway = Math.cos(now * 11 + b.uid) * 1.4;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(b.cx + sway * 0.5, b.cy, 11 + flick, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(b.cx + sway, b.cy - 1, 7.5 + flick * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = b.level >= 5 ? tier.badge : '#fef08a';
    ctx.beginPath();
    ctx.arc(b.cx + sway * 0.6, b.cy - 1.5, 4.2 + flick * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.id === 'trap') {
    ctx.strokeStyle = '#11151c';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);
    ctx.beginPath();
    ctx.moveTo(b.cx, b.y + 6);
    ctx.lineTo(b.cx, b.y + b.h - 6);
    ctx.moveTo(b.x + 6, b.cy);
    ctx.lineTo(b.x + b.w - 6, b.cy);
    ctx.stroke();

    const tipCol = b.level >= 3 ? tier.trim : '#e2e8f0';
    const offsets = [-12, 0, 12];
    for (const ox of offsets) {
      for (const oy of offsets) {
        const sx = b.cx + ox;
        const sy = b.cy + oy;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx, sy, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = tipCol;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 3.6);
        ctx.lineTo(sx + 3.4, sy + 2.8);
        ctx.lineTo(sx - 3.4, sy + 2.8);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (b.id === 'arrow') {
    ctx.fillStyle = '#1c222d';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(b.angle);
    const kick = b.recoil * 6;

    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 2;
    ctx.fillRect(-14, 12, 16, 7);
    ctx.strokeRect(-14, 12, 16, 7);

    ctx.fillStyle = '#6b3410';
    ctx.fillRect(-18 - kick * 0.35, -4.5, 46, 9);
    ctx.strokeRect(-18 - kick * 0.35, -4.5, 46, 9);

    ctx.strokeStyle = b.level >= 3 ? tier.trim : '#b45309';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4 - kick * 0.25, -26);
    ctx.quadraticCurveTo(20 - kick * 0.25, 0, 4 - kick * 0.25, 26);
    ctx.stroke();

    const stringPull = b.recoil > 0.45 ? 4 : -11;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4 - kick * 0.25, -25);
    ctx.lineTo(stringPull, 0);
    ctx.lineTo(4 - kick * 0.25, 25);
    ctx.stroke();

    if (b.recoil < 0.45) {
      const boltCol = b.level >= 5 ? tier.badge : '#fef08a';
      ctx.strokeStyle = boltCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(29, 0);
      ctx.stroke();
      ctx.fillStyle = boltCol;
      ctx.beginPath();
      ctx.moveTo(35, 0);
      ctx.lineTo(24, -5);
      ctx.lineTo(24, 5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = b.level >= 3 ? tier.trim : '#94a3b8';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (b.id === 'cannon') {
    ctx.fillStyle = '#181e28';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    for (const [bx, by] of [[12, 12], [19, 12], [15.5, 18]]) {
      ctx.beginPath();
      ctx.arc(b.x + bx, b.y + b.h - by, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(b.angle);
    const kick = b.recoil * 9;

    ctx.fillStyle = '#334155';
    ctx.fillRect(-16, -13, 30, 4);
    ctx.fillRect(-16, 9, 30, 4);

    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.fillRect(-6 - kick, -10.5, 38, 21);
    ctx.strokeRect(-6 - kick, -10.5, 38, 21);

    ctx.fillStyle = b.level >= 2 ? tier.trim : '#b45309';
    ctx.fillRect(6 - kick, -11, 5, 22);
    ctx.fillRect(27 - kick, -12.5, 7, 25);
    ctx.strokeRect(27 - kick, -12.5, 7, 25);

    if (b.recoil > 0.6) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(40 - kick, 0, 12 * b.recoil, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(38 - kick, 0, 6 * b.recoil, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = b.level >= 3 ? tier.trim : '#475569';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-4 - kick * 0.4, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (b.id === 'frost') {
    ctx.fillStyle = '#0c273b';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, 21, 0, Math.PI * 2);
    ctx.stroke();

    const orbitSpd = now * (2.2 + b.recoil * 4);
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const oa = orbitSpd + (i * Math.PI * 2) / 3;
      const ox = b.cx + Math.cos(oa) * 20;
      const oy = b.cy + Math.sin(oa) * 20;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(b.angle);
    const kick = b.recoil * 5;

    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0b0e14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(31 - kick, 0);
    ctx.lineTo(4 - kick, -13);
    ctx.lineTo(-15 - kick, 0);
    ctx.lineTo(4 - kick, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(2 - kick, 0, 5.5 + Math.sin(now * 6) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHarvesterArm(ctx, b, now, isNight) {
  if (!b.targetNode) return;
  const dx = b.targetNode.x - b.cx;
  const dy = b.targetNode.y - b.cy;
  const dist = Math.hypot(dx, dy);
  const maxReach = Math.max(24, dist - b.targetNode.radius * 0.78);
  const thrust = Math.sin((b.harvestSwing || 0) * Math.PI);
  const reach = isNight ? maxReach * (0.62 + thrust * 0.38) : Math.min(34, maxReach * 0.45);

  ctx.save();
  ctx.translate(b.cx, b.cy);
  ctx.rotate(Math.atan2(dy, dx));

  ctx.fillStyle = b.id === 'lumber' ? '#78350f' : '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.fillRect(6, -5, reach - 6, 10);
  ctx.strokeRect(6, -5, reach - 6, 10);

  ctx.translate(reach, 0);
  if (b.id === 'lumber') {
    ctx.rotate(now * (isNight ? 12 : 1.5));
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? 12 : 8;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const vib = isNight ? Math.sin(now * 45) * 1.5 : 0;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(14 + vib, 0);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}