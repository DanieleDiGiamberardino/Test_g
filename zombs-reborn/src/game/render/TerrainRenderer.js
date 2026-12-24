import { WORLD_SIZE, TILE_SIZE } from '../../data/config.js';
import { RNG } from '../../core/RNG.js';
import { inViewCircle } from './renderUtils.js';

export function rebuildTerrainCache(renderer, game) {
  const tctx = renderer.terrainCtx;
  const chId = game.getCurrentChapter().id;
  const rng = new RNG((game.worldSeed ^ (chId * 0x45d9f3b)) >>> 0);

  tctx.fillStyle = renderer.theme.ground;
  tctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);

  // 1. Large organic ground tonal patches
  const patchColors =
    chId === 1
      ? ['rgba(30, 82, 36, 0.16)', 'rgba(134, 210, 102, 0.12)']
      : chId === 2
        ? ['rgba(120, 53, 15, 0.16)', 'rgba(253, 210, 138, 0.14)']
        : chId === 3
          ? ['rgba(224, 242, 254, 0.22)', 'rgba(56, 98, 128, 0.16)']
          : ['rgba(15, 10, 26, 0.28)', 'rgba(126, 34, 206, 0.14)'];

  for (let i = 0; i < 160; i++) {
    const px = rng.next() * WORLD_SIZE;
    const py = rng.next() * WORLD_SIZE;
    const rx = 50 + rng.next() * 140;
    const ry = 35 + rng.next() * 110;
    const rot = rng.next() * Math.PI;
    tctx.fillStyle = patchColors[i % 2];
    tctx.beginPath();
    tctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
    tctx.fill();
  }

  // 2. Biome-specific micro details
  if (chId === 1) {
    tctx.lineWidth = 2;
    tctx.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const gx = 40 + rng.next() * (WORLD_SIZE - 80);
      const gy = 40 + rng.next() * (WORLD_SIZE - 80);
      tctx.strokeStyle = i % 3 === 0 ? 'rgba(22, 65, 28, 0.35)' : 'rgba(110, 190, 92, 0.35)';
      tctx.beginPath();
      tctx.moveTo(gx, gy);
      tctx.lineTo(gx - 3, gy - 7);
      tctx.moveTo(gx + 3, gy);
      tctx.lineTo(gx + 6, gy - 6);
      tctx.stroke();

      if (i % 9 === 0) {
        tctx.fillStyle = i % 18 === 0 ? '#fef08a' : '#f8fafc';
        tctx.beginPath();
        tctx.arc(gx + 2, gy - 2, 2.2, 0, Math.PI * 2);
        tctx.fill();
      }
    }
  } else if (chId === 2) {
    tctx.strokeStyle = 'rgba(92, 45, 16, 0.22)';
    tctx.lineWidth = 2;
    for (let i = 0; i < 180; i++) {
      const x = 60 + rng.next() * (WORLD_SIZE - 120);
      const y = 60 + rng.next() * (WORLD_SIZE - 120);
      const len = 28 + rng.next() * 52;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.quadraticCurveTo(x + len * 0.5, y - 6, x + len, y + 2);
      tctx.stroke();
    }
    for (let i = 0; i < 160; i++) {
      tctx.fillStyle = i % 2 === 0 ? 'rgba(124, 45, 18, 0.35)' : 'rgba(254, 215, 170, 0.32)';
      tctx.beginPath();
      tctx.arc(rng.next() * WORLD_SIZE, rng.next() * WORLD_SIZE, 2 + rng.next() * 3.5, 0, Math.PI * 2);
      tctx.fill();
    }
  } else if (chId === 3) {
    tctx.strokeStyle = 'rgba(240, 249, 255, 0.35)';
    tctx.lineWidth = 2;
    for (let i = 0; i < 170; i++) {
      const x = 40 + rng.next() * (WORLD_SIZE - 80);
      const y = 40 + rng.next() * (WORLD_SIZE - 80);
      const len = 18 + rng.next() * 36;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.lineTo(x + len, y - len * 0.45);
      tctx.stroke();
    }
  } else {
    for (let i = 0; i < 110; i++) {
      const x = 60 + rng.next() * (WORLD_SIZE - 120);
      const y = 60 + rng.next() * (WORLD_SIZE - 120);
      const a = rng.next() * Math.PI * 2;
      const len = 24 + rng.next() * 44;
      tctx.strokeStyle = i % 4 === 0 ? 'rgba(192, 132, 252, 0.28)' : 'rgba(15, 10, 25, 0.45)';
      tctx.lineWidth = i % 4 === 0 ? 2.5 : 2;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.lineTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 + 5);
      tctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      tctx.stroke();
    }
  }

  // 3. Subtle construction grid
  tctx.strokeStyle = renderer.theme.grid;
  tctx.lineWidth = 1;
  tctx.beginPath();
  for (let x = 0; x <= WORLD_SIZE; x += TILE_SIZE) {
    tctx.moveTo(x, 0);
    tctx.lineTo(x, WORLD_SIZE);
  }
  for (let y = 0; y <= WORLD_SIZE; y += TILE_SIZE) {
    tctx.moveTo(0, y);
    tctx.lineTo(WORLD_SIZE, y);
  }
  tctx.stroke();

  // 4. World border
  tctx.strokeStyle = renderer.theme.border;
  tctx.lineWidth = 14;
  tctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);

  renderer.terrainDirty = false;
}

export function drawDecals(ctx, decals, camX, camY, w, h) {
  for (let i = 0; i < decals.length; i++) {
    const d = decals[i];
    if (!inViewCircle(d.x, d.y, d.radius + 8, camX, camY, w, h)) continue;
    const alpha = Math.min(1, d.life / 2.5);
    ctx.save();
    ctx.globalAlpha = alpha * (d.type === 'scorch' ? 0.42 : 0.34);
    ctx.fillStyle = d.type === 'scorch' ? '#0f172a' : d.type === 'boss' ? '#7e22ce' : '#365314';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.fill();
    if (d.type !== 'scorch') {
      ctx.beginPath();
      ctx.arc(d.x + d.radius * 0.65, d.y - d.radius * 0.35, d.radius * 0.42, 0, Math.PI * 2);
      ctx.arc(d.x - d.radius * 0.5, d.y + d.radius * 0.55, d.radius * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawNode(ctx, n, theme) {
  const scale = 1 + Math.sin(n.wobble * Math.PI) * 0.1;
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.scale(scale, scale);

  if (n.type === 'tree') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.arc(6, 7, n.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = n.hitFlash > 0.2 ? '#bbf7d0' : theme.treeOuter;
    ctx.strokeStyle = theme.treeStroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = n.hitFlash > 0.2 ? '#dcfce7' : theme.treeInner;
    ctx.beginPath();
    ctx.arc(-4, -4, n.radius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(-8, -8, n.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.arc(5, 6, n.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = n.hitFlash > 0.2 ? '#f8fafc' : theme.stoneOuter;
    ctx.strokeStyle = theme.stoneStroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = n.seed + (i / 7) * Math.PI * 2;
      const r = n.radius * (i % 2 === 0 ? 1 : 0.86);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = n.hitFlash > 0.2 ? '#ffffff' : theme.stoneInner;
    ctx.beginPath();
    ctx.arc(-5, -5, n.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (n.maxAmount && n.amount < n.maxAmount) {
    const bw = Math.max(28, n.radius * 1.35);
    const bx = n.x - bw / 2;
    const by = n.y - n.radius - 11;
    const pct = Math.max(0, n.amount / n.maxAmount);
    ctx.fillStyle = '#090807';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = n.type === 'tree' ? '#d98c36' : '#cbd5e1';
    ctx.fillRect(bx, by, bw * pct, 4);
  }
}

export function drawSafePerimeter(ctx, game, now) {
  const stash = game.getStash();
  if (!stash) return;

  const safeR = game.getBaseSafeRadius();
  const dist = Math.hypot(game.player.x - stash.cx, game.player.y - stash.cy);
  const outside = !game.isPlayerSafeInsideBase();
  const nearEdge = dist > safeR - 95;

  let stroke = 'rgba(226, 232, 240, 0.16)';
  let width = 1.5;
  if (game.isNight) {
    if (outside) {
      const pulse = 0.55 + Math.sin(now * 10) * 0.3;
      stroke = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
      width = 2.6;
    } else if (nearEdge) {
      stroke = 'rgba(251, 191, 36, 0.58)';
      width = 2.2;
    } else {
      stroke = 'rgba(148, 163, 184, 0.28)';
      width = 1.8;
    }
  }

  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -(now * 15) % 18;
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;

  ctx.beginPath();
  ctx.arc(stash.cx, stash.cy, safeR, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (!b.stats.lightRadius) continue;
    const bd = Math.hypot(b.cx - stash.cx, b.cy - stash.cy);
    if (bd + b.stats.lightRadius <= safeR + 12) continue;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.stats.lightRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}