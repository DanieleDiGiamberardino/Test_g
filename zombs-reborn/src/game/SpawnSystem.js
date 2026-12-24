import { ZONE, ENEMY_TYPES } from '../data/config.js';
import { swapPop } from './gameUtils.js';
import { spawnParticles } from './Effects.js';

export function createMob(def, pack, x, y) {
  return {
    x, y, def, pack,
    homeX: x,
    homeY: y,
    radius: def.radius,
    hp: def.hp,
    maxHp: def.hp,
    angle: Math.random() * Math.PI * 2,
    state: 'idle',
    wanderTimer: Math.random() * 2,
    wanderX: x,
    wanderY: y,
    attackCooldown: 0.5,
    attackAnim: 0,
    slamCooldown: def.slam ? def.slam.cooldown : 0,
    slamWindup: 0,
    hitFlash: 0,
    flankSign: Math.random() < 0.5 ? -1 : 1,
    dead: false,
  };
}

function spawnPack(game, pack) {
  const { spawn } = pack;
  const def = ENEMY_TYPES[spawn.type];
  for (let i = 0; i < spawn.packSize; i++) {
    const spread = def.isBoss ? 0 : 45;
    const mob = createMob(def, pack, pack.x + (Math.random() - 0.5) * spread * 2, pack.y + (Math.random() - 0.5) * spread * 2);
    pack.alive += 1;
    game.mobs.push(mob);
  }
}

export function initSpawns(game) {
  game.mobs = [];
  game.packs = [];
  for (const spawn of ZONE.spawns) {
    for (let i = 0; i < spawn.packs; i++) {
      const a = (i / spawn.packs) * Math.PI * 2 + 0.7;
      const r = spawn.packs > 1 ? spawn.radius * 0.65 : 0;
      const pack = { spawn, x: spawn.x + Math.cos(a) * r, y: spawn.y + Math.sin(a) * r, alive: 0, timer: 0 };
      game.packs.push(pack);
      spawnPack(game, pack);
    }
  }
  game.mobGrid.rebuild(game.mobs);
}

export function updateSpawns(game, dt) {
  for (let i = game.mobs.length - 1; i >= 0; i--) {
    const m = game.mobs[i];
    if (!m.dead) continue;
    m.pack.alive -= 1;
    if (m.pack.alive === 0) m.pack.timer = m.pack.spawn.respawn;
    swapPop(game.mobs, i);
  }

  for (const pack of game.packs) {
    if (pack.alive > 0) continue;
    pack.timer -= dt;
    if (pack.timer > 0) continue;
    // Non far ricomparire un branco addosso all'eroe
    if (Math.hypot(game.hero.x - pack.x, game.hero.y - pack.y) < 190) continue;
    spawnPack(game, pack);
    spawnParticles(game, pack.x, pack.y, '#c4b5fd', 8);
  }
}
