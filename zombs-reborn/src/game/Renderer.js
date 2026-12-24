import { WORLD_SIZE, DAY_DURATION } from '../data/config.js';
import { DEFAULT_MAP_THEME, inViewCircle, inViewRect } from './render/renderUtils.js';
import { rebuildTerrainCache, drawDecals, drawNode, drawSafePerimeter } from './render/TerrainRenderer.js';
import { drawSelectedRange, drawPlacementPreview, drawBuilding } from './render/BuildingRenderer.js';
import { drawZombie, drawPlayer, drawSlashes, drawShockwaves, drawProjectiles, drawEffects } from './render/EntityRenderer.js';
import { drawAmbientWeather, drawVignette, renderNightLighting, renderMinimap } from './render/AtmosphereRenderer.js';

export { DEFAULT_MAP_THEME };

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

  render(game) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const now = performance.now() * 0.001;

    const shake = game.shake || 0;
    const shakeX = shake > 0.2 ? (Math.random() - 0.5) * shake : 0;
    const shakeY = shake > 0.2 ? (Math.random() - 0.5) * shake : 0;

    const camX = game.camera.x - w / 2 + shakeX;
    const camY = game.camera.y - h / 2 + shakeY;

    if (this.terrainDirty) rebuildTerrainCache(this, game);

    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    const sx = Math.max(0, Math.floor(camX));
    const sy = Math.max(0, Math.floor(camY));
    const ex = Math.min(WORLD_SIZE, Math.ceil(camX + w));
    const ey = Math.min(WORLD_SIZE, Math.ceil(camY + h));
    if (ex > sx && ey > sy) {
      ctx.drawImage(this.terrainCanvas, sx, sy, ex - sx, ey - sy, sx, sy, ex - sx, ey - sy);
    }

    if (game.decals && game.decals.length > 0) {
      drawDecals(ctx, game.decals, camX, camY, w, h);
    }

    drawSelectedRange(ctx, game.selectedEntity);

    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (b.def.isTrap && inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        drawBuilding(ctx, b, game.selectedEntity === b, now, game.isNight);
      }
    }
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (!b.def.isTrap && inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        drawBuilding(ctx, b, game.selectedEntity === b, now, game.isNight);
      }
    }

    const preview = game.getPlacementPreview();
    if (preview) drawPlacementPreview(ctx, preview);

    for (let i = 0; i < game.nodes.length; i++) {
      const n = game.nodes[i];
      if (inViewCircle(n.x, n.y, n.radius + 40, camX, camY, w, h)) {
        drawNode(ctx, n, this.theme);
      }
    }

    for (let i = 0; i < game.zombies.length; i++) {
      const z = game.zombies[i];
      if (inViewCircle(z.x, z.y, z.radius + 36, camX, camY, w, h)) {
        drawZombie(ctx, z, now);
      }
    }

    drawSlashes(ctx, game.slashes);
    drawPlayer(ctx, game);
    drawShockwaves(ctx, game.shockwaves);
    drawProjectiles(ctx, game.projectiles, game.enemyProjectiles, camX, camY, w, h);
    drawEffects(ctx, game.explosions, game.particles, game.floatingTexts, camX, camY, w, h);

    ctx.restore();

    drawAmbientWeather(ctx, this.weatherMotes, game.getCurrentChapter().id, w, h, now);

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

    if (game.nightAlpha > 0.01) {
      renderNightLighting(this, game, camX, camY, now);
    }

    ctx.save();
    ctx.translate(-camX, -camY);
    drawSafePerimeter(ctx, game, now);
    ctx.restore();

    drawVignette(ctx, w, h, game.nightAlpha);
    renderMinimap(this, game, camX, camY, w, h);
  }
}