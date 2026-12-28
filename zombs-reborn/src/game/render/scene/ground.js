// Terreno delle regioni con profilo visivo: texture, bordi sfumati, acqua, piazze e ombre cotte.
// Tutto una volta sola, nel canvas del terreno. Casualità solo dai flussi `fork`, come nel disegno classico
import { WORLD_SIZE } from '../../../data/config.js';
import { landscapeOf } from '../../../data/landscape.js';
import { getRaster } from '../sprites/SpriteCache.js';
import { roadPaths } from '../world/roads.js';
import { streamPaths, crossings, drawCrossings } from '../world/streams.js';
import { drawLair, lairOf } from '../world/lairs.js';
import { thresholds, nearestOnRoads } from '../world/plazas.js';
import { drawDifficultyProps, difficultyLook } from '../DifficultyScenery.js';
import { drawHouses } from '../VillageRenderer.js';
import { nodeRaster } from '../TerrainRenderer.js';
import { RNG } from '../../../core/RNG.js';
import { detailTile, gritTile, macroLayer } from './textures.js';
import { edgeBumps, softShape, softStroke, wavyRing } from './edges.js';
import { castShape, contact, offsetShape } from './shadows.js';
import { cobble, drawStream, drawPool, tuft } from './details.js';
import { paintLayers } from './layers.js';

const spot = (rng, pad = 40) => pad + rng.next() * (WORLD_SIZE - pad * 2);

function fillPattern(ctx, tile) {
  const pattern = tile && ctx.createPattern(tile, 'repeat');
  if (pattern) ctx.fillStyle = pattern;
  return pattern;
}

function paintBase(ctx, look, zone, rng) {
  const { ground } = look;
  ctx.fillStyle = ground.tile.stops[1];
  fillPattern(ctx, detailTile(ground.tile));
  ctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);
  const macro = macroLayer(ground.macro, rng.fork('macro').seed);
  if (macro) {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(macro, 0, 0, WORLD_SIZE, WORLD_SIZE);
  }
  // Terra smossa delle zone di spawn, in chiazze invece di un cerchio
  const [r, g, b] = ground.spawn;
  for (const s of zone.spawns) {
    for (let i = 0; i < 9; i++) {
      const a = rng.next() * Math.PI * 2;
      const d = i ? s.radius * rng.range(0.25, 0.62) : 0;
      const [x, y, size] = [s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, s.radius * (i ? rng.range(0.3, 0.5) : 0.8)];
      const grad = ctx.createRadialGradient(x, y, size * 0.1, x, y, size);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${i ? 0.17 : 0.24})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }
  }
}

// Creste di duna: luce sul filo, ombra sottovento
function paintDunes(ctx, rng, count) {
  for (let i = 0; i < count; i++) {
    const [x, y, w] = [spot(rng), spot(rng), rng.range(110, 230)];
    const lift = rng.range(14, 30);
    const crest = Array.from({ length: 13 }, (_, k) => [x + (k / 12) * w, y - Math.sin((k / 12) * Math.PI) * lift + (k / 12) * 10]);
    softStroke(ctx, [crest], 5, 10, '#7a3f22', { alpha: 0.2, steps: 4, dx: 3, dy: 7 });
    softStroke(ctx, [crest.slice(2, -1)], 2, 7, '#ffe6b4', { alpha: 0.3, steps: 4 });
  }
}

function paintCracks(ctx, rng, { count, color }) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    let [x, y, a] = [spot(rng), spot(rng), rng.next() * Math.PI * 2];
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      a += rng.range(-0.8, 0.8);
      const from = [x, y];
      x += Math.cos(a) * 17;
      y += Math.sin(a) * 12;
      ctx.lineTo(x, y);
      if (k % 2) {
        ctx.lineTo(x + Math.cos(a + 1.2) * 11, y + Math.sin(a + 1.2) * 8);
        ctx.moveTo(x, y);
      } else ctx.moveTo(...(k === 4 ? from : [x, y]));
    }
  }
  ctx.stroke();
}

function paintPlants(ctx, rng, { tufts, flowers }) {
  for (let i = 0; i < tufts.count; i++) {
    const [x, y] = [spot(rng), spot(rng)];
    tuft(ctx, rng, x, y, tufts.colors, 3 + Math.floor(rng.next() * 5), rng.range(8, 26));
    if (i % 4) continue;
    ctx.fillStyle = flowers[(i / 4) % flowers.length];
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const [px, py] = [x + rng.range(-26, 26), y + rng.range(-16, 16)];
      ctx.moveTo(px + 2, py);
      ctx.arc(px, py, rng.range(1.3, 2.3), 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

// Velatura e ombre della difficoltà, sfumate invece che a macchie
function paintDifficulty(ctx, { wash, shade }, rng) {
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);
  const clear = shade.replace(/[\d.]+\)$/, '0)');
  for (let i = 0; i < 60; i++) {
    const [x, y, r] = [spot(rng), spot(rng), rng.range(130, 300)];
    const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, shade);
    grad.addColorStop(1, clear);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

// Colori della difficoltà, se ne ha: crepuscolo ed eclissi tingono anche strade e piazza
function roadColors(look, theme, tinted) {
  if (!tinted || !theme.road) return look.road;
  const [edge, fill] = theme.road;
  return { ...look.road, edge, side: edge, fill, center: fill, fringe: [edge, edge] };
}

function paintRoads(ctx, roads, colors, village, rng, dirt) {
  const grit = gritTile(dirt);
  for (const trail of [true, false]) {
    const paths = roads.filter((p) => p.trail === trail);
    if (!paths.length) continue;
    const lines = paths.map((p) => p.points);
    const half = trail ? 14 : 36;
    const bumps = trail ? null : lines.flatMap((l) => edgeBumps(rng, l, 6));
    softStroke(ctx, lines, half + (trail ? 3 : 7), trail ? 8 : 18, colors.edge, { bumps, alpha: 0.85 });
    softStroke(ctx, lines, half, trail ? 7 : 12, colors.side, { bumps });
    softStroke(ctx, lines, half - (trail ? 4 : 9), trail ? 7 : 14, colors.fill, { bumps });
    softStroke(ctx, lines, half * 0.36, half * 0.5, colors.center, { alpha: 0.6 });
    const pattern = grit && ctx.createPattern(grit, 'repeat');
    if (pattern) softStroke(ctx, lines, half - 3, 8, pattern, { steps: 2, alpha: 0.75 });
    if (!trail) for (const side of [-1, 1]) softStroke(ctx, lines.map((l) => shifted(l, 14 * side)), 2.5, 5, colors.rut || '#3a2412', { alpha: 0.15, steps: 3 });
  }
  // Ciuffi o sabbia che mordono il ciglio, e sassi
  const crowded = (p, x, y) => Math.hypot(x - village.x, y - village.y) < village.radius
    || roads.some((o) => o !== p && o.points.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < (o.trail ? 24 : 46)));
  for (const p of roads) {
    const half = p.trail ? 15 : 41;
    for (const side of [-1, 1]) {
      shifted(p.points, half * side).forEach(([x, y]) => {
        if (crowded(p, x, y)) return;
        if (rng.next() < 0.55) tuft(ctx, rng, x + rng.range(-5, 5), y + rng.range(-5, 5), colors.fringe, 3, 9);
        else if (rng.next() < 0.3) cobble(ctx, x, y, rng.range(2.5, 5), rng.range(2, 3.5), 0, colors.center);
      });
    }
  }
}

// La linea spostata di lato di `by`
function shifted(line, by) {
  return line.map(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)];
    const [bx, by2] = line[Math.min(line.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by2 - ay) || 1;
    return [x - ((by2 - ay) / length) * by, y + ((bx - ax) / length) * by];
  });
}

// Piazza dell'area sicura: terra battuta, ciottoli fitti al centro e un giro di pietre sul confine
function paintVillage(ctx, v, colors, base, rng, dirt) {
  const ring = wavyRing(rng, v.x, v.y, v.radius * 0.97, v.radius * 0.97, 0.022, 72);
  softShape(ctx, ring, [v.x, v.y], 58, base, { alpha: 0.9, steps: 9 });
  const grit = gritTile(dirt) && ctx.createPattern(gritTile(dirt), 'repeat');
  if (grit) softShape(ctx, ring, [v.x, v.y], 70, grit, { steps: 4 });
  for (let r = 30; r < v.radius - 20; r += 21) {
    const count = Math.floor((Math.PI * 2 * r) / 25);
    for (let i = 0; i < count; i++) {
      if (rng.next() < 0.12 + (r / v.radius) * 0.78) continue;
      const a = (i / count) * Math.PI * 2 + r;
      ctx.globalAlpha = 0.5;
      cobble(ctx, v.x + Math.cos(a) * r, v.y + Math.sin(a) * r, rng.range(8.5, 11.5), rng.range(6.5, 8.5), a + Math.PI / 2, rng.pick(colors.stone));
    }
  }
  ctx.globalAlpha = 1;
  const stones = Math.floor((Math.PI * 2 * v.radius) / 27);
  for (let i = 0; i < stones; i++) {
    const a = (i / stones) * Math.PI * 2;
    const r = v.radius + rng.range(-2, 2);
    cobble(ctx, v.x + Math.cos(a) * r, v.y + Math.sin(a) * r, rng.range(7, 10.5), rng.range(5.5, 7.5), a + Math.PI / 2 + rng.range(-0.3, 0.3), rng.pick(colors.border));
  }
}

function paintPlazas(ctx, zone, roads, look, colors, rng) {
  const { base, stone } = look.plaza;
  const places = [[zone.entrances, 92], [zone.waypoints, 74], [thresholds(zone, roads), 46]].flatMap(([list, r]) => list.map((p) => [p, r]));
  for (const [p] of places) {
    const road = nearestOnRoads(roads, p);
    if (road && road.d > 20 && road.d < 240) softStroke(ctx, [[[p.x, p.y], [road.x, road.y]]], 22, 16, colors.fill);
  }
  for (const [p, radius] of places) {
    softShape(ctx, wavyRing(rng, p.x, p.y, radius, radius * 0.94, 0.03), [p.x, p.y], 22, base, { alpha: 0.92 });
    for (let r = 0; r < radius - 4; r += 17) {
      const count = Math.max(1, Math.floor((Math.PI * 2 * r) / 23));
      for (let i = 0; i < count; i++) {
        if (rng.next() < (r / radius) ** 3 * 0.5) continue;
        const a = (i / count) * Math.PI * 2 + r;
        cobble(ctx, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.94, rng.range(9.5, 11.5), rng.range(7, 8.4), a + Math.PI / 2, rng.pick(stone));
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = rng.next() * Math.PI * 2;
      const d = radius + rng.range(0, 20);
      const [x, y] = [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d];
      if (i % 2) cobble(ctx, x, y, rng.range(3, 6), rng.range(2.4, 4.4), a, rng.pick(stone));
      else tuft(ctx, rng, x, y, look.ground.tufts.colors, 4, 8);
    }
  }
}

// Luce del Falò cotta a terra: sulla neve gli aloni `lighter` da soli sbiancano invece di scaldare
function paintWarmth(ctx, { x, y }, { color, alpha, radius }) {
  const grad = ctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
  grad.addColorStop(0, `rgba(${color}, ${alpha})`);
  grad.addColorStop(0.5, `rgba(${color}, ${alpha * 0.45})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

const FLAT = ['stonecircle', 'cart', 'ossuary', 'barrows', 'frostring', 'quarry'];
// Una spaccatura a terra non fa ombra
const SUNK = ['rift'];

// Alberi, rocce, case, archi e landmark: la loro ombra è parte del terreno
function paintShadows(ctx, zone, landscape, game, theme, light) {
  for (const n of game.nodes) {
    const scale = n.radius / 32;
    const foot = n.y + n.radius;
    contact(ctx, light, n.x + 2, foot - 2, n.radius * 1.15, n.radius * 0.46);
    const raster = nodeRaster(n, theme);
    if (raster) castShape(ctx, light, raster, n.x, foot - 2, { foot: 72, scale, flip: n.seed > Math.PI });
  }
  for (const h of zone.houses) {
    contact(ctx, light, h.x + h.w / 2, h.y + h.h - 2, h.w * 0.68, h.h * 0.26, 1.2);
    const raster = getRaster(h.tent ? 'world/tent' : 'world/house', { sw: h.w, sh: h.h, roof: h.roof });
    if (raster) castShape(ctx, light, raster, h.x, h.y + h.h - 3, { foot: raster.ay + h.h, reach: 0.62 });
  }
  for (const p of landscape.landmarks) {
    if (SUNK.includes(p.kind)) continue;
    contact(ctx, light, p.x, p.y + 14, 86, 34, 0.9);
    const raster = getRaster(`landmark/${p.kind}`);
    if (!raster) continue;
    // Pietre in cerchio e carro sono bassi: la sagoma si scosta e basta
    if (FLAT.includes(p.kind)) offsetShape(ctx, light, raster, p.x, p.y, 1.4, 20);
    else castShape(ctx, light, raster, p.x, p.y + 15, { foot: raster.ay + 11, scale: 1.4, reach: 0.95 });
  }
  for (const e of zone.entrances) contact(ctx, light, e.x + 4, e.y + 28, 66, 20, 1.2);
}

export function paintGround(ctx, game, zone, theme, look) {
  const scene = new RNG(game.worldSeed).fork(`scene_${zone.id}`);
  const soft = scene.fork('look');
  const landscape = landscapeOf(zone.id);
  const tinted = Boolean(difficultyLook(game));
  ctx.save();
  ctx.lineCap = 'round';
  paintBase(ctx, look, zone, soft.fork('base'));
  if (look.ground.dunes) paintDunes(ctx, soft.fork('dunes'), look.ground.dunes);
  if (look.ground.cracks) paintCracks(ctx, soft.fork('cracks'), look.ground.cracks);
  if (look.ground.layers) paintLayers(ctx, soft.fork('layers'), look.ground.layers);
  paintPlants(ctx, soft.fork('plants'), look.ground);
  if (tinted) paintDifficulty(ctx, difficultyLook(game), soft.fork('difficulty'));

  // Stessi tracciati del disegno classico
  const roads = roadPaths(zone, scene);
  const streams = streamPaths(landscape.streams, scene);
  const colors = roadColors(look, theme, tinted);
  for (const s of streams) drawStream(ctx, s, look, game.nodes, soft.fork(`stream_${s.seed}`));
  paintVillage(ctx, zone.village, look.village, tinted ? theme.camp : look.village.base, soft.fork('village'), look.ground.dirt);
  if (look.village.warm) paintWarmth(ctx, zone.camp.fire, look.village.warm);
  for (const p of landscape.pools || []) drawPool(ctx, p, look, soft.fork('pool'));
  paintRoads(ctx, roads, colors, zone.village, soft.fork('roads'), look.ground.dirt);
  ctx.globalAlpha = 1;
  drawCrossings(ctx, crossings(roads, streams), scene.fork('crossings'), look.ice?.ford);
  drawLair(ctx, lairOf(zone, landscape), scene.fork('lair'));
  paintPlazas(ctx, zone, roads, look, colors, soft.fork('plazas'));
  paintShadows(ctx, zone, landscape, game, theme, look.light);
  drawHouses(ctx, zone, false);
  drawDifficultyProps(ctx, game);
  ctx.restore();
}
