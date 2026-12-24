import {
  WORLD_SIZE,
  TILE_SIZE,
  MAX_TIER,
  TIERS,
  BUILDINGS,
  getBuildingStats,
  getUpgradeCost,
} from '../data/config.js';
import { MAX_ENTITY_PAD, circleRectOverlap } from './gameUtils.js';

export function findBuildingAt(game, wx, wy) {
  for (let i = game.buildings.length - 1; i >= 0; i--) {
    const b = game.buildings[i];
    if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return b;
  }
  return null;
}

export function selectBuild(game, buildId) {
  if (buildId && game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Costruzione solo di giorno!', '#f87171');
    return;
  }
  if (buildId && !canSelectBuilding(game, buildId)) return;
  game.selectedBuild = buildId;
  if (buildId) game.selectedEntity = null;
  game.emitHud();
}

export function selectEntity(game, b) {
  game.selectedEntity = b;
  if (b) game.selectedBuild = null;
  game.emitHud();
}

export function getStash(game) {
  for (let i = 0; i < game.buildings.length; i++) {
    if (game.buildings[i].id === 'stash') return game.buildings[i];
  }
  return null;
}

export function getStashLevel(game) {
  const s = getStash(game);
  return s ? s.level : 0;
}

export function countBuildings(game, id) {
  let c = 0;
  for (let i = 0; i < game.buildings.length; i++) if (game.buildings[i].id === id) c++;
  return c;
}

export function hasStash(game) {
  return Boolean(getStash(game));
}

export function canSelectBuilding(game, id) {
  const def = BUILDINGS[id];
  if (!def) return false;
  if (id !== 'stash' && !hasStash(game)) return false;
  return countBuildings(game, id) < def.maxCount;
}

export function canAfford(game, cost) {
  return Boolean(
    cost &&
    game.resources.wood >= cost.wood &&
    game.resources.stone >= cost.stone &&
    game.resources.gold >= cost.gold
  );
}

export function spend(game, cost) {
  game.resources.wood -= cost.wood;
  game.resources.stone -= cost.stone;
  game.resources.gold -= cost.gold;
}

export function canUpgradeBuilding(game, b) {
  if (!b || b.level >= MAX_TIER) return { ok: false, reason: 'Livello massimo raggiunto' };
  if (game.isNightLocked()) return { ok: false, reason: 'Potenziamenti solo di giorno!' };
  const ch = game.getCurrentChapter();
  if (b.level >= ch.maxTier) {
    return { ok: false, reason: `Tier ${b.level + 1} sbloccabile nel Capitolo ${ch.id + 1}!` };
  }
  if (b.id !== 'stash' && b.level >= getStashLevel(game)) {
    return { ok: false, reason: `Potenzia prima il Gold Stash al Lv.${b.level + 1}!` };
  }
  const cost = getUpgradeCost(b.def, b.level);
  if (!canAfford(game, cost)) return { ok: false, reason: 'Risorse insufficienti', cost };
  return { ok: true, cost };
}

export function upgradeBuilding(game, b, silent = false) {
  if (game.isNightLocked()) {
    if (!silent) game.addFloatingText(game.player.x, game.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
    return false;
  }
  const check = canUpgradeBuilding(game, b);
  if (!check.ok) return false;

  spend(game, check.cost);
  b.invested.wood += check.cost.wood;
  b.invested.stone += check.cost.stone;
  b.invested.gold += check.cost.gold;

  b.level += 1;
  const stats = getBuildingStats(b.def, b.level);
  const hpGain = stats.maxHp - b.maxHp;
  b.maxHp = stats.maxHp;
  b.hp = Math.min(b.maxHp, b.hp + Math.max(hpGain, Math.round(b.maxHp * 0.35)));
  b.stats = stats;
  game.zombieAI.markDirty();

  game.spawnParticles(b.cx, b.cy, TIERS[b.level].trim, 12);
  if (!silent) {
    game.sound.playUpgrade();
    game.addFloatingText(b.cx, b.y - 8, `${b.def.name} Lv.${b.level}!`, TIERS[b.level].badge);
    game.saveGame();
    game.emitHud();
  }
  return true;
}

export function upgradeAllOfTypes(game, typeIds, label) {
  if (game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
    return 0;
  }
  const stashLv = getStashLevel(game);
  const cap = Math.min(MAX_TIER, game.getCurrentChapter().maxTier);
  const targets = game.buildings
    .filter((b) => typeIds.includes(b.id) && b.level < cap && (b.id === 'stash' || b.level < stashLv))
    .sort((a, b) => a.level - b.level);

  let count = 0;
  for (const b of targets) {
    if (upgradeBuilding(game, b, true)) count += 1;
  }
  if (count > 0) {
    game.sound.playUpgrade();
    game.addFloatingText(game.player.x, game.player.y - 30, `${count} ${label} potenziati!`, '#4ade80');
    game.saveGame();
    game.emitHud();
  }
  return count;
}

export function countUpgradeableOfTypes(game, typeIds) {
  const stashLv = getStashLevel(game);
  const cap = Math.min(MAX_TIER, game.getCurrentChapter().maxTier);
  let c = 0;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (typeIds.includes(b.id) && b.level < cap && (b.id === 'stash' || b.level < stashLv)) c++;
  }
  return c;
}

export function getSingleRepairCost(game, b) {
  const missing = Math.max(0, b.maxHp - b.hp);
  return missing > 0 ? Math.max(2, Math.ceil(missing * 0.08 * game.prog.getRepairCostMult())) : 0;
}

export function repairSingleBuilding(game, b) {
  if (game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Riparazione solo di giorno!', '#f87171');
    return;
  }
  const cost = getSingleRepairCost(game, b);
  if (cost <= 0 || game.resources.gold < cost) return;
  game.resources.gold -= cost;
  b.hp = b.maxHp;
  game.sound.playPlace();
  game.spawnParticles(b.cx, b.cy, '#4ade80', 8);
  game.addFloatingText(b.cx, b.y - 6, `Riparato (-${cost}G)`, '#4ade80');
  game.saveGame();
  game.emitHud();
}

export function getRepairAllCost(game) {
  let missing = 0;
  for (let i = 0; i < game.buildings.length; i++) {
    missing += Math.max(0, game.buildings[i].maxHp - game.buildings[i].hp);
  }
  return missing > 0 ? Math.max(5, Math.ceil(missing * 0.08 * game.prog.getRepairCostMult())) : 0;
}

export function repairAllBuildings(game) {
  if (game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
    return;
  }
  const cost = getRepairAllCost(game);
  if (cost <= 0 || game.resources.gold < cost) return;
  game.resources.gold -= cost;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.hp < b.maxHp) {
      b.hp = b.maxHp;
      game.spawnParticles(b.cx, b.cy, '#4ade80', 5);
    }
  }
  game.sound.playUpgrade();
  game.addFloatingText(game.player.x, game.player.y - 28, `Base riparata (-${cost}G)`, '#4ade80');
  game.saveGame();
  game.emitHud();
}

export function getSellRefund(b) {
  return {
    wood: Math.floor(b.invested.wood * 0.65),
    stone: Math.floor(b.invested.stone * 0.65),
    gold: Math.floor(b.invested.gold * 0.65),
  };
}

export function sellBuilding(game, b) {
  if (game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
    return;
  }
  if (!b || b.id === 'stash') return;
  const idx = game.buildings.indexOf(b);
  if (idx === -1) return;

  const refund = getSellRefund(b);
  game.resources.wood += refund.wood;
  game.resources.stone += refund.stone;
  game.resources.gold += refund.gold;

  game.sound.playSell();
  game.spawnParticles(b.cx, b.cy, '#f87171', 10);
  game.addFloatingText(b.cx, b.y - 8, 'Venduto (65%)', '#fca5a5');
  game.buildings.splice(idx, 1);
  game.zombieAI.markDirty();

  if (game.selectedEntity === b) game.selectedEntity = null;
  game.saveGame();
  game.emitHud();
}

export function setTurretTargetMode(game, b, modeId) {
  if (!b || !b.def.turret) return;
  b.targetMode = modeId;
  game.sound.playPlace();
  game.saveGame();
  game.emitHud();
}

export function getPlacementPreview(game) {
  if (!game.selectedBuild) return null;
  const def = BUILDINGS[game.selectedBuild];
  const wm = game.getWorldMouse();
  const pxSize = def.size * TILE_SIZE;
  const gx = Math.floor((wm.x - pxSize / 2 + TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE;
  const gy = Math.floor((wm.y - pxSize / 2 + TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE;
  const cx = gx + pxSize / 2;
  const cy = gy + pxSize / 2;

  let valid = canAfford(game, def.cost) && canSelectBuilding(game, def.id);
  if (gx < TILE_SIZE || gy < TILE_SIZE || gx + pxSize > WORLD_SIZE - TILE_SIZE || gy + pxSize > WORLD_SIZE - TILE_SIZE) {
    valid = false;
  }
  const pdx = cx - game.player.x;
  const pdy = cy - game.player.y;
  if (pdx * pdx + pdy * pdy > 330 * 330) valid = false;

  if (!def.isDoor && !def.isTrap && circleRectOverlap(game.player.x, game.player.y, game.player.radius + 2, gx, gy, pxSize, pxSize)) {
    valid = false;
  }

  let hasRequiredNode = !def.requiresNode;
  const queryR = Math.max(pxSize, def.harvestRange || 0) + MAX_ENTITY_PAD;
  game.nodeGrid.forEachNear(cx, cy, queryR, (n) => {
    if (circleRectOverlap(n.x, n.y, n.radius * 0.62, gx, gy, pxSize, pxSize)) {
      valid = false;
    } else if (def.requiresNode && n.type === def.requiresNode) {
      const dx = cx - n.x;
      const dy = cy - n.y;
      const maxD = def.harvestRange + n.radius;
      if (dx * dx + dy * dy <= maxD * maxD) hasRequiredNode = true;
    }
  });
  if (!hasRequiredNode) valid = false;

  if (valid) {
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (gx < b.x + b.w && gx + pxSize > b.x && gy < b.y + b.h && gy + pxSize > b.y) {
        valid = false;
        break;
      }
    }
  }

  return { def, x: gx, y: gy, w: pxSize, h: pxSize, cx, cy, valid };
}

export function tryPlaceBuilding(game) {
  if (game.isNightLocked()) return;
  const p = getPlacementPreview(game);
  if (!p || !p.valid) return;

  spend(game, p.def.cost);
  const stats = getBuildingStats(p.def, 1);

  const b = {
    uid: game.nextUid++,
    id: p.def.id,
    level: 1,
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    cx: p.cx,
    cy: p.cy,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    stats,
    def: p.def,
    invested: { ...p.def.cost },
    targetMode: 'closest',
    isOpen: false,
    angle: 0,
    fireCooldown: 0,
    recoil: 0,
    hitFlash: 0,
    veinCd: 0,
    overclockTimer: 0,
    targetNode: null,
    harvestTimer: 0.25,
    harvestSwing: 0,
  };
  b.targetNode = findHarvestNode(game, b);
  game.buildings.push(b);
  game.zombieAI.markDirty();

  game.sound.playPlace();
  game.spawnParticles(p.cx, p.cy, p.def.color, 10);

  if (p.def.id === 'stash') {
    game.cycleStarted = true;
    game.selectedBuild = null;
    game.sound.playUpgrade();
    game.addFloatingText(p.cx, p.y - 10, 'BASE ATTIVATA!', '#facc15');
  } else if (countBuildings(game, p.def.id) >= p.def.maxCount) {
    game.selectedBuild = null;
  }

  game.saveGame();
  game.emitHud();
}

export function findHarvestNode(game, b) {
  if (!b.def.requiresNode) return null;
  let best = null;
  let bestDistSq = Infinity;
  game.nodeGrid.forEachNear(b.cx, b.cy, b.def.harvestRange + MAX_ENTITY_PAD, (n) => {
    if (n.type !== b.def.requiresNode) return;
    const dx = n.x - b.cx;
    const dy = n.y - b.cy;
    const maxD = b.def.harvestRange + n.radius;
    const dSq = dx * dx + dy * dy;
    if (dSq <= maxD * maxD && dSq < bestDistSq) {
      bestDistSq = dSq;
      best = n;
    }
  });
  return best;
}

export function ensureStashPlaced(game) {
  if (hasStash(game)) return;
  const def = BUILDINGS.stash;
  const pxSize = def.size * TILE_SIZE;
  const baseGx = Math.floor(game.player.x / TILE_SIZE) * TILE_SIZE;
  const baseGy = Math.floor(game.player.y / TILE_SIZE) * TILE_SIZE;

  let gx = baseGx;
  let gy = baseGy;
  let found = false;

  for (let ring = 0; ring <= 6 && !found; ring++) {
    for (let ox = -ring; ox <= ring && !found; ox++) {
      for (let oy = -ring; oy <= ring && !found; oy++) {
        const tx = Math.max(TILE_SIZE, Math.min(WORLD_SIZE - TILE_SIZE - pxSize, baseGx + ox * TILE_SIZE));
        const ty = Math.max(TILE_SIZE, Math.min(WORLD_SIZE - TILE_SIZE - pxSize, baseGy + oy * TILE_SIZE));
        const blocked = game.buildings.some(
          (b) => tx < b.x + b.w && tx + pxSize > b.x && ty < b.y + b.h && ty + pxSize > b.y
        );
        if (!blocked) { gx = tx; gy = ty; found = true; }
      }
    }
  }

  const stats = getBuildingStats(def, 1);
  const b = {
    uid: game.nextUid++,
    id: 'stash',
    level: 1,
    x: gx,
    y: gy,
    w: pxSize,
    h: pxSize,
    cx: gx + pxSize / 2,
    cy: gy + pxSize / 2,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    stats,
    def,
    invested: { wood: 0, stone: 0, gold: 0 },
    targetMode: 'closest',
    isOpen: false,
    angle: 0,
    fireCooldown: 0,
    recoil: 0,
    hitFlash: 0,
    veinCd: 0,
    overclockTimer: 0,
    targetNode: null,
    harvestTimer: 0,
    harvestSwing: 0,
  };
  game.buildings.push(b);
  game.zombieAI.markDirty();
  game.spawnParticles(b.cx, b.cy, '#facc15', 16);
  game.addFloatingText(b.cx, b.y - 12, 'STASH PIAZZATO D’EMERGENZA!', '#facc15');
}