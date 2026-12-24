import {
  WORLD_SIZE,
  NIGHT_DURATION,
  ZOMBIE_TYPES,
  getWaveDifficulty,
  WAVES_PER_CHAPTER,
} from '../data/config.js';
import { MAX_ENTITY_PAD, swapPop, circleRectOverlap } from './gameUtils.js';

export function createZombie(def, x, y, hp, damage, speed, maxHp = hp) {
  return {
    x,
    y,
    radius: def.radius,
    hp,
    maxHp,
    speed,
    damage,
    angle: 0,
    attackCooldown: 0,
    spitCooldown: 0.8 + Math.random() * 0.8,
    roarCooldown: 5.5,
    rallyTimer: 0,
    provokedTimer: 0,
    huntingExposed: false,
    retargetTimer: Math.random() * 0.35,
    targetX: x,
    targetY: y,
    flankSign: Math.random() < 0.5 ? -1 : 1,
    fused: false,
    slowTimer: 0,
    slowFactor: 0,
    hitFlash: 0,
    animSeed: Math.random() * Math.PI * 2,
    dead: false,
    def,
    targetIsAttack: false,
    attackAnim: 0,
    spitAnim: 0,
  };
}

export function planWaveFronts(game) {
  const fronts = game.dayNumber <= 2 ? 1 : game.dayNumber <= 5 ? 2 : 3;
  const base = Math.random() * Math.PI * 2;
  game.waveAngles = [];
  for (let i = 0; i < fronts; i++) {
    const spread = (i * Math.PI * 2) / fronts + (Math.random() - 0.5) * 0.55;
    game.waveAngles.push(base + spread);
  }
}

export function spawnBoss(game) {
  const stash = game.getStash();
  if (!stash) return;
  if (!game.waveAngles || game.waveAngles.length === 0) planWaveFronts(game);

  const def = ZOMBIE_TYPES.boss;
  const bossTier = Math.max(1, Math.floor(game.dayNumber / WAVES_PER_CHAPTER));
  const hp = Math.round(def.hp * (1 + (bossTier - 1) * 0.85));
  const dmg = Math.round(def.damage * (1 + (bossTier - 1) * 0.35));
  const angle = game.waveAngles[0];
  const x = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cx + Math.cos(angle) * 680));
  const y = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cy + Math.sin(angle) * 680));
  game.zombies.push(createZombie(def, x, y, hp, dmg, def.speed));
}

export function spawnOneZombie(game) {
  const stash = game.getStash();
  if (!stash) return;
  if (!game.waveAngles || game.waveAngles.length === 0) planWaveFronts(game);

  let typeKey = 'walker';
  const r = Math.random();
  if (game.dayNumber >= 5 && r < 0.14) typeKey = 'bomber';
  else if (game.dayNumber >= 4 && r < 0.28) typeKey = 'spitter';
  else if (game.dayNumber >= 3 && r < 0.44) typeKey = 'brute';
  else if (game.dayNumber >= 2 && r < 0.68) typeKey = 'runner';

  const def = ZOMBIE_TYPES[typeKey];
  const diff = getWaveDifficulty(game.dayNumber);

  const frontAngle = game.waveAngles[Math.floor(Math.random() * game.waveAngles.length)];
  const angle = frontAngle + (Math.random() - 0.5) * 0.65;
  const dist = 560 + Math.random() * 200;
  const x = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cx + Math.cos(angle) * dist));
  const y = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cy + Math.sin(angle) * dist));

  game.zombies.push(
    createZombie(
      def,
      x,
      y,
      Math.round(def.hp * diff.hpMult),
      Math.round(def.damage * diff.dmgMult),
      Math.round(def.speed * diff.speedMult)
    )
  );
}

export function startNightWave(game) {
  game.ensureStashPlaced();
  game.shopOpen = false;
  game.selectedBuild = null;
  game.selectedEntity = null;

  if (game.activeWeapon === 'pickaxe') {
    if (game.gear.sword > 0) game.activeWeapon = 'sword';
    else if (game.gear.bow > 0) game.activeWeapon = 'bow';
  }

  const isBoss = game.dayNumber % WAVES_PER_CHAPTER === 0;
  game.isNight = true;
  game.phaseTimer = NIGHT_DURATION + (isBoss ? 12 : 0);
  game.zombiesToSpawn = getWaveDifficulty(game.dayNumber).zombieCount;
  game.spawnCooldown = 0.6;

  const diff = getWaveDifficulty(game.dayNumber);
  const ch = game.getCurrentChapter();
  if (isBoss) {
    spawnBoss(game);
    game.sound.playBossSpawn();
    game.addShake(12);
    game.pushBanner(
      'boss',
      `CAPITOLO ${ch.id} • ONDATA ${game.dayNumber}`,
      'BOSS IN ARRIVO',
      `Difendi il Gold Stash • Minaccia x${diff.threat.toFixed(1)}`,
      null,
      3800
    );
  } else {
    game.sound.playNightAlarm();
    game.pushBanner(
      'night',
      `CAPITOLO ${ch.id} • ONDATA ${game.dayNumber}`,
      'CALA LA NOTTE',
      `${diff.zombieCount} Zombie in arrivo • Minaccia x${diff.threat.toFixed(1)}`,
      null,
      2600
    );
  }
  game.saveGame();
}

export function updateZombies(game, dt) {
  const stash = game.getStash();
  if (!stash) return;

  game.zombieAI.update(dt, game, stash);

  if (game.isNight && game.zombiesToSpawn > 0) {
    game.spawnCooldown -= dt;
    if (game.spawnCooldown <= 0) {
      spawnOneZombie(game);
      game.zombiesToSpawn -= 1;
      game.spawnCooldown = getWaveDifficulty(game.dayNumber).spawnInterval;
    }
  }

  game.zombieGrid.rebuild(game.zombies);

  for (let i = game.zombies.length - 1; i >= 0; i--) {
    const z = game.zombies[i];
    if (z.dead) { swapPop(game.zombies, i); continue; }

    if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt * 6);
    if (z.attackAnim > 0) z.attackAnim = Math.max(0, z.attackAnim - dt * 4.5);
    if (z.spitAnim > 0) z.spitAnim = Math.max(0, z.spitAnim - dt * 3.5);
    if (z.attackCooldown > 0) z.attackCooldown -= dt;
    if (z.spitCooldown > 0) z.spitCooldown -= dt;
    if (z.provokedTimer > 0) z.provokedTimer = Math.max(0, z.provokedTimer - dt);
    if (z.slowTimer > 0) {
      z.slowTimer = Math.max(0, z.slowTimer - dt);
      if (z.slowTimer === 0) z.slowFactor = 0;
    }
    if (z.rallyTimer > 0) z.rallyTimer = Math.max(0, z.rallyTimer - dt);

    if (z.def.isBoss && game.isNight) {
      z.roarCooldown -= dt;
      if (z.roarCooldown <= 0) {
        game.sound.playRoar();
        z.roarCooldown = 7.2;
        game.addShake(6);
        game.explosions.push({ x: z.x, y: z.y, radius: 220, color: '#c084fc', life: 0.4, maxLife: 0.4 });
        game.zombieGrid.forEachNear(z.x, z.y, 240, (ally) => {
          if (!ally.dead && ally !== z) ally.rallyTimer = 2.6;
        });
      }
    }

    if (!game.isNight) {
      z.hp -= (z.def.isBoss ? 120 : 45) * dt;
      if (Math.random() < dt * 8) game.spawnParticles(z.x, z.y, '#f97316', 2);
      if (z.hp <= 0) {
        game.spawnParticles(z.x, z.y, '#fb923c', 8);
        swapPop(game.zombies, i);
        continue;
      }
    }

    z.retargetTimer -= dt;
    if (z.retargetTimer <= 0) {
      z.retargetTimer = 0.25 + Math.random() * 0.18;
      const tgt = game.zombieAI.chooseTarget(z, game, stash);
      z.targetX = tgt.x;
      z.targetY = tgt.y;
      z.targetIsPlayer = tgt.isPlayer;
      z.huntingExposed = Boolean(tgt.huntingExposed);
      z.targetIsAttack = Boolean(tgt.isAttackTarget);
    }

    const tdx = z.targetX - z.x;
    const tdy = z.targetY - z.y;
    const tDistSq = tdx * tdx + tdy * tdy;

    z.angle = Math.atan2(tdy, tdx);

    z.fused = Boolean(z.def.explodeRadius && tDistSq < 155 * 155);
    const speedBonus = (z.rallyTimer > 0 ? 1.3 : 1) * (z.fused ? 1.32 : 1) * (z.huntingExposed ? 1.25 : 1);
    const effSpeed = z.speed * speedBonus * (1 - (z.slowFactor || 0));

    z.stuckCheckTimer = (z.stuckCheckTimer || 0.45) - dt;
    if (z.stuckCheckTimer <= 0) {
      z.stuckCheckTimer = 0.45;
      const movedSq = (z.x - (z.lastX ?? z.x)) ** 2 + (z.y - (z.lastY ?? z.y)) ** 2;
      if (movedSq < 64 && z.attackCooldown <= 0 && !z.def.spitRange) {
        z.flankSign = -(z.flankSign || 1);
        z.unstuckTimer = 0.65;
      }
      z.lastX = z.x;
      z.lastY = z.y;
    }

    if (z.unstuckTimer > 0) {
      z.unstuckTimer = Math.max(0, z.unstuckTimer - dt);
      const sidestep = z.angle + z.flankSign * 1.15;
      z.x += Math.cos(sidestep) * effSpeed * 0.85 * dt;
      z.y += Math.sin(sidestep) * effSpeed * 0.85 * dt;
    } else if (z.def.spitRange && z.targetIsAttack && tDistSq <= z.def.spitRange * z.def.spitRange) {
      if (z.spitCooldown <= 0) {
        z.spitCooldown = z.def.attackRate;
        z.spitAnim = 1.0;
        game.sound.playSpit();
        game.enemyProjectiles.push({
          x: z.x + Math.cos(z.angle) * (z.radius + 6),
          y: z.y + Math.sin(z.angle) * (z.radius + 6),
          vx: Math.cos(z.angle) * 340,
          vy: Math.sin(z.angle) * 340,
          damage: z.damage,
          radius: 6,
          life: 1.05,
        });
      } else if (z.targetIsPlayer && tDistSq < 135 * 135) {
        z.x -= Math.cos(z.angle) * effSpeed * 0.55 * dt;
        z.y -= Math.sin(z.angle) * effSpeed * 0.55 * dt;
      } else {
        const strafeAng = z.angle + z.flankSign * (Math.PI / 2);
        z.x += Math.cos(strafeAng) * effSpeed * 0.35 * dt;
        z.y += Math.sin(strafeAng) * effSpeed * 0.35 * dt;
      }
    } else {
      const moveAng = z.def.id === 'runner' && tDistSq > 110 * 110 ? z.angle + z.flankSign * 0.24 : z.angle;
      z.x += Math.cos(moveAng) * effSpeed * dt;
      z.y += Math.sin(moveAng) * effSpeed * dt;
    }

    game.zombieGrid.forEachNear(z.x, z.y, z.radius + MAX_ENTITY_PAD, (o) => {
      if (o === z || o.dead) return;
      const dx = z.x - o.x;
      const dy = z.y - o.y;
      const minD = z.radius + o.radius;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (minD - d) * 0.5;
        const nx = dx / d;
        const ny = dy / d;
        z.x += nx * push;
        z.y += ny * push;
        o.x -= nx * push;
        o.y -= ny * push;
      }
    });

    game.nodeGrid.forEachNear(z.x, z.y, z.radius + MAX_ENTITY_PAD, (n) => {
      const dx = z.x - n.x;
      const dy = z.y - n.y;
      const minD = z.radius + n.radius * 0.65;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const ny = dy / d;
        const push = minD - d;
        z.x += nx * push;
        z.y += ny * push;
        const slide = effSpeed * 0.45 * dt * z.flankSign;
        z.x += -ny * slide;
        z.y += nx * slide;
      }
    });

    const px = z.x - game.player.x;
    const py = z.y - game.player.y;
    const pMin = z.radius + game.player.radius;
    const pDistSq = px * px + py * py;
    if (pDistSq < pMin * pMin && pDistSq > 0.0001) {
      if (z.def.explodeRadius) {
        game.detonateBomber(z);
        if (game.gameOver) return;
        continue;
      }
      const pDist = Math.sqrt(pDistSq);
      const push = pMin - pDist;
      z.x += (px / pDist) * push;
      z.y += (py / pDist) * push;
      if (game.dashTimer <= 0 && z.attackCooldown <= 0) {
        z.attackCooldown = z.def.attackRate;
        z.attackAnim = 1.0;
        if (game.damagePlayer(z.damage, 'Sei stato sopraffatto dall’orda di zombie!')) return;
      }
    }

    const zRadSq = z.radius * z.radius;
    for (let bIdx = game.buildings.length - 1; bIdx >= 0; bIdx--) {
      const b = game.buildings[bIdx];
      const closestX = Math.max(b.x, Math.min(z.x, b.x + b.w));
      const closestY = Math.max(b.y, Math.min(z.y, b.y + b.h));
      const dx = z.x - closestX;
      const dy = z.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < zRadSq) {
        if (b.def.isTrap) {
          game.damageZombie(z, b.stats.trapDps * dt, true);
          z.slowTimer = Math.max(z.slowTimer, 0.25);
          z.slowFactor = Math.max(z.slowFactor, 0.25);
          b.hp -= (z.def.isBoss ? 18 : 6) * dt;
          if (Math.random() < dt * 5) game.spawnParticles(z.x, z.y, '#cbd5e1', 1);
          if (b.hp <= 0) {
            if (game.selectedEntity === b) game.selectedEntity = null;
            game.buildings.splice(bIdx, 1);
            game.zombieAI.markDirty();
          }
          if (z.dead) break;
          continue;
        }

        if (z.def.explodeRadius) {
          game.detonateBomber(z);
          if (game.gameOver) return;
          break;
        }

        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const push = z.radius - dist;
          z.x += (dx / dist) * push;
          z.y += (dy / dist) * push;
        }
        if (z.attackCooldown <= 0) {
          z.attackCooldown = z.def.attackRate;
          z.attackAnim = 1.0;
          game.spawnParticles(closestX, closestY, b.def.color, 5);
          if (game.damageBuilding(b, z.damage, 'Il tuo Gold Stash è stato distrutto!', z)) return;
        }
      }
    }
  }

  for (let i = game.enemyProjectiles.length - 1; i >= 0; i--) {
    const ep = game.enemyProjectiles[i];
    ep.x += ep.vx * dt;
    ep.y += ep.vy * dt;
    ep.life -= dt;

    let hit = false;
    const pdx = game.player.x - ep.x;
    const pdy = game.player.y - ep.y;
    const pRad = game.player.radius + ep.radius;
    if (pdx * pdx + pdy * pdy < pRad * pRad) {
      hit = true;
      if (game.damagePlayer(ep.damage, 'Sei stato sciolto dall’acido di uno Sputatore!', '#a3e635')) return;
    }

    if (!hit) {
      for (let bIdx = game.buildings.length - 1; bIdx >= 0; bIdx--) {
        const b = game.buildings[bIdx];
        if (!b.def.isTrap && circleRectOverlap(ep.x, ep.y, ep.radius, b.x, b.y, b.w, b.h)) {
          hit = true;
          game.spawnParticles(ep.x, ep.y, '#a3e635', 6);
          if (game.damageBuilding(b, ep.damage, 'Gli Sputatori hanno distrutto il tuo Gold Stash!')) return;
          break;
        }
      }
    }

    if (hit || ep.life <= 0) swapPop(game.enemyProjectiles, i);
  }
}