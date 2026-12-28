import { WORLD_SIZE, EXPEDITION_BY_ID } from '../data/config.js';
import { getSettings } from '../core/Settings.js';
import { RNG } from '../core/RNG.js';
import { visibleTexts, visibleParticles } from './render/fxFilters.js';
import { inViewCircle } from './render/renderUtils.js';
import { rebuildTerrainCache, drawDecals, drawNode } from './render/TerrainRenderer.js';
import { drawDungeon, drawPillar, drawHazards, withDungeonClip } from './render/DungeonRenderer.js';
import { drawInteractables, drawInteractableLabels, drawEntrances } from './render/DungeonProps.js';
import { drawDodgeFx } from './render/DodgeFxRenderer.js';
import { drawParry } from './render/ParryRenderer.js';
import { drawCharge } from './render/vfx/windup.js';
import { drawGroundVfx, drawAirVfx, signatureShake } from './render/SkillVfxRenderer.js';
import { drawDungeonTelegraphs, drawDungeonOutlines, drawHostileShots, drawDungeonMarks, drawPools } from './render/TelegraphRenderer.js';
import { drawCamp } from './render/CampRenderer.js';
import { drawNpcs, drawPortals, drawMoveMarker } from './render/VillageRenderer.js';
import { drawWaypoints } from './render/WaypointRenderer.js';
import { drawLandmarks } from './render/LandmarkRenderer.js';
import { drawZoneEvent, drawEventLabel } from './render/ZoneEventRenderer.js';
import { drawMob, drawEliteTag, drawObeliskAuras } from './render/MobRenderer.js';
import { drawHero } from './render/HeroRenderer.js';
import { onRasterReady } from './render/sprites/SpriteCache.js';
import { drawAreas, drawProjectiles } from './render/ProjectileRenderer.js';
import { drawDrops, drawCombatEffects, drawParticles, drawTelegraphs, drawTelegraphOutlines, drawDropBadges } from './render/EffectsRenderer.js';
import { drawFx, drawFloatingTexts } from './render/FxRenderer.js';
import { Hitstop } from './render/juice.js';
import { drawAmbientWeather, drawVignette } from './render/AtmosphereRenderer.js';
import { renderMinimap } from './render/MinimapRenderer.js';
import { renderTacticalMap } from './render/TacticalMapRenderer.js';
import { sceneTheme, drawDifficultyMotes, drawDifficultyVignette } from './render/DifficultyScenery.js';
import { drawAllies } from './render/coop/AllyRenderer.js';
import { drawPings, drawCoopMinimap } from './render/coop/PingRenderer.js';
import { drawDungeonVeil } from './render/FogRenderer.js';
import { drawObjectiveArrow } from './render/ObjectiveArrow.js';
import { drawOffscreenArrows } from './render/coop/OffscreenArrows.js';

// Caso solo visivo: non deve toccare il flusso di Math.random della simulazione
const fxRng = new RNG(0x5eed);

// Solo lettura dello stato: nessuna mutazione di gioco qui o in render/
export class Renderer {
  constructor(canvas, minimapCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas.getContext('2d');

    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = WORLD_SIZE;
    this.terrainCanvas.height = WORLD_SIZE;
    this.invalidateWorldCache();
    // Gli sprite cotti nel terreno (case, oggetti scenici) lo fanno rifare quando sono pronti
    onRasterReady((key, spec) => { if (spec.baked) this.terrainDirty = true; });
    this.hitstop = new Hitstop();

    this.weatherMotes = Array.from({ length: 30 }, () => ({
      x: fxRng.next(),
      y: fxRng.next(),
      size: 1.5 + fxRng.next() * 2.5,
      speed: 0.4 + fxRng.next() * 0.9,
      phase: fxRng.next() * Math.PI * 2,
    }));
    this.resize();
  }

  invalidateWorldCache() {
    this.terrainDirty = true;
    this.minimapDirty = true;
    this.mapBg = null;
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  render(game) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const now = performance.now() * 0.001;
    const settings = getSettings();
    if (this.hitstop.frozen(game, now, settings.reducedFx)) return;
    const jolt = Math.max(game.shake || 0, signatureShake(game));
    const shake = !settings.reducedFx && jolt > 0.2 ? jolt : 0;
    const camX = game.camera.x - w / 2 + (fxRng.next() - 0.5) * shake;
    const camY = game.camera.y - h / 2 + (fxRng.next() - 0.5) * shake;
    const visible = (o, pad) => inViewCircle(o.x, o.y, pad, camX, camY, w, h);

    // In spedizione `game.nodes` sono i pilastri: il terreno si rifà all'uscita
    if (this.terrainDirty && !game.dungeon) rebuildTerrainCache(this, game);

    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-camX, -camY);
    if (game.dungeon) {
      drawDungeon(ctx, EXPEDITION_BY_ID[game.dungeon.id].theme, game.dungeon, now);
      drawDungeonVeil(ctx, game);
    } else ctx.drawImage(this.terrainCanvas, 0, 0);

    drawDecals(ctx, game.decals.filter((d) => visible(d, d.radius + 8)));
    // Skill a terra sotto ogni preavviso nemico
    drawAreas(ctx, game, now);
    drawGroundVfx(ctx, game, now, settings.reducedFx);
    withDungeonClip(ctx, game.dungeon, () => drawTelegraphs(ctx, game.mobs, game.blasts));
    if (!game.dungeon) drawObeliskAuras(ctx, game.mobs, now);
    withDungeonClip(ctx, game.dungeon, () => drawPools(ctx, game.pools));
    if (game.dungeon) {
      drawInteractables(ctx, game.dungeon, now);
      withDungeonClip(ctx, game.dungeon, () => {
        drawHazards(ctx, game.dungeon.hazards);
        drawDungeonTelegraphs(ctx, game);
      });
    }
    drawMoveMarker(ctx, game.hero, now);
    drawDrops(ctx, game.drops, now);
    if (!game.dungeon) {
      drawPortals(ctx, game, now);
      drawCamp(ctx, game, now);
      drawZoneEvent(ctx, game, now, settings.reducedFx);
      drawLandmarks(ctx, game, visible);
      drawWaypoints(ctx, game, now);
      drawEntrances(ctx, game, now);
      drawNpcs(ctx, game, now);
    }
    // Sprite in piedi: chi sta più in basso copre chi sta dietro (ordine su una copia)
    const scene = { difficulty: game.difficulty, dungeonId: game.dungeon?.id, impacts: game.impacts, reduced: settings.reducedFx };
    const inView = game.mobs.filter((m) => !m.dead && visible(m, m.radius + 110)).sort((a, b) => a.y - b.y);
    for (const m of inView) drawMob(ctx, m, now, game.hero, scene);
    for (const m of game.mobs) {
      if (m.def.elite && !m.dead && visible(m, m.radius + 60)) drawEliteTag(ctx, m);
    }
    if (!game.hero.dead) {
      drawDodgeFx(ctx, game, now);
      drawHero(ctx, game, now);
      drawParry(ctx, game.hero);
      drawCharge(ctx, game.hero);
    }
    // Co-op: `allies` esiste solo nella vista di squadra
    if (game.allies) drawAllies(ctx, game, now);
    const theme = sceneTheme(game);
    for (const n of game.nodes) {
      if (!visible(n, n.radius + 90)) continue;
      if (n.type === 'dpillar') drawPillar(ctx, n, EXPEDITION_BY_ID[game.dungeon.id].theme);
      else drawNode(ctx, n, theme);
    }
    drawProjectiles(ctx, game, now);
    drawHostileShots(ctx, game.dungeon?.shots || game.shots);
    if (game.dungeon) {
      drawDungeonMarks(ctx, game, now);
      drawInteractableLabels(ctx, game.dungeon);
    }
    drawCombatEffects(ctx, game);
    drawAirVfx(ctx, game, now, settings.reducedFx);
    // Bordi nemici ripassati sopra landmark, archi, oggetti scenici ed effetti: non dipendono da `reducedFx`
    withDungeonClip(ctx, game.dungeon, () => {
      drawTelegraphOutlines(ctx, game.mobs, game.blasts);
      if (game.dungeon) drawDungeonOutlines(ctx, game.dungeon);
    });
    drawParticles(ctx, visibleParticles(game.particles, settings));
    drawFx(ctx, game, settings.reducedFx);
    drawDropBadges(ctx, game.drops, now);
    if (!game.dungeon) drawEventLabel(ctx, game);
    drawFloatingTexts(ctx, visibleTexts(game.floatingTexts, settings), settings.reducedFx);
    if (game.allies) drawPings(ctx, game, now);
    ctx.restore();

    if (!settings.reducedFx) {
      drawAmbientWeather(ctx, this.weatherMotes, game.chapter.id, w, h, now);
      drawDifficultyMotes(ctx, game, this.weatherMotes, w, h, now);
    }
    drawDifficultyVignette(ctx, game, w, h);
    drawVignette(ctx, w, h, game.hero.dead ? 1 : 0);
    drawObjectiveArrow(ctx, game, camX, camY, w, h, now, settings.reducedFx);
    renderMinimap(this, game, camX, camY, w, h);
    if (game.allies) {
      drawCoopMinimap(this.minimapCtx, game, this.minimapCanvas.width, now);
      drawOffscreenArrows(ctx, game, camX, camY, w, h, now);
    }
    renderTacticalMap(this, game, now);
  }
}
