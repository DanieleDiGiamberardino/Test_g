import { DUNGEON_MODIFIERS } from '../data/config.js';
import { damageHero } from './HeroSystem.js';
import { addRing, addShake } from './Effects.js';
import { checkPerfectDodge } from './DodgeSystem.js';
import { eachTarget } from './partyHooks.js';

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

export function updateHazards(game, dt) {
  const { hazards } = game.dungeon;
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.time -= dt;
    if (h.time > 0) continue;
    hazards.splice(i, 1);
    addRing(game, h.x, h.y, h.radius, '#fb923c', 0.35);
    addShake(game, 8);
    game.sound.playExplosion();
    const contains = (p) => Math.hypot(p.x - h.x, p.y - h.y) <= h.radius + game.hero.radius;
    eachTarget(game, () => {
      checkPerfectDodge(game, h, contains);
      if (contains(game.hero)) damageHero(game, h.damage, null, { label: 'Esplosione', telegraph: true });
    });
  }
}

export function updatePoison(game, dt) {
  const poison = game.dungeon.poison;
  if (!poison) return;
  poison.time -= dt;
  poison.tick -= dt;
  if (poison.tick <= 0) {
    poison.tick += DUNGEON_MODIFIERS.poison.tick;
    damageHero(game, poison.damage, null, { dodgeable: false, label: 'Veleno' });
  }
  if (poison.time <= 0) game.dungeon.poison = null;
}

export function updateModifiers(game, dt) {
  updateHazards(game, dt);
  updatePoison(game, dt);
  updateMobModifiers(game, dt);
}

function enrage(mob) {
  const { speedMult, damageMult, attackRateMult } = DUNGEON_MODIFIERS.frenzy;
  const { def } = mob;
  mob.frenzied = true;
  mob.def = { ...def, speed: def.speed * speedMult, damage: def.damage * damageMult, attackRate: def.attackRate * attackRateMult };
}

export function updateMobModifiers(game, dt) {
  for (const m of game.mobs) {
    if (m.dead) continue;
    if (has(game, 'frenzy') && !m.frenzied && m.hp < m.maxHp * DUNGEON_MODIFIERS.frenzy.threshold) enrage(m);
    if (has(game, 'boss_regen') && m.def.isBoss) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * DUNGEON_MODIFIERS.boss_regen.pctPerSec * dt);
  }
}
