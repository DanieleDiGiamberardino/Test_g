import { TIERS, SHOP_ITEMS } from '../data/config.js';
import { MAX_ENTITY_PAD, swapPop, circleRectOverlap } from './gameUtils.js';

export function damagePlayer(game, rawDmg, deathMsg, particleColor = '#ef4444') {
  const finalDmg = Math.max(1, Math.round(rawDmg * (1 - game.getPlayerDamageReduction())));
  game.player.hp = Math.max(0, game.player.hp - finalDmg);
  game.player.hitFlash = 1.0;
  game.sound.playPlayerHurt();
  game.addShake(9);
  game.spawnParticles(game.player.x, game.player.y, particleColor, 6);
  if (game.player.hp <= 0) {
    game.triggerGameOver(deathMsg);
    return true;
  }
  return false;
}

export function damageBuilding(game, b, dmg, deathMsg, attacker = null) {
  b.hp -= dmg;
  b.hitFlash = 1.0;

  if (attacker && !attacker.dead) {
    const thorns = game.prog.getThornsPct();
    if (thorns > 0) damageZombie(game, attacker, Math.max(1, Math.round(dmg * thorns)), true);
  }

  const veins = game.prog.getMods().wallBloodVeins || 0;
  if (veins > 0 && (!b.veinCd || b.veinCd <= 0)) {
    b.veinCd = 0.75;
    const baseAng = attacker ? Math.atan2(attacker.y - b.cy, attacker.x - b.cx) : Math.random() * Math.PI * 2;
    const veinDmg = Math.max(12, Math.round(18 * game.prog.getTurretDmgMult()));
    for (let k = 0; k < veins; k++) {
      const a = baseAng + (k * Math.PI * 2) / veins;
      spawnProjectileVolley(game, {
        x: b.cx + Math.cos(a) * 20,
        y: b.cy + Math.sin(a) * 20,
        angle: a,
        speed: 520,
        damage: veinDmg,
        radius: 5,
        color: '#ef4444',
        life: 0.65,
        noSplit: true,
      });
    }
  }

  if (b.hp <= 0) {
    game.sound.playExplosion();
    game.spawnParticles(b.cx, b.cy, '#ef4444', 16);
    const wasStash = b.id === 'stash';
    if (game.selectedEntity === b) game.selectedEntity = null;
    const idx = game.buildings.indexOf(b);
    if (idx !== -1) game.buildings.splice(idx, 1);
    game.zombieAI.markDirty();
    if (wasStash) {
      game.triggerGameOver(deathMsg);
      return true;
    }
  }
  return false;
}

export function spawnProjectileVolley(game, {
  x,
  y,
  angle,
  speed,
  damage,
  radius,
  color,
  splash = 0,
  slow = 0,
  slowDuration = 0,
  life = 1,
  isCrit = false,
  fromHero = false,
  isSubShot = false,
  noSplit = false,
}) {
  if (game.projectiles.length > 180) return;
  const mods = game.prog.getMods();
  const totalShots = isSubShot || noSplit ? 1 : 1 + (mods.split || 0);
  const spreadStep = 0.16;
  const effSplash = splash > 0 ? splash + (mods.explodeRadiusAdd || 0) : 0;
  const effRadius = Math.max(3, Math.round(radius * (isSubShot ? 0.72 : mods.projSizeMult || 1)));

  for (let s = 0; s < totalShots; s++) {
    const offset = (s - (totalShots - 1) / 2) * spreadStep;
    const a = angle + offset;
    game.projectiles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      speed,
      damage,
      isCrit,
      fromHero,
      isSubShot,
      radius: effRadius,
      color,
      splash: effSplash,
      slow,
      slowDuration,
      life,
      pierceLeft: effSplash > 0 ? 0 : (mods.pierce || 0),
      bounceLeft: mods.bounce || 0,
      homing: mods.homing || 0,
      teslaChain: mods.teslaChain || 0,
      solarHalo: mods.solarHalo || 0,
      haloTick: 0,
      knockback: mods.projKnockback || 0,
      clusterSplit: isSubShot ? 0 : (mods.clusterSplit || 0),
      hitIds: new Set(),
    });
  }
}

export function triggerGlitterBomb(game, x, y, radius) {
  if (!game.prog.getMods().glitterBombs || Math.random() >= 0.35) return;
  game.resources.gold += 6;
  game.addFloatingText(x, y - 16, '+6G', '#facc15');
  game.spawnParticles(x, y, '#fde047', 8);
  const rSq = (radius + 32) * (radius + 32);
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.def.isTrap || b.hp >= b.maxHp) continue;
    const dx = b.cx - x;
    const dy = b.cy - y;
    if (dx * dx + dy * dy <= rSq) {
      b.hp = Math.min(b.maxHp, b.hp + 8);
    }
  }
}

export function triggerTeslaChain(game, sourceZombie, baseDmg, maxJumps) {
  if (!maxJumps || maxJumps <= 0) return;
  const hit = new Set([sourceZombie]);
  let cur = sourceZombie;
  const jumpDmg = Math.max(4, Math.round(baseDmg * 0.55));
  const maxSq = 165 * 165;

  for (let j = 0; j < maxJumps; j++) {
    let next = null;
    let bestSq = maxSq;
    game.zombieGrid.forEachNear(cur.x, cur.y, 165 + MAX_ENTITY_PAD, (z) => {
      if (z.dead || hit.has(z)) return;
      const dx = z.x - cur.x;
      const dy = z.y - cur.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestSq) { bestSq = dSq; next = z; }
    });
    if (!next) break;
    hit.add(next);
    game.lightnings.push({ x1: cur.x, y1: cur.y, x2: next.x, y2: next.y, life: 0.16, maxLife: 0.16 });
    damageZombie(game, next, jumpDmg, true);
    cur = next;
  }
}

export function performAttack(game) {
  const atkSpd = game.prog.getHeroAtkSpeedMult();

  if (game.activeWeapon === 'bow' && game.gear.bow > 0) {
    const cfg = SHOP_ITEMS.bow.levels[game.gear.bow - 1];
    const { dmg, isCrit } = game.rollHeroDamage(cfg.damage);
    game.player.swingTimer = 0.16;
    game.player.swingCooldown = cfg.cooldown / atkSpd;
    game.player.slowMoveTimer = 0.28;
    game.sound.playArrow();
    spawnProjectileVolley(game, {
      x: game.player.x + Math.cos(game.player.angle) * 24,
      y: game.player.y + Math.sin(game.player.angle) * 24,
      angle: game.player.angle,
      speed: cfg.speed,
      damage: dmg,
      isCrit,
      fromHero: true,
      radius: isCrit ? 7 : 5,
      color: isCrit ? '#facc15' : cfg.color,
      life: cfg.range / cfg.speed + 0.12,
    });
    return;
  }

  if (game.activeWeapon === 'sword' && game.gear.sword > 0) {
    const cfg = SHOP_ITEMS.sword.levels[game.gear.sword - 1];
    const mods = game.prog.getMods();
    game.player.swingTimer = 0.20;
    game.player.swingCooldown = cfg.cooldown / atkSpd;
    game.sound.playSwordSlash();
    game.slashes.push({
      x: game.player.x,
      y: game.player.y,
      angle: game.player.angle,
      radius: cfg.range,
      color: cfg.color,
      life: 0.16,
      maxLife: 0.16,
    });

    const halfArc = 0.40;
    const targets = [];
    game.zombieGrid.forEachNear(game.player.x, game.player.y, cfg.range + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - game.player.x;
      const dy = z.y - game.player.y;
      const maxD = cfg.range + z.radius;
      const dSq = dx * dx + dy * dy;
      if (dSq <= maxD * maxD) {
        let diff = Math.atan2(dy, dx) - game.player.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= halfArc) targets.push({ z, dSq, dx, dy });
      }
    });

    targets.sort((a, b) => a.dSq - b.dSq);
    const maxHits = (cfg.pierce || 2) + (mods.pierce || 0);
    for (let i = 0; i < Math.min(maxHits, targets.length); i++) {
      const { z, dx, dy } = targets[i];
      const kb = z.def.isBoss ? cfg.knockback * 0.22 : cfg.knockback;
      const ang = Math.atan2(dy, dx);
      z.x += Math.cos(ang) * kb;
      z.y += Math.sin(ang) * kb;
      const { dmg, isCrit } = game.rollHeroDamage(cfg.damage);
      damageZombie(game, z, dmg, false, { isCrit, fromHero: true });
      if (mods.teslaChain > 0) triggerTeslaChain(game, z, dmg, mods.teslaChain);
    }
    return;
  }

  const pick = SHOP_ITEMS.pickaxe.levels[game.gear.pickaxe - 1];
  const mods = game.prog.getMods();
  const yld = Math.round(pick.yield * game.prog.getHarvestMult() * game.getCurrentChapter().resourceMult);
  game.player.swingTimer = 0.22;
  game.player.swingCooldown = pick.cooldown;

  const hitX = game.player.x + Math.cos(game.player.angle) * 40;
  const hitY = game.player.y + Math.sin(game.player.angle) * 40;
  const hitRadius = 32;

  if (mods.anvilOverclock) {
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      if (!b.stats.turret) continue;
      if (circleRectOverlap(hitX, hitY, hitRadius + 4, b.x, b.y, b.w, b.h)) {
        const wasActive = (b.overclockTimer || 0) > 4.8;
        b.overclockTimer = 6.0;
        b.hitFlash = 0.65;
        if (!wasActive) {
          game.sound.playUpgrade();
          game.spawnParticles(b.cx, b.cy, '#f97316', 10);
          game.addFloatingText(b.cx, b.y - 8, 'SOVRACCARICO x2!', '#fb923c');
        }
        break;
      }
    }
  }

  let repairTarget = null;
  let bestMissing = 0;
  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.hp >= b.maxHp) continue;
    if (circleRectOverlap(hitX, hitY, hitRadius + 4, b.x, b.y, b.w, b.h)) {
      const missing = b.maxHp - b.hp;
      if (missing > bestMissing) {
        bestMissing = missing;
        repairTarget = b;
      }
    }
  }

  if (repairTarget) {
    let paid = Boolean(mods.freeManualRepair);
    if (!paid) {
      if (game.resources.wood >= 1) { game.resources.wood -= 1; paid = true; }
      else if (game.resources.stone >= 1) { game.resources.stone -= 1; paid = true; }
      else if (game.resources.gold >= 2) { game.resources.gold -= 2; paid = true; }
    }

    if (paid) {
      const rawHeal = (pick.repairHp || 16) * (mods.manualRepairMult || 1);
      const heal = Math.min(repairTarget.maxHp - repairTarget.hp, rawHeal);
      repairTarget.hp += heal;
      repairTarget.hitFlash = 0.55;
      game.sound.playPlace();
      game.spawnParticles(repairTarget.cx, repairTarget.cy, '#4ade80', 6);
      game.addFloatingText(repairTarget.cx, repairTarget.y - 6, `+${Math.round(heal)} HP`, '#4ade80');
      game.emitHud();
    } else {
      game.addFloatingText(game.player.x, game.player.y - 26, 'Servono 1L / 1P / 2G!', '#f87171');
    }
    return;
  }

  game.zombieGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (z) => {
    if (z.dead) return;
    const dx = z.x - hitX;
    const dy = z.y - hitY;
    const minD = z.radius + hitRadius;
    if (dx * dx + dy * dy < minD * minD) {
      const kb = z.def.isBoss ? 4 : 14;
      const ang = Math.atan2(z.y - game.player.y, z.x - game.player.x);
      z.x += Math.cos(ang) * kb;
      z.y += Math.sin(ang) * kb;
      const { dmg, isCrit } = game.rollHeroDamage(pick.damage);
      damageZombie(game, z, dmg, false, { isCrit, fromHero: true });
    }
  });

  if (!game.isNightLocked()) {
    const hitNodes = [];
    game.nodeGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (n) => {
      const dx = n.x - hitX;
      const dy = n.y - hitY;
      const minD = n.radius + hitRadius - 4;
      if (dx * dx + dy * dy < minD * minD) hitNodes.push(n);
    });

    for (let i = 0; i < hitNodes.length; i++) {
      const n = hitNodes[i];
      n.hitFlash = 1.0;
      n.wobble = 1.0;
      const got = game.harvestNode(n, yld);
      if (got <= 0) continue;
      game.minedNodeInfo = {
        type: n.type,
        amount: Math.max(0, Math.round(n.amount)),
        maxAmount: n.maxAmount || (n.type === 'tree' ? 140 : 160),
        timer: 2.6,
      };
      if (n.type === 'tree') {
        game.resources.wood += got;
        game.sound.playChop();
        game.spawnParticles(n.x, n.y, '#854d0e', 6);
        game.addFloatingText(n.x, n.y - n.radius * 0.6, `+${got} Legno`, '#fde047');
      } else {
        game.resources.stone += got;
        game.sound.playMine();
        game.spawnParticles(n.x, n.y, '#cbd5e1', 6);
        game.addFloatingText(n.x, n.y - n.radius * 0.6, `+${got} Pietra`, '#e2e8f0');
      }
      game.emitHud();
    }
  }
}

export function damageZombie(game, z, dmg, silent = false, opts = {}) {
  z.hp -= dmg;
  z.hitFlash = 1.0;
  if (opts.fromHero) z.provokedTimer = 2.2;

  if (opts.isCrit) {
    game.addFloatingText(z.x, z.y - 22, `CRIT ${dmg}!`, '#fb923c');
  }

  if (!silent) {
    game.sound.playHitZombie();
    game.spawnParticles(z.x, z.y, z.def.id === 'boss' ? '#c084fc' : '#84cc16', 4);
  }

  if (z.hp <= 0 && !z.dead) {
    const mods = game.prog.getMods();
    game.addDecal(z.x, z.y, z.def.isBoss ? 26 : 11 + Math.random() * 5, z.def.isBoss ? 'boss' : 'ichor');
    if (z.def.isBoss) game.addShake(16);
    z.dead = true;
    game.kills += 1;
    const gold = Math.round(z.def.goldDrop * game.prog.getGoldDropMult() * game.getCurrentChapter().goldMult);
    const xp = Math.round((z.def.isBoss ? 120 : Math.max(8, z.def.goldDrop * 2)) * game.prog.getXpMult());
    game.resources.gold += gold;
    game.gainXp(xp);

    const vamp = game.prog.getVampHeal();
    if (vamp > 0) {
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + (z.def.isBoss ? vamp * 2 : vamp));
    }

    if (mods.goldHealChance > 0 && game.player.hp < game.player.maxHp && Math.random() < mods.goldHealChance) {
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 4);
      game.spawnParticles(game.player.x, game.player.y, '#facc15', 6);
      game.addFloatingText(game.player.x, game.player.y - 24, '+4 HP', '#fde047');
    }

    if (mods.midasSlowBonus && z.slowTimer > 0) {
      game.resources.gold += gold;
      const stash = game.getStash();
      if (stash && stash.hp < stash.maxHp) stash.hp = Math.min(stash.maxHp, stash.hp + 4);
    }

    if (mods.waspOnKill > 0 && game.wasps.length < 18) {
      const waspDmg = Math.max(16, Math.round(28 * game.getHeroDamageMult()));
      for (let w = 0; w < mods.waspOnKill && game.wasps.length < 18; w++) {
        const a = Math.random() * Math.PI * 2;
        game.wasps.push({
          x: z.x + Math.cos(a) * 10,
          y: z.y + Math.sin(a) * 10,
          vx: Math.cos(a) * 90,
          vy: Math.sin(a) * 90,
          damage: waspDmg,
          life: 10,
        });
      }
    }

    if (mods.tarOnKill) {
      if (game.puddles.length >= 22) game.puddles.shift();
      game.puddles.push({ x: z.x, y: z.y, radius: 42, life: 5.0, maxLife: 5.0 });
    }

    const chainDepth = opts.chainDepth || 0;
    if (mods.explodeOnKillPct > 0 && chainDepth < 3) {
      const blastR = 82 + (mods.explodeRadiusAdd || 0);
      const blastDmg = Math.max(8, Math.round(z.maxHp * mods.explodeOnKillPct));
      if (chainDepth === 0) game.sound.playExplosion();
      game.addShake(chainDepth === 0 ? 7 : 4);
      game.explosions.push({ x: z.x, y: z.y, radius: blastR, color: '#fb923c', life: 0.28, maxLife: 0.28 });
      triggerGlitterBomb(game, z.x, z.y, blastR);
      game.spawnParticles(z.x, z.y, '#f97316', 14);
      game.zombieGrid.forEachNear(z.x, z.y, blastR + MAX_ENTITY_PAD, (oz) => {
        if (oz === z || oz.dead) return;
        const dx = oz.x - z.x;
        const dy = oz.y - z.y;
        const maxD = blastR + oz.radius;
        if (dx * dx + dy * dy <= maxD * maxD) {
          damageZombie(game, oz, blastDmg, true, { chainDepth: chainDepth + 1 });
        }
      });
    }

    game.spawnParticles(z.x, z.y, z.def.isBoss ? '#c084fc' : '#4d7c0f', z.def.isBoss ? 32 : 12);
    game.addFloatingText(
      z.x,
      z.y - 12,
      z.def.isBoss ? `BOSS SCONFITTO! +${gold}G` : `+${gold}G`,
      z.def.isBoss ? '#e9d5ff' : '#facc15'
    );
    if (z.def.isBoss) game.sound.playUpgrade();
  }
}

export function detonateBomber(game, z) {
  if (z.dead) return;
  z.dead = true;
  const rad = z.def.explodeRadius || 85;
  game.sound.playExplosion();
  game.addShake(15);
  game.addDecal(z.x, z.y, rad * 0.55, 'scorch');
  game.explosions.push({ x: z.x, y: z.y, radius: rad, color: '#ef4444', life: 0.34, maxLife: 0.34 });
  game.spawnParticles(z.x, z.y, '#fb923c', 22);

  const pdx = game.player.x - z.x;
  const pdy = game.player.y - z.y;
  const pMax = rad + game.player.radius;
  if (pdx * pdx + pdy * pdy <= pMax * pMax) {
    if (damagePlayer(game, z.damage * 0.7, 'Un Kamikaze ti ha fatto saltare in aria!')) return;
  }

  for (let i = game.buildings.length - 1; i >= 0; i--) {
    const b = game.buildings[i];
    if (!b.def.isTrap && circleRectOverlap(z.x, z.y, rad, b.x, b.y, b.w, b.h)) {
      if (damageBuilding(game, b, z.damage, 'Un Kamikaze ha distrutto il tuo Gold Stash!')) return;
    }
  }
}

export function pickTurretTarget(game, b) {
  const range = b.stats.turret.range;
  const rangeSq = range * range;
  let best = null;
  let bestScore = -Infinity;

  game.zombieGrid.forEachNear(b.cx, b.cy, range + MAX_ENTITY_PAD, (z) => {
    if (z.dead) return;
    const dx = z.x - b.cx;
    const dy = z.y - b.cy;
    const dSq = dx * dx + dy * dy;
    if (dSq > rangeSq) return;

    let score = -dSq;
    if (b.targetMode === 'strongest') score = z.hp * 10000 - dSq * 0.001;
    else if (b.targetMode === 'weakest') score = -z.hp * 10000 - dSq * 0.001;
    else if (b.targetMode === 'fastest') score = z.speed * 10000 - dSq * 0.001;
    if (b.id === 'frost' && z.slowTimer <= 0.2) score += 220000;

    if (score > bestScore) {
      bestScore = score;
      best = z;
    }
  });
  return best;
}

export function spawnClusterShards(game, pr) {
  const baseA = Math.atan2(pr.vy, pr.vx);
  const subDmg = Math.max(5, Math.round(pr.damage * 0.45));
  for (let c = 0; c < pr.clusterSplit; c++) {
    const a = baseA + (c * Math.PI * 2) / pr.clusterSplit + 0.5;
    spawnProjectileVolley(game, {
      x: pr.x,
      y: pr.y,
      angle: a,
      speed: (pr.speed || 500) * 0.85,
      damage: subDmg,
      radius: Math.max(3, pr.radius * 0.7),
      color: pr.color,
      life: 0.38,
      isSubShot: true,
    });
  }
}

export function updateTurrets(game, dt) {
  game.zombieGrid.rebuild(game.zombies);

  const mods = game.prog.getMods();
  const tDmgMult = game.prog.getTurretDmgMult();
  const tSpdMult = game.prog.getTurretSpeedMult();
  const doorSq = 68 * 68;
  const repairRangeSq = 120 * 120;

  for (let i = 0; i < game.buildings.length; i++) {
    const b = game.buildings[i];
    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
    if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);
    if (b.veinCd > 0) b.veinCd = Math.max(0, b.veinCd - dt);
    if (b.overclockTimer > 0) b.overclockTimer = Math.max(0, b.overclockTimer - dt);

    if (b.def.isDoor) {
      const dx = game.player.x - b.cx;
      const dy = game.player.y - b.cy;
      b.isOpen = dx * dx + dy * dy < doorSq;
    }
    if (b.harvestSwing > 0) b.harvestSwing = Math.max(0, b.harvestSwing - dt * 4.5);
    if (b.targetNode) {
      b.angle = Math.atan2(b.targetNode.y - b.cy, b.targetNode.x - b.cx);
      if (game.isNight) {
        b.harvestTimer -= dt;
        if (b.harvestTimer <= 0) {
          const node = b.targetNode;
          node.wobble = 0.85;
          node.hitFlash = 0.7;
          const hitX = node.x - Math.cos(b.angle) * (node.radius * 0.75);
          const hitY = node.y - Math.sin(b.angle) * (node.radius * 0.75);
          game.spawnParticles(hitX, hitY, b.id === 'lumber' ? '#b45309' : '#cbd5e1', 4);
          game.harvestNode(node, 2);
        }
      }
    }
    if (!b.stats.turret) continue;

    if (game.isNight && mods.turretAutoRepair > 0) {
      const healAmt = mods.turretAutoRepair * dt;
      for (let j = 0; j < game.buildings.length; j++) {
        const adj = game.buildings[j];
        if (adj.def.isTrap || adj.hp >= adj.maxHp) continue;
        const dx = adj.cx - b.cx;
        const dy = adj.cy - b.cy;
        if (dx * dx + dy * dy <= repairRangeSq) {
          adj.hp = Math.min(adj.maxHp, adj.hp + healAmt);
          if (Math.random() < dt * 2.2) game.spawnParticles(adj.cx, adj.cy, '#4ade80', 1);
        }
      }
    }

    if (b.fireCooldown > 0) b.fireCooldown -= dt;
    const target = pickTurretTarget(game, b);
    if (target) {
      b.angle = Math.atan2(target.y - b.cy, target.x - b.cx);
      if (b.fireCooldown <= 0) {
        const t = b.stats.turret;
        const ocMult = b.overclockTimer > 0 ? 2.0 : 1.0;
        b.fireCooldown = t.fireRate / (tSpdMult * ocMult);
        b.recoil = 1.0;

        if (b.id === 'cannon') game.sound.playCannon();
        else if (b.id === 'frost') game.sound.playFrost();
        else game.sound.playArrow();

        spawnProjectileVolley(game, {
          x: b.cx + Math.cos(b.angle) * 26,
          y: b.cy + Math.sin(b.angle) * 26,
          angle: b.angle,
          speed: t.projSpeed,
          damage: Math.max(1, Math.round(t.damage * tDmgMult * (b.overclockTimer > 0 ? 1.25 : 1))),
          radius: t.projRadius,
          color: b.overclockTimer > 0 ? '#fb923c' : b.id === 'frost' ? '#7dd3fc' : b.level >= 5 ? TIERS[b.level].trim : t.projColor,
          splash: t.splash,
          slow: t.slow || 0,
          slowDuration: t.slowDuration || 0,
          life: t.range / t.projSpeed + 0.15,
        });
      }
    }
  }

  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const pr = game.projectiles[i];

    if (pr.homing > 0) {
      let nearest = null;
      let bestSq = 250 * 250;
      game.zombieGrid.forEachNear(pr.x, pr.y, 250 + MAX_ENTITY_PAD, (z) => {
        if (z.dead || (pr.hitIds && pr.hitIds.has(z))) return;
        const dx = z.x - pr.x;
        const dy = z.y - pr.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestSq) { bestSq = dSq; nearest = z; }
      });
      if (nearest) {
        const curAng = Math.atan2(pr.vy, pr.vx);
        const wantAng = Math.atan2(nearest.y - pr.y, nearest.x - pr.x);
        let diff = wantAng - curAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (3.5 + pr.homing * 5.5) * dt;
        const newAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
        const spd = pr.speed || Math.hypot(pr.vx, pr.vy);
        pr.vx = Math.cos(newAng) * spd;
        pr.vy = Math.sin(newAng) * spd;
      }
    }

    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;

    if (pr.solarHalo > 0) {
      pr.haloTick = (pr.haloTick || 0) - dt;
      if (pr.haloTick <= 0) {
        pr.haloTick = 0.12;
        const haloR = pr.radius + 40;
        const haloDmg = Math.max(4, Math.round(pr.damage * 0.24));
        game.zombieGrid.forEachNear(pr.x, pr.y, haloR + MAX_ENTITY_PAD, (z) => {
          if (z.dead) return;
          const dx = z.x - pr.x;
          const dy = z.y - pr.y;
          const maxD = haloR + z.radius;
          if (dx * dx + dy * dy <= maxD * maxD) {
            damageZombie(game, z, haloDmg, true);
          }
        });
      }
    }

    let hitTarget = null;
    game.zombieGrid.forEachNear(pr.x, pr.y, pr.radius + MAX_ENTITY_PAD, (z) => {
      if (hitTarget || z.dead || (pr.hitIds && pr.hitIds.has(z))) return;
      const dx = z.x - pr.x;
      const dy = z.y - pr.y;
      const minD = z.radius + pr.radius;
      if (dx * dx + dy * dy < minD * minD) hitTarget = z;
    });

    if (hitTarget) {
      if (pr.hitIds) pr.hitIds.add(hitTarget);

      if (pr.splash > 0) {
        const isFrost = pr.slow > 0;
        if (!isFrost) {
          game.sound.playExplosion();
          game.addShake(6);
          game.addDecal(pr.x, pr.y, pr.splash * 0.32, 'scorch');
          triggerGlitterBomb(game, pr.x, pr.y, pr.splash);
        }
        game.explosions.push({
          x: pr.x,
          y: pr.y,
          radius: pr.splash,
          color: isFrost ? '#38bdf8' : '#fb923c',
          life: 0.28,
          maxLife: 0.28,
        });
        game.spawnParticles(pr.x, pr.y, isFrost ? '#bae6fd' : '#fb923c', isFrost ? 10 : 14);
        game.zombieGrid.forEachNear(pr.x, pr.y, pr.splash + MAX_ENTITY_PAD, (oz) => {
          if (oz.dead) return;
          const dx = oz.x - pr.x;
          const dy = oz.y - pr.y;
          const maxD = pr.splash + oz.radius;
          if (dx * dx + dy * dy <= maxD * maxD) {
            if (isFrost) {
              const bossResist = oz.def.isBoss ? 0.5 : 1;
              oz.slowTimer = Math.max(oz.slowTimer, pr.slowDuration * bossResist);
              oz.slowFactor = Math.max(oz.slowFactor, pr.slow * bossResist);
            }
            damageZombie(game, oz, pr.damage);
          }
        });
      } else {
        damageZombie(game, hitTarget, pr.damage, false, { isCrit: pr.isCrit, fromHero: pr.fromHero });
      }

      if (pr.knockback > 0 && !hitTarget.dead) {
        const kb = hitTarget.def.isBoss ? pr.knockback * 0.2 : pr.knockback;
        const spd = pr.speed || Math.hypot(pr.vx, pr.vy) || 1;
        hitTarget.x += (pr.vx / spd) * kb;
        hitTarget.y += (pr.vy / spd) * kb;
      }
      if (pr.teslaChain > 0) {
        triggerTeslaChain(game, hitTarget, pr.damage, pr.teslaChain);
      }

      if (pr.pierceLeft > 0) {
        pr.pierceLeft -= 1;
        game.spawnParticles(pr.x, pr.y, '#e2e8f0', 3);
      } else if (pr.bounceLeft > 0) {
        let nextTarget = null;
        let bestSq = 230 * 230;
        game.zombieGrid.forEachNear(pr.x, pr.y, 230 + MAX_ENTITY_PAD, (oz) => {
          if (oz.dead || (pr.hitIds && pr.hitIds.has(oz))) return;
          const dx = oz.x - pr.x;
          const dy = oz.y - pr.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestSq) { bestSq = dSq; nextTarget = oz; }
        });

        if (nextTarget) {
          pr.bounceLeft -= 1;
          const ang = Math.atan2(nextTarget.y - pr.y, nextTarget.x - pr.x);
          const spd = pr.speed || Math.hypot(pr.vx, pr.vy);
          pr.vx = Math.cos(ang) * spd;
          pr.vy = Math.sin(ang) * spd;
          pr.life = Math.max(pr.life, 0.45);
          game.spawnParticles(pr.x, pr.y, '#c084fc', 5);
        } else {
          if (pr.clusterSplit > 0) spawnClusterShards(game, pr);
          swapPop(game.projectiles, i);
        }
      } else {
        if (pr.clusterSplit > 0) spawnClusterShards(game, pr);
        swapPop(game.projectiles, i);
      }
    } else if (pr.life <= 0) {
      swapPop(game.projectiles, i);
    }
  }

  for (let i = game.explosions.length - 1; i >= 0; i--) {
    game.explosions[i].life -= dt;
    if (game.explosions[i].life <= 0) swapPop(game.explosions, i);
  }
  for (let i = game.slashes.length - 1; i >= 0; i--) {
    game.slashes[i].life -= dt;
    if (game.slashes[i].life <= 0) swapPop(game.slashes, i);
  }
}

export function updateRelicEntities(game, dt) {
  const mods = game.prog.getMods();

  for (let i = game.puddles.length - 1; i >= 0; i--) {
    const pd = game.puddles[i];
    pd.life -= dt;
    if (pd.life <= 0) { swapPop(game.puddles, i); continue; }
    game.zombieGrid.forEachNear(pd.x, pd.y, pd.radius + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - pd.x;
      const dy = z.y - pd.y;
      const maxD = pd.radius + z.radius;
      if (dx * dx + dy * dy <= maxD * maxD) {
        z.slowTimer = Math.max(z.slowTimer, 0.3);
        z.slowFactor = Math.max(z.slowFactor, 0.45);
        damageZombie(game, z, 6 * dt, true);
      }
    });
  }

  for (let i = game.wasps.length - 1; i >= 0; i--) {
    const w = game.wasps[i];
    w.life -= dt;
    if (w.life <= 0) { swapPop(game.wasps, i); continue; }

    let target = null;
    let bestSq = 460 * 460;
    game.zombieGrid.forEachNear(w.x, w.y, 460 + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - w.x;
      const dy = z.y - w.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestSq) { bestSq = dSq; target = z; }
    });

    if (target) {
      const ang = Math.atan2(target.y - w.y, target.x - w.x);
      w.vx += (Math.cos(ang) * 340 - w.vx) * Math.min(1, dt * 7);
      w.vy += (Math.sin(ang) * 340 - w.vy) * Math.min(1, dt * 7);
    } else {
      const ang = Math.atan2(game.player.y - w.y, game.player.x - w.x) + 0.9;
      w.vx += (Math.cos(ang) * 190 - w.vx) * Math.min(1, dt * 4);
      w.vy += (Math.sin(ang) * 190 - w.vy) * Math.min(1, dt * 4);
    }

    w.x += w.vx * dt;
    w.y += w.vy * dt;

    if (target) {
      const dx = target.x - w.x;
      const dy = target.y - w.y;
      const hitD = target.radius + 9;
      if (dx * dx + dy * dy <= hitD * hitD) {
        damageZombie(game, target, w.damage, false, { fromHero: true });
        game.spawnParticles(w.x, w.y, '#ef4444', 6);
        swapPop(game.wasps, i);
      }
    }
  }

  const orbCount = mods.orbitals || 0;
  if (orbCount > 0) {
    game.orbitalAngle = (game.orbitalAngle || 0) + dt * 3.1;
    const orbR = 54;
    for (let o = 0; o < orbCount; o++) {
      const a = game.orbitalAngle + (o * Math.PI * 2) / orbCount;
      const ox = game.player.x + Math.cos(a) * orbR;
      const oy = game.player.y + Math.sin(a) * orbR;

      for (let i = game.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = game.enemyProjectiles[i];
        const dx = ep.x - ox;
        const dy = ep.y - oy;
        if (dx * dx + dy * dy <= (ep.radius + 14) * (ep.radius + 14)) {
          game.spawnParticles(ep.x, ep.y, '#38bdf8', 8);
          swapPop(game.enemyProjectiles, i);
        }
      }

      game.zombieGrid.forEachNear(ox, oy, 20 + MAX_ENTITY_PAD, (z) => {
        if (z.dead) return;
        const dx = z.x - ox;
        const dy = z.y - oy;
        const minD = z.radius + 11;
        if (dx * dx + dy * dy <= minD * minD) {
          damageZombie(game, z, 36 * dt, true);
        }
      });
    }
  }

  for (let i = game.lightnings.length - 1; i >= 0; i--) {
    game.lightnings[i].life -= dt;
    if (game.lightnings[i].life <= 0) swapPop(game.lightnings, i);
  }
}