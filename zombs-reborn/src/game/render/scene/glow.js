// Luci emissive: un alone radiale pre-generato per colore, sommato con `lighter`. Nessun `shadowBlur`
import { DUNGEON, EXPEDITION_BY_ID } from '../../../data/config.js';
import { landscapeOf } from '../../../data/landscape.js';
import { RNG } from '../../../core/RNG.js';
import { getZone } from '../../ZoneSystem.js';
import { isUnlocked } from '../../DungeonSystem.js';
import { roadPaths } from '../world/roads.js';
import { nearestOnRoads } from '../world/plazas.js';
import { streamPaths } from '../world/streams.js';
import { noise } from '../vfx/seed.js';

const SIZE = 128;
const sprites = new Map();

// Alone di un colore `#rrggbb`; un colore d'altro tipo diventa bianco caldo. Senza DOM è `null`
export function glowSprite(color) {
  if (typeof document === 'undefined') return null;
  const hex = /^#[\da-f]{6}$/i.test(color) ? color : '#fff4e0';
  if (!sprites.has(hex)) {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    const half = SIZE / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    // Calo dolce: nucleo pieno, poi una coda lunga senza bordo
    for (const [at, a] of [[0, 'ff'], [0.18, 'e0'], [0.36, 'a0'], [0.56, '56'], [0.78, '18'], [1, '00']]) grad.addColorStop(at, hex + a);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SIZE, SIZE);
    sprites.set(hex, canvas);
  }
  return sprites.get(hex);
}

// Tremolio di una fiamma attorno a 1, diverso per punto; fermo con gli effetti ridotti
export function flicker(x, y, now, reduced) {
  if (reduced) return 1;
  const phase = x * 0.13 + y * 0.29;
  return 1 + Math.sin(now * 8.3 + phase) * 0.05 + Math.sin(now * 19 + phase * 3) * 0.03;
}

// `glows`: { x, y, r, color, a, ry? }
export function drawGlows(ctx, glows) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const { x, y, r, ry = r, color, a } of glows) {
    const sprite = glowSprite(color);
    if (!sprite || a <= 0.004) continue;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(sprite, x - r, y - ry, r * 2, ry * 2);
  }
  ctx.restore();
}

// Punti dove l'acqua può brillare: gli stessi tracciati cotti nel terreno
let water = { key: '', points: [] };
function waterPoints(game, zone) {
  const key = `${zone.id}|${game.worldSeed}`;
  if (water.key === key) return water.points;
  const { streams, pools = [] } = landscapeOf(zone.id);
  const points = [];
  const scene = new RNG(game.worldSeed).fork(`scene_${zone.id}`);
  for (const s of streamPaths(streams, scene).filter((o) => o.kind === 'water')) {
    s.points.forEach(([x, y], i) => { if (i % 2) points.push([x, y + (noise(s.seed, i) - 0.5) * s.width * 0.6]); });
  }
  for (const p of pools) for (let i = 0; i < 7; i++) points.push([p.x + (noise(71, i) - 0.5) * p.rx * 1.3, p.y + (noise(72, i) - 0.5) * p.ry * 1.1]);
  // Non su ponti, guadi e isolotti
  const roads = roadPaths(zone, scene);
  const dry = ([x, y]) => (nearestOnRoads(roads, { x, y })?.d ?? 999) < 70 || game.nodes.some((n) => Math.hypot(n.x - x, n.y - y) < n.radius + 22);
  water = { key, points: points.filter((p) => !dry(p)) };
  return water.points;
}

// Tutto ciò che all'aperto fa luce. Solo ciò che è acceso: portali aperti, archi sbloccati, Pietre scoperte
export function outdoorGlows(game, now, reduced, visible) {
  const zone = getZone(game);
  const out = [];
  const add = (x, y, r, color, a) => { if (visible({ x, y }, r)) out.push({ x, y, r, color, a: a * flicker(x, y, now, reduced) }); };
  const { fire, forge, altar } = zone.camp;
  if (fire) {
    add(fire.x, fire.y - 4, 150 + (game.camp?.stations.fire || 1) * 10, '#ff8a2a', 0.25);
    add(fire.x, fire.y - 4, 52, '#ffb04a', 0.24);
  }
  if (forge) add(forge.x - 23, forge.y + 6, 66, '#ff8a2a', 0.34);
  if (altar) add(altar.x, altar.y - 34, 84, '#b46bff', 0.3);
  if (zone.portal && game.hero.level >= DUNGEON.unlockLevel) add(zone.portal.x, zone.portal.y - 6, 115, '#a94dff', 0.32);
  for (const e of zone.exits) add(e.x, e.y - 6, 92, '#ff9d3c', 0.24);
  for (const w of zone.waypoints) if (game.discoveredPortals?.includes(w.id)) add(w.x, w.y - 2, 88, '#58b8ff', 0.3);
  for (const e of zone.entrances) if (isUnlocked(game, e.id)) add(e.x, e.y - 8, 105, EXPEDITION_BY_ID[e.id].theme.ring, 0.24);
  waterPoints(game, zone).forEach(([x, y], i) => {
    if (!visible({ x, y }, 20)) return;
    const k = reduced ? 0.4 : Math.max(0, Math.sin(now * (0.7 + noise(5, i) * 0.8) + i * 2.4)) ** 6;
    if (k > 0.02) out.push({ x, y, r: 17, ry: 5, color: '#dcf6ff', a: k * 0.75 });
  });
  return out;
}
