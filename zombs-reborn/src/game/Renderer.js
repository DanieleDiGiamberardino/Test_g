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
import { drawDashTrails } from './render/vfx/dash.js';
import { drawGroundVfx, drawAirVfx, signatureShake } from './render/SkillVfxRenderer.js';
import { drawDungeonTelegraphs, drawDungeonOutlines, drawHostileShots, drawDungeonMarks, drawPools } from './render/TelegraphRenderer.js';
import { drawCamp } from './render/CampRenderer.js';
import { drawNpcs, drawPortals, drawMoveMarker } from './render/VillageRenderer.js';
import { drawWaypoints } from './render/WaypointRenderer.js';
import { drawLandmarks } from './render/LandmarkRenderer.js';
import { drawZoneEvent, drawEventLabel } from './render/ZoneEventRenderer.js';
import { drawMob, drawEliteTag, drawObeliskAuras, warmMobs } from './render/MobRenderer.js';
import { drawMobStatus } from './render/MobStatus.js';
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
import { sceneLook } from './render/scene/index.js';
import { drawAir, drawClouds, drawMotes, swayOf } from './render/scene/ambience.js';
import { drawDrift, drawMist } from './render/scene/drift.js';
import { drawGlows, outdoorGlows } from './render/scene/glow.js';
import { drawDarkDungeon } from './render/scene/darkDungeon.js';
import { drawHazardOutlines, hazardList } from './render/scene/hazards.js';
import { setLight } from './render/scene/shadows.js';

// Caso solo visivo: non deve toccare il flusso di Math.random della simulazione
const fxRng = new RNG(0x5eed);
// Sprite la cui ombra è cotta nel terreno, e attesa (ms) dopo l'ultimo arrivato: una ricottura per tutti
const SHADED = /^(node|landmark|world)\//;
const REBAKE = 120;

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
    onRasterReady((key, spec) => {
      if (this.look && SHADED.test(key)) this.rebakeAt = performance.now() + REBAKE;
      else if (spec.baked) this.terrainDirty = true;
    });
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

    const look = sceneLook(game);
    this.look = look;
    if (this.rebakeAt && performance.now() >= this.rebakeAt) Object.assign(this, { rebakeAt: 0, terrainDirty: true });
    // In spedizione `game.nodes` sono i pilastri: il terreno si rifà all'uscita
    if (this.terrainDirty && !game.dungeon) rebuildTerrainCache(this, game);

    setLight(look?.light || null);
    warmMobs(game.mobs, game.difficulty, game.dungeon?.id);
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-camX, -camY);
    const scene = { difficulty: game.difficulty, dungeonId: game.dungeon?.id, impacts: game.impacts, reduced: settings.reducedFx };
    const env = { now, reduced: settings.reducedFx, visible, scene, camX, camY, w, h };
    if (look?.dark) drawDarkDungeon(ctx, game, look, env);
    else this.drawScene(ctx, game, look, env);
    drawParticles(ctx, visibleParticles(game.particles, settings));
    drawFx(ctx, game, settings.reducedFx);
    drawDropBadges(ctx, game.drops, now);
    if (!game.dungeon) drawEventLabel(ctx, game);
    drawFloatingTexts(ctx, visibleTexts(game.floatingTexts, settings), settings.reducedFx);
    if (game.allies) drawPings(ctx, game, now);
    ctx.restore();
    setLight(null);

    // Con un profilo l'aria della regione è già passata sotto i bordi dei preavvisi, e al buio non c'è meteo
    if (!settings.reducedFx && !look?.dark) {
      if (!look) drawAmbientWeather(ctx, this.weatherMotes, game.chapter.id, w, h, now);
      drawDifficultyMotes(ctx, game, this.weatherMotes, w, h, now);
    }
    if (!look) this.drawVignettes(ctx, game, w, h);
    else if (look.dark && game.hero.dead) drawVignette(ctx, w, h, 1);
    drawObjectiveArrow(ctx, game, camX, camY, w, h, now, settings.reducedFx);
    renderMinimap(this, game, camX, camY, w, h);
    if (game.allies) {
      drawCoopMinimap(this.minimapCtx, game, this.minimapCanvas.width, now);
      drawOffscreenArrows(ctx, game, camX, camY, w, h, now);
    }
    renderTacticalMap(this, game, now);
  }

  drawVignettes(ctx, game, w, h) {
    drawDifficultyVignette(ctx, game, w, h);
    drawVignette(ctx, w, h, game.hero.dead ? 1 : 0);
  }

  // Regioni e spedizioni in piena luce, dal terreno ai bordi dei preavvisi
  drawScene(ctx, game, look, env) {
    const { now, visible, scene, camX, camY, w, h } = env;
    const settings = { reducedFx: env.reduced };
    if (game.dungeon) {
      drawDungeon(ctx, EXPEDITION_BY_ID[game.dungeon.id].theme, game.dungeon, now);
      drawDungeonVeil(ctx, game);
    } else ctx.drawImage(this.terrainCanvas, 0, 0);
    if (look) {
      drawMist(ctx, game, look, env);
      drawClouds(ctx, game, look, env);
    }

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
    const inView = game.mobs.filter((m) => !m.dead && visible(m, m.radius + 110)).sort((a, b) => a.y - b.y);
    for (const m of inView) drawMob(ctx, m, now, game.hero, { ...scene, deferStatus: true });
    drawDashTrails(ctx, game, now, env.reduced);
    if (!game.hero.dead) {
      drawDodgeFx(ctx, game, now);
      drawHero(ctx, game, now);
      drawParry(ctx, game.hero);
      drawCharge(ctx, game.hero);
    }
    // Co-op: `allies` esiste solo nella vista di squadra
    if (game.allies) drawAllies(ctx, game, now, 'bodies');
    const theme = sceneTheme(game);
    for (const n of game.nodes) {
      if (!visible(n, n.radius + 90)) continue;
      if (n.type === 'dpillar') drawPillar(ctx, n, EXPEDITION_BY_ID[game.dungeon.id].theme);
      else drawNode(ctx, n, theme, look ? swayOf(look, n, now, env.reduced) : 0);
    }
    if (look) {
      drawGlows(ctx, outdoorGlows(game, now, env.reduced, visible, look.glows));
      drawMotes(ctx, game, look, game.nodes.filter((n) => n.type === 'tree' && visible(n, n.radius)), env);
    }
    drawProjectiles(ctx, game, now);
    drawHostileShots(ctx, game.dungeon?.shots || game.shots);
    if (game.dungeon) {
      drawDungeonMarks(ctx, game, now);
      drawInteractableLabels(ctx, game.dungeon);
    }
    drawCombatEffects(ctx, game);
    drawAirVfx(ctx, game, now, settings.reducedFx);
    if (look) {
      // Aria e vignette, a schermo: sotto i bordi dei preavvisi
      drawAir(ctx, look, env);
      drawDrift(ctx, game, look, env);
      ctx.save();
      ctx.translate(camX, camY);
      this.drawVignettes(ctx, game, w, h);
      ctx.restore();
    }
    // Bordi nemici ripassati sopra landmark, archi, oggetti scenici ed effetti: non dipendono da `reducedFx`
    withDungeonClip(ctx, game.dungeon, () => {
      drawTelegraphOutlines(ctx, game.mobs, game.blasts, look?.outline);
      if (game.dungeon) drawDungeonOutlines(ctx, game.dungeon);
      drawHazardOutlines(ctx, hazardList({ mobs: [], pools: game.pools, dungeon: { pools: game.dungeon?.pools, hazards: game.dungeon?.hazards } }));
    });
    // Fascia di leggibilità, come al buio: barre, nomi e targhette sopra ogni effetto
    for (const m of inView) drawMobStatus(ctx, m, now);
    for (const m of inView) if (m.def.elite) drawEliteTag(ctx, m);
    if (game.allies) drawAllies(ctx, game, now, 'signs');
  }
}
