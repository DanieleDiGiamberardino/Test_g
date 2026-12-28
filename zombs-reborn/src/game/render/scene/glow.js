// Luci emissive: un alone radiale pre-generato per colore, sommato con `lighter`. Nessun `shadowBlur`
import { DUNGEON, EXPEDITION_BY_ID } from '../../../data/config.js';
import { landscapeOf } from '../../../data/landscape.js';
import { getZone } from '../../ZoneSystem.js';
import { isUnlocked } from '../../DungeonSystem.js';
import { lairOf } from '../world/lairs.js';
import { noise } from '../vfx/seed.js';
import { streamPoints } from './streamPoints.js';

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

// `[{ r, color, a, dx, dy }]` per tipo di landmark o di ostacolo: i punti che nello sprite fanno luce
function regionGlows(game, zone, { landmarks = {}, nodes = {}, lair }, add) {
  const landscape = landscapeOf(zone.id);
  const each = (o, scale, list) => { for (const { dx = 0, dy = 0, r, color, a } of list || []) add(o.x + dx * scale, o.y + dy * scale, r * scale, color, a); };
  for (const p of landscape.landmarks) each(p, 1.4, landmarks[p.kind]);
  for (const n of game.nodes) each(n, n.radius / 32, nodes[n.type]);
  const nest = lair && lairOf(zone, landscape);
  if (nest) each(nest, 1, lair);
}

// Tutto ciò che all'aperto fa luce. Solo ciò che è acceso: portali aperti, archi sbloccati, Pietre scoperte
// `glows` (dal profilo, facoltativo): aloni di landmark, ostacoli, tana e corsi
export function outdoorGlows(game, now, reduced, visible, glows = null) {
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
  if (glows) regionGlows(game, zone, glows, add);
  const points = streamPoints(game, zone);
  points.lava.forEach(([x, y, k], i) => {
    if (!glows?.lava || i % 2) return;
    // Il respiro della lava: lento, e fermo con gli effetti ridotti
    const pulse = reduced ? 1 : 0.86 + 0.14 * Math.sin(now * 0.9 + i * 0.7);
    add(x, y, glows.lava.r, glows.lava.color, glows.lava.a * k * pulse);
  });
  points.shine.forEach(([x, y], i) => {
    if (!visible({ x, y }, 20)) return;
    const k = reduced ? 0.4 : Math.max(0, Math.sin(now * (0.7 + noise(5, i) * 0.8) + i * 2.4)) ** 6;
    if (k > 0.02) out.push({ x, y, r: 17, ry: 5, color: glows?.shine || '#dcf6ff', a: k * 0.75 });
  });
  return out;
}
