import { WORLD_SIZE, TILE_SIZE, TIERS, SHOP_ITEMS } from '../data/config.js';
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

    // Night lighting + colored additive glows
    if (game.nightAlpha > 0.01) {
      this.renderNightLighting(game, camX, camY, now);
    }

    this.drawVignette(ctx, w, h, game.nightAlpha);
    this.renderMinimap(game, camX, camY, w, h);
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
    const phase = now * (z.speed * 0.085) + (z.animSeed || 0);
    const sway = Math.sin(phase);
    const bob = Math.abs(sway) * 1.4;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(z.x + 3, z.y + 6, z.radius * 0.95, z.radius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(z.x, z.y);
    ctx.rotate(z.angle + sway * 0.08);

    let bodyCol = z.def.color;
    if (z.def.id === 'bomber') {
      bodyCol = Math.sin(now * 14) > 0.1 ? '#ef4444' : '#b91c1c';
    }
    if (z.hitFlash > 0.25) bodyCol = '#ffffff';
    const handCol = z.hitFlash > 0.25 ? '#ffffff' : z.def.handColor;

    // Boss pulsing dark aura
    if (z.def.isBoss) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius + 8 + Math.sin(now * 5) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated reaching hands
    ctx.fillStyle = handCol;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = z.def.isBoss ? 4 : 2.8;
    const reach = z.def.id === 'runner' ? 0.98 : 0.85;
    for (const side of [-1, 1]) {
      const armOffset = sway * side * 3.5;
      ctx.beginPath();
      ctx.arc(z.radius * reach + armOffset, side * z.radius * 0.62, z.radius * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Class-specific shoulders / torso silhouette
    if (z.def.id === 'brute' || z.def.isBoss) {
      ctx.fillStyle = z.def.isBoss ? '#3b0764' : '#334155';
      ctx.beginPath();
      ctx.ellipse(-2, 0, z.radius * 0.82, z.radius * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Main body/head
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(bob * 0.5, 0, z.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Class-specific details
    if (z.def.id === 'bomber') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-2, 0, 6.5 + Math.sin(now * 18) * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(-2, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.def.id === 'spitter') {
      // Toxic acid sacs on shoulders
      ctx.fillStyle = '#a3e635';
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-6, -8, 5.5, 0, Math.PI * 2);
      ctx.arc(-6, 8, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (z.def.isBoss) {
      // Crown + horns
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -15);
      ctx.lineTo(10, -8);
      ctx.lineTo(2, 0);
      ctx.lineTo(10, 8);
      ctx.lineTo(-12, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing eyes facing movement direction
    const eyeCol =
      z.def.isBoss ? '#f472b6'
      : z.def.id === 'spitter' ? '#bef264'
      : z.def.id === 'runner' || z.def.id === 'bomber' ? '#fde047'
      : '#fca5a5';
    ctx.fillStyle = eyeCol;
    const eyeX = z.radius * 0.46;
    const eyeY = z.radius * 0.3;
    const eyeR = z.def.isBoss ? 3.5 : 2.1;
    ctx.beginPath();
    ctx.arc(eyeX, -eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Frost ring
    if (z.slowTimer > 0) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    if (z.hp < z.maxHp && !z.def.isBoss) {
      const bw = z.radius * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw, 5);
      ctx.fillStyle = z.slowTimer > 0 ? '#38bdf8' : '#ef4444';
      ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw * Math.max(0, z.hp / z.maxHp), 5);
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
  }

  drawBuilding(ctx, b, isSelected, now, isNight = false) {
    const tier = TIERS[b.level] || TIERS[1];

    // Drop shadow for solid buildings
    if (!b.def.isTrap) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(b.x + 6, b.y + 7, b.w - 4, b.h - 4);
    }

    ctx.save();
    if (b.def.isDoor && b.isOpen) ctx.globalAlpha = 0.38;

    let fillCol = b.def.color;
    if (b.id === 'wall' || b.id === 'door') {
      fillCol = b.level === 1 ? b.def.color : tier.trim;
    }
    if (b.hitFlash > 0.25) fillCol = '#fca5a5';

    ctx.fillStyle = fillCol;
    ctx.strokeStyle = isSelected ? '#facc15' : tier.border;
    ctx.lineWidth = isSelected ? 5 : 4;
    ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);

    if (b.level >= 2 && b.id !== 'wall' && b.id !== 'door' && b.id !== 'trap') {
      ctx.strokeStyle = tier.trim;
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);
    }

    this.drawBuildingDetails(ctx, b, tier, now);
    if (b.id === 'lumber' || b.id === 'quarry') {
      this.drawHarvesterArm(ctx, b, now, isNight);
    }
    ctx.restore();

    if (b.level > 1 || b.id === 'stash') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = tier.badge;
      ctx.lineWidth = 1.5;
      ctx.fillRect(b.x + 4, b.y + 4, 21, 15);
      ctx.strokeRect(b.x + 4, b.y + 4, 21, 15);
      ctx.fillStyle = tier.badge;
      ctx.font = 'bold 10px Rubik, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`L${b.level}`, b.x + 14.5, b.y + 15);
      ctx.restore();
    }

    if (b.hp < b.maxHp) {
      const pct = Math.max(0, b.hp / b.maxHp);
      const pad = 6;
      const bw = b.w - pad * 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(b.x + pad - 1, b.y + b.h - 11, bw + 2, 7);
      ctx.fillStyle = pct > 0.55 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444';
      ctx.fillRect(b.x + pad, b.y + b.h - 10, bw * pct, 5);
    }
  }

  drawBuildingDetails(ctx, b, tier, now) {
    if (b.id === 'stash') {
      ctx.fillStyle = b.level >= 5 ? tier.trim : '#fef08a';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(b.cx - 12, b.cy + 7);
      ctx.lineTo(b.cx - 10, b.cy - 8);
      ctx.lineTo(b.cx - 3, b.cy - 1);
      ctx.lineTo(b.cx, b.cy - 11);
      ctx.lineTo(b.cx + 3, b.cy - 1);
      ctx.lineTo(b.cx + 10, b.cy - 8);
      ctx.lineTo(b.cx + 12, b.cy + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (b.id === 'mine') {
      ctx.fillStyle = '#713f12';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(now * (0.7 + b.level * 0.2));
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillRect(-5, -22, 10, 9);
        ctx.strokeRect(-5, -22, 10, 9);
      }
      ctx.restore();

      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 12 + Math.sin(now * 4) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(b.cx - 3, b.cy - 3, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'lumber') {
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(b.x + 10, b.y + 12, 26, 12);
      ctx.strokeRect(b.x + 10, b.y + 12, 26, 12);
      ctx.fillRect(b.x + 10, b.y + b.h - 24, 26, 12);
      ctx.strokeRect(b.x + 10, b.y + b.h - 24, 26, 12);

      ctx.save();
      ctx.translate(b.cx + 12, b.cy);
      ctx.rotate(now * (3.2 + b.level * 0.5));
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 18 : 13;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.id === 'quarry') {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(-now * (1.8 + b.level * 0.35));
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(7, -5);
        ctx.lineTo(-7, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (b.id === 'torch') {
      const flick = Math.sin(now * 16 + b.uid) * 1.8;
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 11 + flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.level >= 5 ? tier.trim : '#fef08a';
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 6 + flick * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'wall') {
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      const pts = [
        [b.x + 8, b.y + 8],
        [b.x + b.w - 8, b.y + 8],
        [b.x + 8, b.y + b.h - 8],
        [b.x + b.w - 8, b.y + b.h - 8],
      ];
      for (const [rx, ry] of pts) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (b.id === 'door') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.cx, b.y + 5);
      ctx.lineTo(b.cx, b.y + b.h - 5);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(b.cx - 7, b.cy, 3, 0, Math.PI * 2);
      ctx.arc(b.cx + 7, b.cy, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'trap') {
      ctx.fillStyle = b.level >= 3 ? tier.trim : '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      const spikes = [
        [b.cx - 10, b.cy - 10],
        [b.cx + 10, b.cy - 10],
        [b.cx - 10, b.cy + 10],
        [b.cx + 10, b.cy + 10],
        [b.cx, b.cy],
      ];
      for (const [sx, sy] of spikes) {
        ctx.beginPath();
        ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (b.id === 'arrow') {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 5;

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-16 - kick * 0.4, -4, 42, 8);
      ctx.strokeRect(-16 - kick * 0.4, -4, 42, 8);

      ctx.strokeStyle = b.level >= 3 ? tier.trim : '#b45309';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2 - kick * 0.3, -24);
      ctx.quadraticCurveTo(18 - kick * 0.3, 0, 2 - kick * 0.3, 24);
      ctx.stroke();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2 - kick * 0.3, -23);
      ctx.lineTo(-10 - kick, 0);
      ctx.lineTo(2 - kick * 0.3, 23);
      ctx.stroke();

      if (b.recoil < 0.5) {
        const boltCol = b.level >= 5 ? tier.trim : '#fef08a';
        ctx.strokeStyle = boltCol;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(27, 0);
        ctx.stroke();

        ctx.fillStyle = boltCol;
        ctx.beginPath();
        ctx.moveTo(32, 0);
        ctx.lineTo(22, -5);
        ctx.lineTo(22, 5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = b.level >= 3 ? tier.trim : '#cbd5e1';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'cannon') {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 8;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.fillRect(-4 - kick, -10, 36, 20);
      ctx.strokeRect(-4 - kick, -10, 36, 20);

      ctx.fillStyle = b.level >= 2 ? tier.trim : '#64748b';
      ctx.fillRect(26 - kick, -12, 7, 24);
      ctx.strokeRect(26 - kick, -12, 7, 24);

      if (b.recoil > 0.65) {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(38 - kick, 0, 10 * b.recoil, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(36 - kick, 0, 5 * b.recoil, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = b.level >= 3 ? tier.trim : '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-2 - kick * 0.4, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'frost') {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 4;

      ctx.fillStyle = '#082f49';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(30 - kick, 0);
      ctx.lineTo(4 - kick, -13);
      ctx.lineTo(-14 - kick, 0);
      ctx.lineTo(4 - kick, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(2 - kick, 0, 6 + Math.sin(now * 6) * 1.2, 0, Math.PI * 2);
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
}