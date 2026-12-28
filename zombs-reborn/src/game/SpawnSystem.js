import { ENEMY_TYPES, ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH } from '../data/config.js';
import { createAttackTimers } from './MobAttacks.js';
import { getZone } from './ZoneSystem.js';
import { dragonWait } from './DragonRewards.js';
import { swapPop } from './gameUtils.js';
import { spawnParticles } from './Effects.js';
import { getDifficulty, variantRng } from './DifficultySystem.js';
import { planPack, packMember } from './VariantSystem.js';
import { initObelisks, spawnObelisk } from './ObeliskSystem.js';
import { rollElite } from './EliteSystem.js';
import { eliteMult } from './SurvivalSystem.js';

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
  if (spawn.obelisk) {
    spawnObelisk(game, pack);
    return;
  }
  const difficulty = getDifficulty(game);
  // Fuori da Normale livelli ed Élite vengono dal generatore delle varianti
  const rand = difficulty.floor ? variantRng(game) : null;
  const plan = rand ? planPack(spawn, difficulty, rand) : null;
  for (let i = 0; i < spawn.packSize; i++) {
    let def = ENEMY_TYPES[spawn.type];
    if (rand) def = packMember(game, spawn, difficulty, plan, i, rand);
    else if (spawn.levels) {
      const [lo, hi] = spawn.levels;
      // `hpMult` ritocca un'area solo in Normale: Boss troppo fragile o ingresso di regione troppo duro
      def = scaleToLevel({ ...def, hp: def.hp * (spawn.hpMult || 1) }, lo + Math.floor(Math.random() * (hi - lo + 1)));
    }
    // Il primo del branco è il candidato capobranco
    if (i === 0 && rand) def = rollElite(def, difficulty, rand, eliteMult(game.survival));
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
      const hold = ENEMY_TYPES[spawn.type].dragon && !game.party ? dragonWait(spawn.type) : (game.bossHold[spawn.id] || 0) - game.time;
      if (hold > 0) pack.timer = hold;
      else spawnPack(game, pack);
    }
  }
  initObelisks(game);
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
    if (Math.hypot(game.hero.x - pack.x, game.hero.y - pack.y) < 190 || game.party?.anyNear(pack, 190)) continue;
    spawnPack(game, pack);
    spawnParticles(game, pack.x, pack.y, '#c4b5fd', 8);
  }
}
