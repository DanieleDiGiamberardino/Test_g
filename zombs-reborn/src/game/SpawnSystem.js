import { ENEMY_TYPES, ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH } from '../data/config.js';
import { createAttackTimers } from './MobAttacks.js';
import { getZone } from './ZoneSystem.js';
import { swapPop } from './gameUtils.js';
import { spawnParticles } from './Effects.js';
import { getDifficulty, getSpawnLevel, scaleMob } from './DifficultySystem.js';
import { rollElite } from './EliteSystem.js';

export function scaleToLevel(base, level) {
  const power = ENEMY_LEVEL_GROWTH ** (level - 1);
  return {
    ...base,
    level,
    hp: Math.round(base.hp * power),
    damage: Math.round(base.damage * power),
    defense: Math.round((base.defense || 0) * power),
    xp: Math.round(base.xp * ENEMY_XP_GROWTH ** (level - 1)),
  };
}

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
    timers: createAttackTimers(def),
    telegraph: null,
    hitFlash: 0,
    flankSign: Math.random() < 0.5 ? -1 : 1,
    dead: false,
  };
}

function spawnPack(game, pack) {
  const { spawn } = pack;
  const difficulty = getDifficulty(game);
  for (let i = 0; i < spawn.packSize; i++) {
    let def = ENEMY_TYPES[spawn.type];
    if (difficulty.floor) def = scaleMob(def, getSpawnLevel(game, spawn), difficulty);
    else if (spawn.levels) {
      const [lo, hi] = spawn.levels;
      def = scaleToLevel(def, lo + Math.floor(Math.random() * (hi - lo + 1)));
    }
    // Il primo del branco è il candidato capobranco
    if (i === 0) def = rollElite(def, difficulty);
    const spread = def.isBoss ? 0 : 45;
    const mob = createMob(def, pack, pack.x + (Math.random() - 0.5) * spread * 2, pack.y + (Math.random() - 0.5) * spread * 2);
    pack.alive += 1;
    game.mobs.push(mob);
  }
}

export function initSpawns(game) {
  game.mobs = [];
  game.packs = [];
  for (const spawn of getZone(game).spawns) {
    for (let i = 0; i < spawn.packs; i++) {
      const a = (i / spawn.packs) * Math.PI * 2 + 0.7;
      const r = spawn.packs > 1 ? spawn.radius * 0.65 : 0;
      const pack = { spawn, x: spawn.x + Math.cos(a) * r, y: spawn.y + Math.sin(a) * r, alive: 0, timer: 0 };
      game.packs.push(pack);
      // Un Boss appena sconfitto resta in attesa anche se la zona si rigenera
      const hold = (game.bossHold[spawn.id] || 0) - game.time;
      if (hold > 0) pack.timer = hold;
      else spawnPack(game, pack);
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
    if (m.def.isBoss) game.bossHold[m.pack.spawn.id] = game.time + m.pack.spawn.respawn;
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
