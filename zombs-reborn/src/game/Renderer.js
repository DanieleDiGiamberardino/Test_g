import { WORLD_SIZE, TILE_SIZE, TIERS, SHOP_ITEMS, DAY_DURATION } from '../data/config.js';
import { RNG } from '../core/RNG.js';

export const DEFAULT_MAP_THEME = {
  ground: '#4e8a4c',
  grid: 'rgba(0, 0, 0, 0.055)',
  border: 'rgba(15, 23, 42, 0.65)',
  minimapDay: '#2e5932',
  minimapNight: '#13241c',
  treeOuter: '#2e6b34',
  treeInner: '#3c8543',
  treeStroke: '#143317',
  stoneOuter: '#788496',
  stoneInner: '#94a3b8',
  stoneStroke: '#2b3340',
};

export class Renderer {
  constructor(canvas, minimapCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');

    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = WORLD_SIZE;
    this.terrainCanvas.height = WORLD_SIZE;
    this.terrainCtx = this.terrainCanvas.getContext('2d');
    this.terrainDirty = true;

    this.minimapBgCanvas = document.createElement('canvas');
    this.minimapBgCtx = this.minimapBgCanvas.getContext('2d');
    this.minimapDirty = true;
    this.minimapLastNight = null;

    // Lightweight screen-space ambient weather motes
    this.weatherMotes = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 1.5 + Math.random() * 2.5,
      speed: 0.4 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
    }));

    this.theme = { ...DEFAULT_MAP_THEME };
    this.resize();
  }

  setTheme(theme) {
    this.theme = { ...DEFAULT_MAP_THEME, ...theme };
    this.invalidateWorldCache();
  }

  invalidateWorldCache() {
    this.terrainDirty = true;
    this.minimapDirty = true;
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.lightCanvas.width = window.innerWidth;
    this.lightCanvas.height = window.innerHeight;
  }

  rebuildTerrainCache(game) {
    const tctx = this.terrainCtx;
    const chId = game.getCurrentChapter().id;
    const rng = new RNG((game.worldSeed ^ (chId * 0x45d9f3b)) >>> 0);

    tctx.fillStyle = this.theme.ground;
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

    // 2. Biome-specific micro details (baked once, zero runtime cost)
    if (chId === 1) {
      // Grass blades + tiny wildflowers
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
      // Desert wind ripples & dry cracks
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
      // Ice sheen streaks & snow pebbles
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
      // Obsidian volcanic fissures with faint purple/ember glow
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
    tctx.strokeStyle = this.theme.grid;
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
    tctx.strokeStyle = this.theme.border;
    tctx.lineWidth = 14;
    tctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);

    this.terrainDirty = false;
  }

  rebuildMinimapCache(game) {
    if (!this.minimapCanvas) return;
    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    if (this.minimapBgCanvas.width !== mw || this.minimapBgCanvas.height !== mh) {
      this.minimapBgCanvas.width = mw;
      this.minimapBgCanvas.height = mh;
    }

    const bctx = this.minimapBgCtx;
    const scale = mw / WORLD_SIZE;
    bctx.fillStyle = game.isNight ? this.theme.minimapNight : this.theme.minimapDay;
    bctx.fillRect(0, 0, mw, mh);

    for (let i = 0; i < game.nodes.length; i++) {
      const n = game.nodes[i];
      bctx.fillStyle = n.type === 'tree' ? this.theme.treeStroke : this.theme.stoneOuter;
      bctx.fillRect(n.x * scale - 1, n.y * scale - 1, 2.5, 2.5);
    }

    this.minimapDirty = false;
    this.minimapLastNight = game.isNight;
  }

render(game) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const now = performance.now() * 0.001;

    // Screen-shake offset
    const shake = game.shake || 0;
    const shakeX = shake > 0.2 ? (Math.random() - 0.5) * shake : 0;
    const shakeY = shake > 0.2 ? (Math.random() - 0.5) * shake : 0;

    const camX = game.camera.x - w / 2 + shakeX;
    const camY = game.camera.y - h / 2 + shakeY;

    if (this.terrainDirty) this.rebuildTerrainCache(game);

    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    // Blit only the visible slice of cached terrain
    const sx = Math.max(0, Math.floor(camX));
    const sy = Math.max(0, Math.floor(camY));
    const ex = Math.min(WORLD_SIZE, Math.ceil(camX + w));
    const ey = Math.min(WORLD_SIZE, Math.ceil(camY + h));
    if (ex > sx && ey > sy) {
      ctx.drawImage(this.terrainCanvas, sx, sy, ex - sx, ey - sy, sx, sy, ex - sx, ey - sy);
    }

    // Ground decals (ichor splatters & explosion scorches)
    if (game.decals && game.decals.length > 0) {
      this.drawDecals(ctx, game.decals, camX, camY, w, h);
    }

    this.drawSelectedRange(ctx, game.selectedEntity);

    // Traps (ground layer), then solid buildings
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (b.def.isTrap && this.inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        this.drawBuilding(ctx, b, game.selectedEntity === b, now, game.isNight);
      }
    }
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (!b.def.isTrap && this.inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        this.drawBuilding(ctx, b, game.selectedEntity === b, now, game.isNight);
      }
    }

    const preview = game.getPlacementPreview();
    if (preview) this.drawPlacementPreview(ctx, preview);

    for (let i = 0; i < game.nodes.length; i++) {
      const n = game.nodes[i];
      if (this.inViewCircle(n.x, n.y, n.radius + 40, camX, camY, w, h)) {
        this.drawNode(ctx, n);
      }
    }

    for (let i = 0; i < game.zombies.length; i++) {
      const z = game.zombies[i];
      if (this.inViewCircle(z.x, z.y, z.radius + 36, camX, camY, w, h)) {
        this.drawZombie(ctx, z, now);
      }
    }

    this.drawSlashes(ctx, game.slashes);
    this.drawPlayer(ctx, game);
    this.drawShockwaves(ctx, game.shockwaves);
    this.drawProjectiles(ctx, game.projectiles, game.enemyProjectiles, camX, camY, w, h);
    this.drawEffects(ctx, game.explosions, game.particles, game.floatingTexts, camX, camY, w, h);

    ctx.restore();

    // Ambient chapter weather particles
    this.drawAmbientWeather(ctx, game.getCurrentChapter().id, w, h, now);

    // Warm sunset / dawn light wash synced with the celestial dial
    if (!game.isNight && game.cycleStarted) {
      let warm = 0;
      if (game.phaseTimer < 12) {
        warm = (1 - game.phaseTimer / 12) * 0.24;
      } else if (game.dayNumber > 1 && game.phaseTimer > DAY_DURATION - 6) {
        warm = ((game.phaseTimer - (DAY_DURATION - 6)) / 6) * 0.16;
      }
      if (warm > 0.005) {
        ctx.fillStyle = `rgba(217, 95, 24, ${warm.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // Night lighting + colored additive glows
    if (game.nightAlpha > 0.01) {
      this.renderNightLighting(game, camX, camY, now);
    }

    // Perimetro sicuro dinamico (sempre leggibile anche al buio)
    ctx.save();
    ctx.translate(-camX, -camY);
    this.drawSafePerimeter(ctx, game, now);
    ctx.restore();

    this.drawVignette(ctx, w, h, game.nightAlpha);
    this.renderMinimap(game, camX, camY, w, h);
  }

  drawSafePerimeter(ctx, game, now) {
    const stash = game.getStash();
    if (!stash) return;

    const safeR = game.getBaseSafeRadius();
    const dist = Math.hypot(game.player.x - stash.cx, game.player.y - stash.cy);
    const outside = !game.isPlayerSafeInsideBase();
    const nearEdge = dist > safeR - 95;

    let stroke = 'rgba(226, 232, 240, 0.18)';
    let width = 1.5;
    if (game.isNight) {
      if (outside) {
        const pulse = 0.55 + Math.sin(now * 9) * 0.3;
        stroke = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
        width = 2.6;
      } else if (nearEdge) {
        stroke = 'rgba(251, 191, 36, 0.62)';
        width = 2.2;
      } else {
        stroke = 'rgba(148, 163, 184, 0.32)';
        width = 1.8;
      }
    }

    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -(now * 16) % 18;
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;

    ctx.beginPath();
    ctx.arc(stash.cx, stash.cy, safeR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  inViewCircle(x, y, pad, camX, camY, w, h) {
    return x + pad >= camX && x - pad <= camX + w && y + pad >= camY && y - pad <= camY + h;
  }

  inViewRect(x, y, rw, rh, camX, camY, w, h) {
    return x + rw >= camX - 40 && x <= camX + w + 40 && y + rh >= camY - 40 && y <= camY + h + 40;
  }

  drawDecals(ctx, decals, camX, camY, w, h) {
    for (let i = 0; i < decals.length; i++) {
      const d = decals[i];
      if (!this.inViewCircle(d.x, d.y, d.radius + 8, camX, camY, w, h)) continue;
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

  drawAmbientWeather(ctx, chId, w, h, now) {
    ctx.save();
    for (let i = 0; i < this.weatherMotes.length; i++) {
      const m = this.weatherMotes[i];
      let px, py;

      if (chId === 1) {
        // Soft floating pollen
        px = ((m.x * w + now * 16 * m.speed + Math.sin(now + m.phase) * 18) % w + w) % w;
        py = ((m.y * h + Math.cos(now * 0.8 + m.phase) * 22) % h + h) % h;
        ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
        ctx.beginPath();
        ctx.arc(px, py, m.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      } else if (chId === 2) {
        // Drifting desert sand streaks
        px = ((m.x * w + now * 130 * m.speed) % w + w) % w;
        py = ((m.y * h + now * 18 * m.speed) % h + h) % h;
        ctx.strokeStyle = 'rgba(254, 215, 170, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 10 * m.speed, py + 1.5);
        ctx.stroke();
      } else if (chId === 3) {
        // Falling tundra snow
        px = ((m.x * w + Math.sin(now * 1.4 + m.phase) * 24 + now * 18) % w + w) % w;
        py = ((m.y * h + now * 52 * m.speed) % h + h) % h;
        ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(px, py, m.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Rising obsidian embers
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

  drawVignette(ctx, w, h, nightAlpha) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, `rgba(2, 6, 23, ${0.24 + nightAlpha * 0.22})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  drawSelectedRange(ctx, se) {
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

  drawPlacementPreview(ctx, preview) {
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

  drawSlashes(ctx, slashes) {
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

  drawShockwaves(ctx, shockwaves) {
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

  drawProjectiles(ctx, projectiles, enemyProjectiles, camX, camY, w, h) {
    for (let i = 0; i < projectiles.length; i++) {
      const pr = projectiles[i];
      if (!this.inViewCircle(pr.x, pr.y, pr.radius + 26, camX, camY, w, h)) continue;

      const ang = Math.atan2(pr.vy, pr.vx);
      const tailLen = pr.splash > 0 ? 18 : 22;

      // Motion trail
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
        // Frost diamond shard
        ctx.beginPath();
        ctx.moveTo(pr.radius + 4, 0);
        ctx.lineTo(0, -pr.radius * 0.85);
        ctx.lineTo(-pr.radius - 3, 0);
        ctx.lineTo(0, pr.radius * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pr.splash > 0) {
        // Cannonball with fiery core
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(2, -1, pr.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Sharp bolt/arrow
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
      if (!this.inViewCircle(ep.x, ep.y, ep.radius + 18, camX, camY, w, h)) continue;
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

  drawEffects(ctx, explosions, particles, floatingTexts, camX, camY, w, h) {
    for (let i = 0; i < explosions.length; i++) {
      const ex = explosions[i];
      if (!this.inViewCircle(ex.x, ex.y, ex.radius + 10, camX, camY, w, h)) continue;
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
      if (!this.inViewCircle(pt.x, pt.y, pt.size + 4, camX, camY, w, h)) continue;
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

  drawZombie(ctx, z, now) {
    const id = z.def.id;
    const r = z.radius;
    const phase = now * (z.speed * 0.095) + (z.animSeed || 0);
    const sway = Math.sin(phase);
    const step = Math.cos(phase);
    const lunge = Math.sin((z.attackAnim || 0) * Math.PI) * (r * 0.42);
    const spitRecoil = Math.sin((z.spitAnim || 0) * Math.PI) * (r * 0.28);
    const hitSquash = z.hitFlash > 0.2 ? 0.88 : 1;

    // Ombra direzionale morbida a terra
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

    // Aura necrotica rotante del Boss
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

    // Piedi animati che spuntano leggermente sotto il corpo
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25 + step * 5, -r * 0.42, r * 0.3, r * 0.18, 0, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.25 - step * 5, r * 0.42, r * 0.3, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Braccia articolate + artigli che si protendono in avanti
    const armBase = id === 'runner' ? r * 1.15 : id === 'brute' ? r * 0.95 : r * 0.9;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const swing = sway * side * (id === 'runner' ? 6 : 3.5);
      const sx = -r * 0.12;
      const sy = side * r * 0.78;
      const ex = armBase + swing + lunge - spitRecoil;
      const ey = side * r * (id === 'brute' ? 0.85 : 0.56);

      // Avambraccio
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

      // Artigli / Pugni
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

    // Torace / Spalle (silhouette asimmetrica da mostro)
    ctx.fillStyle = coatCol;
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = z.def.isBoss ? 3.8 : 2.6;
    ctx.beginPath();
    ctx.ellipse(-r * 0.16 - spitRecoil * 0.4, 0, r * 0.72, r * (id === 'brute' ? 1.18 : 1.02), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dettagli dorsali per classe
    if (id === 'brute') {
      // Spallacci metallici chiodati
      ctx.fillStyle = '#475569';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(-r * 0.1, side * r * 0.85, r * 0.42, r * 0.34, side * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (id === 'spitter') {
      // 3 sacche bioluminescenti pulsanti sul dorso (si gonfiano prima di sputare!)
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
      // Sacca esplosiva venata di magma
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

    // Testa / Cranio (spostata leggermente in avanti rispetto alle spalle)
    const headX = r * 0.2 + lunge * 0.45 - spitRecoil * 0.6;
    const headR = id === 'brute' ? r * 0.68 : id === 'runner' ? r * 0.74 : r * 0.8;
    ctx.fillStyle = skinCol;
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = z.def.isBoss ? 3.5 : 2.6;
    ctx.beginPath();
    ctx.arc(headX, 0, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bocca aperta durante sputo o affondo
    if (z.spitAnim > 0.1 || z.attackAnim > 0.15) {
      ctx.fillStyle = id === 'spitter' ? '#a3e635' : '#450a0a';
      ctx.beginPath();
      ctx.arc(headX + headR * 0.72, 0, headR * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corna e corona del Boss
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

    // Occhi feroci leggermente inclinati + piccolo bagliore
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

    // Indicatori di stato (Rally / Gelo)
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

    // Barra HP compatta con bordo scuro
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


  drawNode(ctx, n) {
    const t = this.theme;
    const scale = 1 + Math.sin(n.wobble * Math.PI) * 0.1;
    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.scale(scale, scale);

    if (n.type === 'tree') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.beginPath();
      ctx.arc(6, 7, n.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#bbf7d0' : t.treeOuter;
      ctx.strokeStyle = t.treeStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#dcfce7' : t.treeInner;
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

      ctx.fillStyle = n.hitFlash > 0.2 ? '#f8fafc' : t.stoneOuter;
      ctx.strokeStyle = t.stoneStroke;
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

      ctx.fillStyle = n.hitFlash > 0.2 ? '#ffffff' : t.stoneInner;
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

roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  drawBuilding(ctx, b, isSelected, now, isNight = false) {
    const tier = TIERS[b.level] || TIERS[1];
    const x = b.x + 2;
    const y = b.y + 2;
    const w = b.w - 4;
    const h = b.h - 4;
    const r = b.def.size === 1 ? 5 : 8;

    // Ground drop shadow (solid buildings only)
    if (!b.def.isTrap && !(b.def.isDoor && b.isOpen)) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      this.roundedRectPath(ctx, x + 5, y + 6, w, h, r);
      ctx.fill();
    }

    ctx.save();

    // Base plate fill (Door draws its own sliding leaves)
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

      this.roundedRectPath(ctx, x, y, w, h, r);
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Top-left bevel highlight & bottom-right inner shade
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

      // Outer structural stroke
      this.roundedRectPath(ctx, x, y, w, h, r);
      ctx.strokeStyle = isSelected ? '#facc15' : '#0b0e14';
      ctx.lineWidth = isSelected ? 4 : 3;
      ctx.stroke();

      // Tier metallic inner trim & corner rivets
      if (b.level >= 2 && b.id !== 'wall' && b.id !== 'trap') {
        this.roundedRectPath(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(3, r - 3));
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

    this.drawBuildingDetails(ctx, b, tier, now, isNight);

    if (b.id === 'lumber' || b.id === 'quarry') {
      this.drawHarvesterArm(ctx, b, now, isNight);
    }

    // Visual structural cracks when damaged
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

    // Level badge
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

    // Damage HP bar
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

  drawBuildingDetails(ctx, b, tier, now, isNight) {
    if (b.id === 'stash') {
      // Fortified octagonal vault plinth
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

      // Golden inner ring & pulse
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

      // Sculpted crown emblem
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
        // Timber planks with iron nails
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
        // Cut stone masonry blocks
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
        // Armored fortress plate with cross-brace & bolts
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
      // Heavy outer door frame
      const x = b.x + 2;
      const y = b.y + 2;
      const w = b.w - 4;
      const h = b.h - 4;
      const leafCol = b.hitFlash > 0.25 ? '#fca5a5' : b.level === 1 ? '#7c3f16' : tier.trim;

      // Threshold floor plate
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

      // Sliding double leaves
      const slide = b.isOpen ? 13 : 0;
      const leafW = w / 2 - 2 - slide * 0.45;
      ctx.fillStyle = leafCol;
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 2.5;

      // Left leaf
      ctx.fillRect(x + 2, y + 4, Math.max(5, leafW), h - 8);
      ctx.strokeRect(x + 2, y + 4, Math.max(5, leafW), h - 8);
      // Right leaf
      ctx.fillRect(x + w - 2 - Math.max(5, leafW), y + 4, Math.max(5, leafW), h - 8);
      ctx.strokeRect(x + w - 2 - Math.max(5, leafW), y + 4, Math.max(5, leafW), h - 8);

      // Door posts & brass handles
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
      // Deep shaft pit
      ctx.fillStyle = '#1c140d';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Support beams
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.cx - 24, b.cy - 24);
      ctx.lineTo(b.cx + 24, b.cy + 24);
      ctx.moveTo(b.cx + 24, b.cy - 24);
      ctx.lineTo(b.cx - 24, b.cy + 24);
      ctx.stroke();

      // Rotating extractor wheel (faster at night)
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

      // Glowing gold ore core
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 12 + (isNight ? Math.sin(now * 6) * 1.4 : 0), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Small gold ingots stacked on corner
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.5;
      ctx.fillRect(b.x + b.w - 22, b.y + b.h - 17, 12, 6);
      ctx.strokeRect(b.x + b.w - 22, b.y + b.h - 17, 12, 6);
    } else if (b.id === 'lumber') {
      // Stacked cut timber logs
      ctx.fillStyle = '#5c2d0c';
      ctx.strokeStyle = '#1e120a';
      ctx.lineWidth = 2;
      for (const ly of [11, 22, b.h - 21]) {
        ctx.fillRect(b.x + 10, b.y + ly, 26, 9);
        ctx.strokeRect(b.x + 10, b.y + ly, 26, 9);
      }
      // Log end-caps
      ctx.fillStyle = '#d99a5b';
      ctx.fillRect(b.x + 33, b.y + 12, 3, 7);
      ctx.fillRect(b.x + 33, b.y + 23, 3, 7);

      // Saw housing & spinning blade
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
      // Crusher pit & rubble ring
      ctx.fillStyle = '#1e242e';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating stone crusher teeth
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
      // Iron brazier bowl
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#090807';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Animated 3-layer flame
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
      // Recessed metallic grate crossbars
      ctx.strokeStyle = '#11151c';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);
      ctx.beginPath();
      ctx.moveTo(b.cx, b.y + 6);
      ctx.lineTo(b.cx, b.y + b.h - 6);
      ctx.moveTo(b.x + 6, b.cy);
      ctx.lineTo(b.x + b.w - 6, b.cy);
      ctx.stroke();

      // 9 sharp metallic spikes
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
      // Heavy octagonal turret ring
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

      // Side quiver of bolts
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 2;
      ctx.fillRect(-14, 12, 16, 7);
      ctx.strokeRect(-14, 12, 16, 7);

      // Crossbow rail
      ctx.fillStyle = '#6b3410';
      ctx.fillRect(-18 - kick * 0.35, -4.5, 46, 9);
      ctx.strokeRect(-18 - kick * 0.35, -4.5, 46, 9);

      // Recurve bow prods
      ctx.strokeStyle = b.level >= 3 ? tier.trim : '#b45309';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4 - kick * 0.25, -26);
      ctx.quadraticCurveTo(20 - kick * 0.25, 0, 4 - kick * 0.25, 26);
      ctx.stroke();

      // Bowstring snapping with recoil
      const stringPull = b.recoil > 0.45 ? 4 : -11;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4 - kick * 0.25, -25);
      ctx.lineTo(stringPull, 0);
      ctx.lineTo(4 - kick * 0.25, 25);
      ctx.stroke();

      // Loaded bolt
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

      // Armored center cap
      ctx.fillStyle = b.level >= 3 ? tier.trim : '#94a3b8';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'cannon') {
      // Bunker turret ring
      ctx.fillStyle = '#181e28';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Stacked cannonballs on corner deck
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

      // Recoil sled rails
      ctx.fillStyle = '#334155';
      ctx.fillRect(-16, -13, 30, 4);
      ctx.fillRect(-16, 9, 30, 4);

      // Heavy iron barrel
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.6;
      ctx.fillRect(-6 - kick, -10.5, 38, 21);
      ctx.strokeRect(-6 - kick, -10.5, 38, 21);

      // Brass/Tier reinforcement bands & muzzle ring
      ctx.fillStyle = b.level >= 2 ? tier.trim : '#b45309';
      ctx.fillRect(6 - kick, -11, 5, 22);
      ctx.fillRect(27 - kick, -12.5, 7, 25);
      ctx.strokeRect(27 - kick, -12.5, 7, 25);

      // Muzzle flash on fire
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

      // Breech dome
      ctx.fillStyle = b.level >= 3 ? tier.trim : '#475569';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-4 - kick * 0.4, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'frost') {
      // Runic slate pedestal
      ctx.fillStyle = '#0c273b';
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Faint frost ring
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 21, 0, Math.PI * 2);
      ctx.stroke();

      // 3 orbiting crystal shards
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

      // Aiming frost crystal prism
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


  drawHarvesterArm(ctx, b, now, isNight) {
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

    // Mechanical arm beam
    ctx.fillStyle = b.id === 'lumber' ? '#78350f' : '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.fillRect(6, -5, reach - 6, 10);
    ctx.strokeRect(6, -5, reach - 6, 10);

    // Tool head at tip (sawblade for lumber, drill bit for quarry)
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

  drawPlayer(ctx, game) {
    const p = game.player;
    const swingOffset = Math.sin((p.swingTimer / 0.22) * Math.PI) * 0.95;
    const walkSway = Math.sin(p.walkPhase || 0) * 2.2;

    // Contact shadow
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

    // Hero eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(8, -5.5, 2.3, 0, Math.PI * 2);
    ctx.arc(8, 5.5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  renderNightLighting(game, camX, camY, now) {
    const lctx = this.lightCtx;
    const w = this.lightCanvas.width;
    const h = this.lightCanvas.height;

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
    this.ctx.drawImage(this.lightCanvas, 0, 0);

    // Additive colored glows for atmosphere
    const ctx = this.ctx;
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

  renderMinimap(game, camX, camY, viewW, viewH) {
    const mctx = this.minimapCtx;
    if (!mctx) return;

    if (this.minimapDirty || this.minimapLastNight !== game.isNight) {
      this.rebuildMinimapCache(game);
    }

    const mw = this.minimapCanvas.width;
    const scale = mw / WORLD_SIZE;

    mctx.drawImage(this.minimapBgCanvas, 0, 0);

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
    // Incoming attack front markers around stash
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
  drawSafePerimeter(ctx, game) {
    const stash = game.getStash();
    if (!stash) return;

    const safeR = game.getBaseSafeRadius();
    const dist = Math.hypot(game.player.x - stash.cx, game.player.y - stash.cy);
    const outside = !game.isPlayerSafeInsideBase();
    const nearEdge = dist > safeR - 95;

    // Di giorno è un riferimento leggero; di notte o vicino al bordo diventa ben leggibile
    let stroke = 'rgba(226, 232, 240, 0.16)';
    let width = 1.5;
    if (game.isNight) {
      if (outside) {
        const pulse = 0.55 + Math.sin(performance.now() * 0.01) * 0.3;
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
    ctx.lineDashOffset = -(performance.now() * 0.015) % 18;
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;

    // Perimetro dinamico principale della base
    ctx.beginPath();
    ctx.arc(stash.cx, stash.cy, safeR, 0, Math.PI * 2);
    ctx.stroke();

    // Eventuali torce piazzate oltre il perimetro principale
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
}