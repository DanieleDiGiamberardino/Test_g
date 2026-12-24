import { DUNGEON, DUNGEON_MODIFIERS } from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { damageHero } from './HeroSystem.js';
import { addRing, addShake } from './Effects.js';

// Stessi modificatori per seed e tier: si vedono prima di entrare
export function getDungeonModifiers(worldSeed, tier) {
  const rng = new RNG(worldSeed).fork(`dungeon_${tier}`);
  const pool = Object.keys(DUNGEON_MODIFIERS);
  const count = tier >= DUNGEON.secondModifierTier ? 2 : 1;
  return Array.from({ length: count }, () => pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
}

const has = (game, id) => Boolean(game.dungeon?.modifiers.includes(id));

export function onDungeonKill(game, mob) {
  if (!has(game, 'explosive')) return;
  const { radius, delay, mult } = DUNGEON_MODIFIERS.explosive;
  game.dungeon.hazards.push({ x: mob.x, y: mob.y, radius, time: delay, delay, damage: mob.def.damage * mult });
}

export function onHeroHit(game, source, raw) {
  if (!source || !has(game, 'poison')) return;
  const { duration, tick, damagePct } = DUNGEON_MODIFIERS.poison;
  const prev = game.dungeon.poison;
  game.dungeon.poison = { time: duration, tick: prev?.tick ?? tick, damage: raw * damagePct };
}

function updateHazards(game, dt) {
  const { hazards } = game.dungeon;
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.time -= dt;
    if (h.time > 0) continue;
    hazards.splice(i, 1);
    addRing(game, h.x, h.y, h.radius, '#fb923c', 0.35);
    addShake(game, 8);
    game.sound.playExplosion();
    if (Math.hypot(game.hero.x - h.x, game.hero.y - h.y) <= h.radius + game.hero.radius) damageHero(game, h.damage);
  }
}

function updatePoison(game, dt) {
  const poison = game.dungeon.poison;
  if (!poison) return;
  poison.time -= dt;
  poison.tick -= dt;
  if (poison.tick <= 0) {
    poison.tick += DUNGEON_MODIFIERS.poison.tick;
    damageHero(game, poison.damage);
  }
  if (poison.time <= 0) game.dungeon.poison = null;
}

function enrage(mob) {
  const { speedMult, damageMult, attackRateMult } = DUNGEON_MODIFIERS.frenzy;
  const { def } = mob;
  mob.frenzied = true;
  mob.def = { ...def, speed: def.speed * speedMult, damage: def.damage * damageMult, attackRate: def.attackRate * attackRateMult };
}

export function updateModifiers(game, dt) {
  updateHazards(game, dt);
  updatePoison(game, dt);
  for (const m of game.mobs) {
    if (m.dead) continue;
    if (has(game, 'frenzy') && !m.frenzied && m.hp < m.maxHp * DUNGEON_MODIFIERS.frenzy.threshold) enrage(m);
    if (has(game, 'boss_regen') && m.def.isBoss) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * DUNGEON_MODIFIERS.boss_regen.pctPerSec * dt);
  }
}
