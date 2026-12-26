import { WORLD_SIZE, DUNGEON } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { RNG } from '../core/RNG.js';
import { MAX_ENTITY_PAD } from './gameUtils.js';

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

// Alberi e rocce non nascono su villaggio, strade e aree di spawn
export function isReserved(zone, x, y, radius) {
  const v = zone.village;
  if (Math.hypot(x - v.x, y - v.y) < v.radius + radius + 30) return true;
  for (const road of zone.roads) {
    for (let i = 1; i < road.length; i++) {
      if (distToSegment(x, y, road[i - 1], road[i]) < radius + 60) return true;
    }
  }
  return zone.spawns.some((s) => Math.hypot(x - s.x, y - s.y) < s.radius * 0.8 + radius);
}

export function generateWorld(game) {
  const zone = getZone(game);
  const rng = new RNG(game.worldSeed).fork(zone.rngKey);
  const [tall, low] = zone.nodeTypes;
  game.nodes = [];

  for (let i = 0; i < zone.treeCount; i++) {
    const type = rng.next() < zone.treeRatio ? tall : low;
    const radius = type === tall ? 32 + rng.next() * 10 : 28 + rng.next() * 10;

    for (let tries = 0; tries < 28; tries++) {
      const x = 100 + rng.next() * (WORLD_SIZE - 200);
      const y = 100 + rng.next() * (WORLD_SIZE - 200);
      if (isReserved(zone, x, y, radius)) continue;
      if (game.nodes.some((n) => Math.hypot(x - n.x, y - n.y) < radius + n.radius + 70)) continue;
      game.nodes.push({ type, x, y, radius, seed: rng.next() * Math.PI * 2 });
      break;
    }
  }

  // I sentieri si liberano dopo, per non spostare gli altri ostacoli
  const onTrail = (n) => zone.trails.some((t) => t.some((p, i) => i > 0 && distToSegment(n.x, n.y, t[i - 1], p) < n.radius + 60));
  game.nodes = game.nodes.filter((n) => !onTrail(n));
  // Sentieri verso le regioni nuove: margine stretto, quanto basta per passare
  const onGate = (n) => (zone.gateTrails || []).some((t) => t.some((p, i) => i > 0 && distToSegment(n.x, n.y, t[i - 1], p) < n.radius + 20));
  game.nodes = game.nodes.filter((n) => !onGate(n));
  game.nodeGrid.rebuild(game.nodes);
}

// Area sicura della zona corrente (villaggio o accampamento)
export function isInVillage(game, x, y, pad = 0) {
  const v = getZone(game).village;
  const r = v.radius + pad;
  return (x - v.x) ** 2 + (y - v.y) ** 2 < r * r;
}

export function resolveCollisions(game, ent) {
  ent.x = Math.max(ent.radius, Math.min(WORLD_SIZE - ent.radius, ent.x));
  ent.y = Math.max(ent.radius, Math.min(WORLD_SIZE - ent.radius, ent.y));

  if (game.dungeon) keepInArena(ent);
  game.nodeGrid.forEachNear(ent.x, ent.y, ent.radius + MAX_ENTITY_PAD, (n) => {
    const dx = ent.x - n.x;
    const dy = ent.y - n.y;
    const minD = ent.radius + n.radius * 0.75;
    const dSq = dx * dx + dy * dy;
    if (dSq < minD * minD && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      ent.x += (dx / d) * (minD - d);
      ent.y += (dy / d) * (minD - d);
    }
  });
}

function keepInArena(ent) {
  const a = DUNGEON.arena;
  const d = Math.hypot(ent.x - a.x, ent.y - a.y);
  const max = a.radius - ent.radius;
  if (d <= max) return;
  ent.x = a.x + ((ent.x - a.x) / d) * max;
  ent.y = a.y + ((ent.y - a.y) / d) * max;
}

// Avanza verso (tx, ty). Se l'entità è bloccata da un ostacolo scarta di lato.
export function steerToward(game, ent, tx, ty, speed, dt) {
  const angle = Math.atan2(ty - ent.y, tx - ent.x);
  ent.angle = angle;

  ent.stuckTimer = (ent.stuckTimer ?? 0.4) - dt;
  if (ent.stuckTimer <= 0) {
    const moved = Math.hypot(ent.x - (ent.lastX ?? -999), ent.y - (ent.lastY ?? -999));
    // Confronta solo se l'entità si stava muovendo anche nel controllo precedente
    if (moved < speed * 0.4 * 0.35 && game.time - (ent.steerAt ?? 0) < 0.6) {
      ent.flankSign = -(ent.flankSign || 1);
      ent.unstuckTimer = 0.55;
    }
    ent.stuckTimer = 0.4;
    ent.lastX = ent.x;
    ent.lastY = ent.y;
    ent.steerAt = game.time;
  }

  let moveAngle = angle;
  if (ent.unstuckTimer > 0) {
    ent.unstuckTimer -= dt;
    moveAngle = angle + (ent.flankSign || 1) * 1.3;
  }
  const step = Math.min(speed * dt, Math.hypot(tx - ent.x, ty - ent.y));
  ent.x += Math.cos(moveAngle) * step;
  ent.y += Math.sin(moveAngle) * step;
  ent.walkPhase = (ent.walkPhase || 0) + dt * 13;
  resolveCollisions(game, ent);
}
