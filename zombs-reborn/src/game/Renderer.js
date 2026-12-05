import { WORLD_SIZE, TILE_SIZE, TIERS, SHOP_ITEMS } from '../data/config.js';

export const DEFAULT_MAP_THEME = {
  ground: '#4e8a4c',
  grid: 'rgba(0, 0, 0, 0.08)',
  border: 'rgba(15, 23, 42, 0.55)',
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
    this.theme = { ...DEFAULT_MAP_THEME };
    this.resize();
  }

  setTheme(theme) {
    this.theme = { ...DEFAULT_MAP_THEME, ...theme };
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
    const camX = game.camera.x - w / 2;
    const camY = game.camera.y - h / 2;
    const now = performance.now() * 0.001;

    ctx.fillStyle = this.theme.ground;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    this.drawGridAndBorder(ctx, camX, camY, w, h);
    this.drawSelectedRange(ctx, game.selectedEntity);

    // Traps first (ground layer), then solid buildings
    for (const b of game.buildings) {
      if (b.def.isTrap && this.inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        this.drawBuilding(ctx, b, game.selectedEntity === b, now);
      }
    }
    for (const b of game.buildings) {
      if (!b.def.isTrap && this.inViewRect(b.x, b.y, b.w, b.h, camX, camY, w, h)) {
        this.drawBuilding(ctx, b, game.selectedEntity === b, now);
      }
    }

    const preview = game.getPlacementPreview();
    if (preview) this.drawPlacementPreview(ctx, preview);

    for (const n of game.nodes) {
      if (this.inViewCircle(n.x, n.y, n.radius + 40, camX, camY, w, h)) {
        this.drawNode(ctx, n);
      }
    }

    for (const z of game.zombies) {
      if (this.inViewCircle(z.x, z.y, z.radius + 30, camX, camY, w, h)) {
        this.drawZombie(ctx, z, now);
      }
    }

    this.drawSlashes(ctx, game.slashes);
    this.drawPlayer(ctx, game);
    this.drawShockwaves(ctx, game.shockwaves);
    this.drawProjectiles(ctx, game.projectiles, game.enemyProjectiles);
    this.drawEffects(ctx, game.explosions, game.particles, game.floatingTexts);

    ctx.restore();

    if (game.nightAlpha > 0.01) {
      this.renderNightLighting(game, camX, camY, now);
    }

    this.renderMinimap(game, camX, camY, w, h);
  }

  inViewCircle(x, y, pad, camX, camY, w, h) {
    return x + pad >= camX && x - pad <= camX + w && y + pad >= camY && y - pad <= camY + h;
  }

  inViewRect(x, y, rw, rh, camX, camY, w, h) {
    return x + rw >= camX - 40 && x <= camX + w + 40 && y + rh >= camY - 40 && y <= camY + h + 40;
  }

  drawGridAndBorder(ctx, camX, camY, w, h) {
    ctx.strokeStyle = this.theme.grid;
    ctx.lineWidth = 1;
    const startX = Math.max(0, Math.floor(camX / TILE_SIZE) * TILE_SIZE);
    const endX = Math.min(WORLD_SIZE, camX + w + TILE_SIZE);
    const startY = Math.max(0, Math.floor(camY / TILE_SIZE) * TILE_SIZE);
    const endY = Math.min(WORLD_SIZE, camY + h + TILE_SIZE);

    ctx.beginPath();
    for (let x = startX; x <= endX; x += TILE_SIZE) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += TILE_SIZE) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    ctx.strokeStyle = this.theme.border;
    ctx.lineWidth = 12;
    ctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);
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
    for (const sl of slashes) {
      const alpha = Math.max(0, sl.life / sl.maxLife);
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = sl.color;
      ctx.lineWidth = 10 * alpha + 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius * 0.86, -1.05, 1.05);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawShockwaves(ctx, shockwaves) {
    for (const sw of shockwaves) {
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

  drawProjectiles(ctx, projectiles, enemyProjectiles) {
    for (const pr of projectiles) {
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (const ep of enemyProjectiles) {
      ctx.fillStyle = '#a3e635';
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawEffects(ctx, explosions, particles, floatingTexts) {
    for (const ex of explosions) {
      const p = 1 - ex.life / ex.maxLife;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = ex.color || '#fb923c';
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.radius * (0.4 + p * 0.65), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 13px Rubik, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  drawZombie(ctx, z, now) {
    ctx.save();
    ctx.translate(z.x, z.y);
    ctx.rotate(z.angle);

    let bodyCol = z.def.color;
    if (z.def.id === 'bomber') {
      bodyCol = Math.sin(now * 14) > 0.1 ? '#ef4444' : '#b91c1c';
    }
    if (z.hitFlash > 0.25) bodyCol = '#ffffff';
    const handCol = z.hitFlash > 0.25 ? '#ffffff' : z.def.handColor;

    if (z.def.isBoss) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius + 7 + Math.sin(now * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = handCol;
    ctx.strokeStyle = '#142609';
    ctx.lineWidth = z.def.isBoss ? 4.5 : 3;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(z.radius * 0.85, side * z.radius * 0.62, z.radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (z.def.id === 'bomber') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 6 + Math.sin(now * 16) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.def.id === 'spitter') {
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(6, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.def.isBoss) {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(10, -8);
      ctx.lineTo(2, 0);
      ctx.lineTo(10, 8);
      ctx.lineTo(-12, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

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
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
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
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath();
      ctx.arc(5, 6, n.radius, 0, Math.PI * 2);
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
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.beginPath();
      ctx.arc(4, 5, n.radius, 0, Math.PI * 2);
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

  drawBuilding(ctx, b, isSelected, now) {
    const tier = TIERS[b.level] || TIERS[1];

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

  drawPlayer(ctx, game) {
    const p = game.player;
    const swingOffset = Math.sin((p.swingTimer / 0.22) * Math.PI) * 0.95;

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
    ctx.arc(14, -15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const rx = 14 + Math.cos(swingOffset) * 4;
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

    ctx.restore();
  }

  renderNightLighting(game, camX, camY, now) {
    const lctx = this.lightCtx;
    const w = this.lightCanvas.width;
    const h = this.lightCanvas.height;

    lctx.clearRect(0, 0, w, h);
    lctx.fillStyle = `rgba(8, 14, 28, ${game.nightAlpha})`;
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

    cutLight(game.player.x, game.player.y, 195);

    const flicker = Math.sin(now * 12) * 8;
    for (const b of game.buildings) {
      if (b.stats.lightRadius > 0) {
        cutLight(b.cx, b.cy, b.stats.lightRadius + flicker);
      }
    }
    for (const pr of game.projectiles) cutLight(pr.x, pr.y, pr.splash > 0 ? 110 : 70);
    for (const ep of game.enemyProjectiles) cutLight(ep.x, ep.y, 65);
    for (const ex of game.explosions) cutLight(ex.x, ex.y, ex.radius * 2.1);

    lctx.globalCompositeOperation = 'source-over';
    this.ctx.drawImage(this.lightCanvas, 0, 0);
  }

  renderMinimap(game, camX, camY, viewW, viewH) {
    const mctx = this.minimapCtx;
    if (!mctx) return;

    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    const scale = mw / WORLD_SIZE;

    mctx.fillStyle = game.isNight ? this.theme.minimapNight : this.theme.minimapDay;
    mctx.fillRect(0, 0, mw, mh);

    for (const n of game.nodes) {
      mctx.fillStyle = n.type === 'tree' ? '#1b4320' : '#64748b';
      mctx.fillRect(n.x * scale - 1, n.y * scale - 1, 2.5, 2.5);
    }

    for (const b of game.buildings) {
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

    for (const z of game.zombies) {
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