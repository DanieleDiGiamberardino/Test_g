import { registerSprites, getSprite } from './SpriteRegistry.js';
import { WORLD_SIZE } from '../../data/config.js';
import { RNG } from '../../core/RNG.js';
import { drawVillageGround, drawHouses } from './VillageRenderer.js';
import { drawRuinNode } from './RuinsRenderer.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { drawVillagePaving, drawZoneDetails } from './sprites/tiles.js';
import { getZone } from '../ZoneSystem.js';
import { sceneTheme, drawDifficultyGround, drawDifficultyProps } from './DifficultyScenery.js';
import { landscapeOf } from '../../data/landscape.js';
import { drawBiomeGround } from './world/biomeGround.js';
import { roadPaths, drawRoads } from './world/roads.js';
import { streamPaths, drawStreams, crossings, drawCrossings } from './world/streams.js';
import { drawPlazas } from './world/plazas.js';
import { drawLair, lairOf } from './world/lairs.js';
import { sceneLook } from './scene/index.js';
import { paintGround } from './scene/ground.js';
import { isLit } from './scene/shadows.js';

export function rebuildTerrainCache(renderer, game) {
  const started = performance.now();
  const ctx = renderer.terrainCanvas.getContext('2d');
  const theme = sceneTheme(game);
  const zone = getZone(game);
  const look = sceneLook(game);
  if (look) paintGround(ctx, game, zone, theme, look);
  else paintClassic(ctx, game, zone, theme);

  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);
  renderer.terrainDirty = false;
  // La Mappa Tattica ne tiene una copia
  renderer.mapBg = null;
  // Leggibile dagli strumenti di verifica
  performance.measure('terrain', { start: started });
}

// Regioni senza profilo visivo (`data/sceneLooks.js`)
function paintClassic(ctx, game, zone, theme) {
  const rng = new RNG(game.worldSeed).fork('terrain');

  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);
  // Geografia con flussi propri: non sposta la disposizione di macchie e ciuffi
  const scene = new RNG(game.worldSeed).fork(`scene_${zone.id}`);
  drawBiomeGround(ctx, zone.id, scene.fork('ground'));

  // Macchie organiche di tono
  const patches = theme.patches || ['rgba(30, 82, 36, 0.16)', 'rgba(134, 210, 102, 0.12)'];
  const blades = theme.blades || ['rgba(22, 65, 28, 0.35)', 'rgba(110, 190, 92, 0.35)'];
  const flowers = theme.flowers || ['#fef08a', '#f8fafc'];
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = patches[i % 2];
    ctx.beginPath();
    ctx.ellipse(rng.next() * WORLD_SIZE, rng.next() * WORLD_SIZE, 50 + rng.next() * 140, 35 + rng.next() * 110, rng.next() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Terreno delle zone di spawn
  for (const s of zone.spawns) {
    const grad = ctx.createRadialGradient(s.x, s.y, s.radius * 0.2, s.x, s.y, s.radius);
    const lair = s.packSize === 1 && s.packs === 1;
    grad.addColorStop(0, lair ? 'rgba(68, 20, 12, 0.6)' : theme.spawn || 'rgba(62, 39, 20, 0.34)');
    grad.addColorStop(1, 'rgba(62, 39, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ciuffi d'erba e fiori
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = 40 + rng.next() * (WORLD_SIZE - 80);
    const y = 40 + rng.next() * (WORLD_SIZE - 80);
    ctx.strokeStyle = blades[i % 3 === 0 ? 0 : 1];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 7);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 6);
    ctx.stroke();
    if (i % 9 === 0) {
      ctx.fillStyle = flowers[i % 18 === 0 ? 0 : 1];
      ctx.beginPath();
      ctx.arc(x + 2, y - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dettagli con un flusso a parte: la disposizione di macchie e ciuffi resta quella di sempre
  const detail = new RNG(game.worldSeed).fork(`detail_${zone.id}`);
  drawZoneDetails(ctx, zone, detail);
  drawDifficultyGround(ctx, game);
  const landscape = landscapeOf(zone.id);
  const roads = roadPaths(zone, scene);
  const streams = streamPaths(landscape.streams, scene);
  drawStreams(ctx, streams, game.nodes, scene.fork('streams'));
  drawVillageGround(ctx, zone, theme);
  drawVillagePaving(ctx, zone, detail);
  drawRoads(ctx, roads, theme, scene.fork('gravel'));
  drawCrossings(ctx, crossings(roads, streams), scene.fork('crossings'));
  // La tana copre la fine del sentiero che vi porta
  drawLair(ctx, lairOf(zone, landscape), scene.fork('lair'));
  drawPlazas(ctx, zone, roads, scene.fork('plazas'));
  drawHouses(ctx, zone);
  drawDifficultyProps(ctx, game);
}

export function drawDecals(ctx, decals) {
  for (const d of decals) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, d.life / 2.5) * 0.34;
    ctx.fillStyle = '#5f1d1d';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.arc(d.x + d.radius * 0.65, d.y - d.radius * 0.35, d.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Ostacoli alti (chioma del tema) e bassi (roccia del tema)
const TALL = ['tree', 'cactus', 'snowpine', 'spire'];
const NATURAL = [...TALL, 'stone', 'redrock', 'glacier', 'basalt'];

// Albero e roccia: disegno di base degli ostacoli naturali
function drawNatural(ctx, n, theme) {
  const tree = TALL.includes(n.type);
  ctx.fillStyle = tree ? theme.treeOuter : theme.stoneOuter;
  ctx.strokeStyle = tree ? theme.treeStroke : theme.stoneStroke;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (tree) {
    ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
  } else {
    for (let i = 0; i < 7; i++) {
      const a = n.seed + (i / 7) * Math.PI * 2;
      const r = n.radius * (i % 2 === 0 ? 1 : 0.86);
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tree ? theme.treeInner : theme.stoneInner;
  ctx.beginPath();
  ctx.arc(-4, -4, n.radius * (tree ? 0.65 : 0.42), 0, Math.PI * 2);
  ctx.fill();
}

registerSprites('node', { ...Object.fromEntries(NATURAL.map((t) => [t, drawNatural])), column: drawRuinNode, rubble: drawRuinNode });

// Sprite di un ostacolo nei colori del tema; `null` se non è pronto
export function nodeRaster(n, theme) {
  const ruin = n.type === 'column' || n.type === 'rubble';
  const colors = TALL.includes(n.type)
    ? { c1: theme.treeOuter, c2: theme.treeInner }
    : { c1: theme.stoneOuter, c2: theme.stoneInner, c3: ruin ? theme.moss : undefined };
  return getRaster(`node/${n.type}`, colors);
}

function drawNodeSprite(ctx, n, theme, sway) {
  const sprite = nodeRaster(n, theme);
  if (!sprite) return false;
  // Con un profilo visivo l'ombra è già cotta nel terreno
  if (!isLit()) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(n.x + 6, n.y + n.radius * 0.75, n.radius, n.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const scale = n.radius / 32;
  ctx.save();
  ctx.translate(n.x, n.y);
  // Il seme specchia metà degli ostacoli, per non vederli tutti uguali
  ctx.scale(n.seed > Math.PI ? -scale : scale, scale);
  // La chioma piega col vento, il piede (quota 32 dello sprite) resta fermo
  if (sway && n.type === 'tree') {
    const k = sway / (72 * scale);
    ctx.transform(1, 0, k, 1, -k * 32, 0);
  }
  drawSprite(ctx, sprite, 0, 0);
  ctx.restore();
  return true;
}

// `sway`: spostamento della cima in px, 0 = fermo
export function drawNode(ctx, n, theme, sway = 0) {
  if (drawNodeSprite(ctx, n, theme, sway)) return;
  ctx.save();
  ctx.translate(n.x, n.y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.arc(6, 7, n.radius, 0, Math.PI * 2);
  ctx.fill();

  getSprite(`node/${n.type}`)(ctx, n, theme);
  ctx.restore();
}
