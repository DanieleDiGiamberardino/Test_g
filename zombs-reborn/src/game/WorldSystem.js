import { WORLD_SIZE, DAY_DURATION } from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { MAX_ENTITY_PAD, circleRectOverlap } from './gameUtils.js';

export function getBaseSafeRadius(game) {
  const stash = game.getStash();
  if (!stash) return 0;

  let maxReach = 240;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.id === 'stash' || b.def.isTrap) continue;
    const d = Math.hypot(b.cx - stash.cx, b.cy - stash.cy);
    if (d <= 560) {
      const extra = b.stats.lightRadius > 0 ? b.stats.lightRadius * 0.45 : Math.max(b.w, b.h) * 0.5 + 95;
      maxReach = Math.max(maxReach, d + extra);
    }
  }
  return Math.min(680, Math.round(maxReach));
}

export function isPlayerSafeInsideBase(game) {
  const stash = game.getStash();
  if (!stash) return true;
  const safeR = getBaseSafeRadius(game);
  const dx = game.player.x - stash.cx;
  const dy = game.player.y - stash.cy;
  return dx * dx + dy * dy <= safeR * safeR;
}

export function generateWorld(game) {
  const rng = new RNG(game.worldSeed).fork('world');
  const center = WORLD_SIZE / 2;
  const treeRatio = game.getCurrentChapter().treeRatio;
  game.nodes = [];

  for (let i = 0; i < 135; i++) {
    const type = rng.next() < treeRatio ? 'tree' : 'stone';
    const radius = type === 'tree' ? 32 + rng.next() * 10 : 28 + rng.next() * 10;
    const maxAmount = type === 'tree' ? 140 : 160;

    let x = 0;
    let y = 0;
    let valid = false;
    for (let tries = 0; tries < 28; tries++) {
      x = 120 + rng.next() * (WORLD_SIZE - 240);
      y = 120 + rng.next() * (WORLD_SIZE - 240);
      const cdx = x - center;
      const cdy = y - center;
      if (cdx * cdx + cdy * cdy < 230 * 230) continue;

      valid = true;
      for (let j = 0; j < game.nodes.length; j++) {
        const n = game.nodes[j];
        const minD = radius + n.radius + 70;
        const ndx = x - n.x;
        const ndy = y - n.y;
        if (ndx * ndx + ndy * ndy < minD * minD) {
          valid = false;
          break;
        }
      }
      if (valid) break;
    }

    if (valid) {
      game.nodes.push({
        type,
        x,
        y,
        radius,
        amount: maxAmount,
        maxAmount,
        hitFlash: 0,
        wobble: 0,
        seed: rng.next() * Math.PI * 2,
      });
    }
  }

  game.nodeGrid.rebuild(game.nodes);
  game.renderer.invalidateWorldCache();
}

export function harvestNode(game, n, rawAmount) {
  if (!n || (n.amount ?? 1) <= 0) return 0;
  const taken = Math.min(n.amount, rawAmount);
  n.amount -= taken;
  if (n.amount <= 0) {
    const idx = game.nodes.indexOf(n);
    if (idx !== -1) game.nodes.splice(idx, 1);
    game.nodeGrid.rebuild(game.nodes);
    game.zombieAI.markDirty();
    game.renderer.invalidateWorldCache();
    game.spawnParticles(n.x, n.y, n.type === 'tree' ? '#4d7c0f' : '#94a3b8', 14);
    for (let i = 0; i < game.buildings.length; i++) {
      if (game.buildings[i].targetNode === n) {
        game.buildings[i].targetNode = game.findHarvestNode(game.buildings[i]);
      }
    }
  }
  return taken;
}

export function respawnNodes(game, count = 4) {
  if (game.nodes.length >= 135) return;
  const stash = game.getStash();
  const cx = stash ? stash.cx : WORLD_SIZE / 2;
  const cy = stash ? stash.cy : WORLD_SIZE / 2;
  const safeR = stash ? getBaseSafeRadius(game) + 90 : 280;
  const treeRatio = game.getCurrentChapter().treeRatio;
  let added = 0;

  for (let k = 0; k < count && game.nodes.length < 135; k++) {
    const type = Math.random() < treeRatio ? 'tree' : 'stone';
    const radius = type === 'tree' ? 32 + Math.random() * 10 : 28 + Math.random() * 10;
    const maxAmount = type === 'tree' ? 140 : 160;

    for (let tries = 0; tries < 24; tries++) {
      const x = 120 + Math.random() * (WORLD_SIZE - 240);
      const y = 120 + Math.random() * (WORLD_SIZE - 240);
      if ((x - cx) ** 2 + (y - cy) ** 2 < safeR * safeR) continue;

      let valid = true;
      for (let j = 0; j < game.nodes.length; j++) {
        const n = game.nodes[j];
        const minD = radius + n.radius + 70;
        if ((x - n.x) ** 2 + (y - n.y) ** 2 < minD * minD) { valid = false; break; }
      }
      if (!valid) continue;

      for (let j = 0; j < game.buildings.length; j++) {
        const b = game.buildings[j];
        if (circleRectOverlap(x, y, radius + 30, b.x, b.y, b.w, b.h)) { valid = false; break; }
      }
      if (!valid) continue;

      game.nodes.push({
        type, x, y, radius,
        amount: maxAmount, maxAmount,
        hitFlash: 0, wobble: 0,
        seed: Math.random() * Math.PI * 2,
      });
      added++;
      break;
    }
  }

  if (added > 0) {
    game.nodeGrid.rebuild(game.nodes);
    game.zombieAI.markDirty();
    game.renderer.invalidateWorldCache();
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (b.def.requiresNode && !b.targetNode) b.targetNode = game.findHarvestNode(b);
    }
  }
}

export function resolvePlayerCollisions(game) {
  const p = game.player;
  p.x = Math.max(p.radius, Math.min(WORLD_SIZE - p.radius, p.x));
  p.y = Math.max(p.radius, Math.min(WORLD_SIZE - p.radius, p.y));

  game.nodeGrid.forEachNear(p.x, p.y, p.radius + MAX_ENTITY_PAD, (n) => {
    const dx = p.x - n.x;
    const dy = p.y - n.y;
    const minD = p.radius + n.radius * 0.82;
    const dSq = dx * dx + dy * dy;
    if (dSq < minD * minD && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      const push = minD - d;
      p.x += (dx / d) * push;
      p.y += (dy / d) * push;
    }
  });

  const pRadSq = p.radius * p.radius;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.def.isDoor || b.def.isTrap) continue;
    const closestX = Math.max(b.x, Math.min(p.x, b.x + b.w));
    const closestY = Math.max(b.y, Math.min(p.y, b.y + b.h));
    const dx = p.x - closestX;
    const dy = p.y - closestY;
    const dSq = dx * dx + dy * dy;
    if (dSq < pRadSq && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      const push = p.radius - d;
      p.x += (dx / d) * push;
      p.y += (dy / d) * push;
    }
  }
}

export function advanceChapter(game) {
  const ch = game.getCurrentChapter();
  let rWood = 0;
  let rStone = 0;
  let rGold = 0;

  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    rWood += Math.floor((b.invested.wood || 0) * 0.8);
    rStone += Math.floor((b.invested.stone || 0) * 0.8);
    rGold += Math.floor((b.invested.gold || 0) * 0.8);
  }

  game.resources.wood += rWood;
  game.resources.stone += rStone;
  game.resources.gold += rGold;

  game.buildings = [];
  game.zombies = [];
  game.zombiesToSpawn = 0;
  game.selectedBuild = null;
  game.selectedEntity = null;
  game.clearTransientEffects();

  game.cycleStarted = true;
  game.minedNodeInfo = null;
  game.isNight = false;
  game.nightAlpha = 0;
  game.phaseTimer = DAY_DURATION;

  game.player.x = WORLD_SIZE / 2;
  game.player.y = WORLD_SIZE / 2;
  game.player.hp = game.player.maxHp;
  game.camera.x = game.player.x;
  game.camera.y = game.player.y;

  game.worldSeed = new RNG(game.worldSeed).fork(`chapter_${ch.id}`).seed;
  game.renderer.setTheme(ch.theme);
  generateWorld(game);
  game.zombieAI.markDirty();

  game.sound.playLevelUp();
  game.addFloatingText(game.player.x, game.player.y - 54, `CAPITOLO ${ch.id}: ${ch.name.toUpperCase()}!`, ch.accent);
  if (rWood + rStone + rGold > 0) {
    game.addFloatingText(game.player.x, game.player.y - 28, `RIMBORSO 80%: +${rWood}L +${rStone}P +${rGold}G`, '#fde047');
  }
  game.pushBanner(
    'chapter',
    `CAPITOLO ${ch.id} SBLOCCATO`,
    ch.name,
    `Max Tier ${ch.maxTier} • Risorse x${ch.resourceMult} • Rimborso 80%: +${rWood}L +${rStone}P +${rGold}G`,
    ch.accent,
    4600
  );
  game.planWaveFronts();
  game.saveGame(`Cap.${ch.id} — ${ch.name}`);
  game.emitHud();
}