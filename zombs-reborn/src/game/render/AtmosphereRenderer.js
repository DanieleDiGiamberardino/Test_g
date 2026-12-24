import { WORLD_SIZE } from '../../data/config.js';

export function drawAmbientWeather(ctx, weatherMotes, chId, w, h, now) {
  ctx.save();
  for (let i = 0; i < weatherMotes.length; i++) {
    const m = weatherMotes[i];
    let px, py;

    if (chId === 1) {
      px = ((m.x * w + now * 16 * m.speed + Math.sin(now + m.phase) * 18) % w + w) % w;
      py = ((m.y * h + Math.cos(now * 0.8 + m.phase) * 22) % h + h) % h;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath();
      ctx.arc(px, py, m.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else if (chId === 2) {
      px = ((m.x * w + now * 130 * m.speed) % w + w) % w;
      py = ((m.y * h + now * 18 * m.speed) % h + h) % h;
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 10 * m.speed, py + 1.5);
      ctx.stroke();
    } else if (chId === 3) {
      px = ((m.x * w + Math.sin(now * 1.4 + m.phase) * 24 + now * 18) % w + w) % w;
      py = ((m.y * h + now * 52 * m.speed) % h + h) % h;
      ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, m.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      px = ((m.x * w + Math.sin(now * 2 + m.phase) * 20) % w + w) % w;
      py = ((m.y * h - now * 42 * m.speed) % h + h) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.45)' : 'rgba(192, 132, 252, 0.45)';
      ctx.beginPath();
      ctx.arc(px, py, m.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawVignette(ctx, w, h, nightAlpha) {
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, `rgba(2, 6, 23, ${0.24 + nightAlpha * 0.22})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export function renderNightLighting(renderer, game, camX, camY, now) {
  const lctx = renderer.lightCtx;
  const w = renderer.lightCanvas.width;
  const h = renderer.lightCanvas.height;

  lctx.clearRect(0, 0, w, h);
  lctx.fillStyle = `rgba(6, 11, 24, ${game.nightAlpha})`;
  lctx.fillRect(0, 0, w, h);

  lctx.globalCompositeOperation = 'destination-out';

  const cutLight = (wx, wy, radius) => {
    const sx = wx - camX;
    const sy = wy - camY;
    if (sx + radius < 0 || sx - radius > w || sy + radius < 0 || sy - radius > h) return;

    const grad = lctx.createRadialGradient(sx, sy, radius * 0.12, sx, sy, radius);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.65, 'rgba(0,0,0,0.65)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = grad;
    lctx.beginPath();
    lctx.arc(sx, sy, radius, 0, Math.PI * 2);
    lctx.fill();
  };

  cutLight(game.player.x, game.player.y, 200);

  const flicker = Math.sin(now * 12) * 8;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.stats.lightRadius > 0) cutLight(b.cx, b.cy, b.stats.lightRadius + flicker);
  }
  for (let i = 0; i < game.projectiles.length; i++) {
    const pr = game.projectiles[i];
    cutLight(pr.x, pr.y, pr.splash > 0 ? 110 : 70);
  }
  for (let i = 0; i < game.enemyProjectiles.length; i++) {
    const ep = game.enemyProjectiles[i];
    cutLight(ep.x, ep.y, 65);
  }
  for (let i = 0; i < game.explosions.length; i++) {
    const ex = game.explosions[i];
    cutLight(ex.x, ex.y, ex.radius * 2.1);
  }

  lctx.globalCompositeOperation = 'source-over';
  renderer.ctx.drawImage(renderer.lightCanvas, 0, 0);

  const ctx = renderer.ctx;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const addGlow = (wx, wy, radius, rgba) => {
    const sx = wx - camX;
    const sy = wy - camY;
    if (sx + radius < 0 || sx - radius > w || sy + radius < 0 || sy - radius > h) return;
    const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, radius);
    grad.addColorStop(0, rgba);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const gAlpha = game.nightAlpha * 0.24;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.id === 'torch' || b.id === 'stash') {
      addGlow(b.cx, b.cy, b.stats.lightRadius * 0.75 + flicker, `rgba(251, 146, 60, ${gAlpha})`);
    } else if (b.id === 'frost') {
      addGlow(b.cx, b.cy, 125, `rgba(56, 189, 248, ${gAlpha * 0.9})`);
    }
  }
  for (let i = 0; i < game.zombies.length; i++) {
    const z = game.zombies[i];
    if (z.def.isBoss) addGlow(z.x, z.y, 130, `rgba(192, 132, 252, ${gAlpha * 1.15})`);
  }
  for (let i = 0; i < game.explosions.length; i++) {
    const ex = game.explosions[i];
    addGlow(ex.x, ex.y, ex.radius * 1.4, `rgba(251, 146, 60, ${gAlpha * 1.6})`);
  }
  ctx.restore();
}

export function rebuildMinimapCache(renderer, game) {
  if (!renderer.minimapCanvas) return;
  const mw = renderer.minimapCanvas.width;
  const mh = renderer.minimapCanvas.height;
  if (renderer.minimapBgCanvas.width !== mw || renderer.minimapBgCanvas.height !== mh) {
    renderer.minimapBgCanvas.width = mw;
    renderer.minimapBgCanvas.height = mh;
  }

  const bctx = renderer.minimapBgCtx;
  const scale = mw / WORLD_SIZE;
  bctx.fillStyle = game.isNight ? renderer.theme.minimapNight : renderer.theme.minimapDay;
  bctx.fillRect(0, 0, mw, mh);

  for (let i = 0; i < game.nodes.length; i++) {
    const n = game.nodes[i];
    bctx.fillStyle = n.type === 'tree' ? renderer.theme.treeStroke : renderer.theme.stoneOuter;
    bctx.fillRect(n.x * scale - 1, n.y * scale - 1, 2.5, 2.5);
  }

  renderer.minimapDirty = false;
  renderer.minimapLastNight = game.isNight;
}

export function renderMinimap(renderer, game, camX, camY, viewW, viewH) {
  const mctx = renderer.minimapCtx;
  if (!mctx) return;

  if (renderer.minimapDirty || renderer.minimapLastNight !== game.isNight) {
    rebuildMinimapCache(renderer, game);
  }

  const mw = renderer.minimapCanvas.width;
  const scale = mw / WORLD_SIZE;

  mctx.drawImage(renderer.minimapBgCanvas, 0, 0);

  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.id === 'stash') {
      mctx.fillStyle = '#facc15';
      mctx.fillRect(
        b.x * scale - 1,
        b.y * scale - 1,
        Math.max(5, b.w * scale + 2),
        Math.max(5, b.h * scale + 2)
      );
    } else {
      mctx.fillStyle = b.stats.turret ? '#38bdf8' : b.id === 'mine' ? '#eab308' : '#cbd5e1';
      mctx.fillRect(b.x * scale, b.y * scale, Math.max(2.5, b.w * scale), Math.max(2.5, b.h * scale));
    }
  }

  for (let i = 0; i < game.zombies.length; i++) {
    const z = game.zombies[i];
    mctx.fillStyle = z.def.isBoss ? '#c084fc' : z.def.id === 'bomber' ? '#fb923c' : '#ef4444';
    mctx.beginPath();
    mctx.arc(z.x * scale, z.y * scale, z.def.isBoss ? 4.5 : z.def.id === 'brute' ? 2.6 : 1.8, 0, Math.PI * 2);
    mctx.fill();
  }

  const stash = game.getStash();
  if (stash && game.waveAngles && game.waveAngles.length > 0) {
    const pulse = 0.55 + Math.sin(performance.now() * 0.008) * 0.45;
    const isBossWave = game.dayNumber % 5 === 0;
    for (let i = 0; i < game.waveAngles.length; i++) {
      const ang = game.waveAngles[i];
      const fx = Math.max(8, Math.min(mw - 8, (stash.cx + Math.cos(ang) * 760) * scale));
      const fy = Math.max(8, Math.min(mw - 8, (stash.cy + Math.sin(ang) * 760) * scale));
      mctx.save();
      mctx.globalAlpha = pulse;
      mctx.fillStyle = isBossWave && i === 0 ? '#e879f9' : '#ef4444';
      mctx.beginPath();
      mctx.arc(fx, fy, isBossWave && i === 0 ? 5.2 : 4, 0, Math.PI * 2);
      mctx.fill();
      mctx.restore();
    }
  }

  mctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  mctx.lineWidth = 1;
  mctx.strokeRect(camX * scale, camY * scale, viewW * scale, viewH * scale);

  mctx.fillStyle = '#ffffff';
  mctx.strokeStyle = '#0f172a';
  mctx.lineWidth = 1.5;
  mctx.beginPath();
  mctx.arc(game.player.x * scale, game.player.y * scale, 3.2, 0, Math.PI * 2);
  mctx.fill();
  mctx.stroke();
}