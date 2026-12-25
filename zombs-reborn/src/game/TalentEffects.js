import { talentsOf, slotTalent } from './TalentSystem.js';
import { fireProcs, slotOf } from './TalentProcs.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { healHero } from './HeroSystem.js';
import { applyBleed } from './CombatEffects.js';
import { hasState, applyState } from './ComboSystem.js';
import { spawnProjectile, spawnArea } from './ProjectileSystem.js';
import { addRing } from './Effects.js';

// Meccaniche di combattimento dei talenti; i proc a evento stanno in TalentProcs.js

const isAfflicted = (mob, state) => (state === 'bleed' ? Boolean(mob.bleed) : hasState(mob, state));

export function onSkillCast(game, skillId) {
  const hero = game.hero;
  const slot = slotOf(skillId);
  if (slotTalent(game, 'castReset', slot)) {
    hero.swingCooldown = 0;
    hero.empowered = 1;
  }
  const snare = slotTalent(game, 'castTrap', slot);
  if (snare) {
    spawnArea(game, {
      x: hero.x, y: hero.y, radius: snare.radius, duration: 8, trap: true, style: 'trap', mult: snare.mult, stun: snare.stun,
      hit: { skill: true, states: ['stun'] },
    });
  }
  fireProcs(game, 'cast', { slot, skillId });
}

export function onChargeEnd(game) {
  if (!talentsOf(game, 'chargeReset').length) return;
  game.hero.swingCooldown = 0;
  game.hero.sweep = true;
}

// Ogni talento "a ogni N colpi" conta per sé
function every(game, t) {
  const count = ((game.hero.counters[t.key] || 0) + 1) % t.every;
  game.hero.counters[t.key] = count;
  return count === 0;
}

// Consuma i potenziamenti del prossimo attacco base, in mischia o a distanza
export function takeAttack(game) {
  const hero = game.hero;
  const attack = {
    sweep: hero.sweep, situational: 1 + (hero.empowered || 0), bonus: 0, explode: 0, states: [], bleed: 0, stun: 0, chain: null, volley: null,
  };
  hero.sweep = false;
  hero.empowered = 0;
  for (const t of talentsOf(game, 'nth')) {
    if (!every(game, t)) continue;
    attack.explode = t.radius;
    attack.bonus += t.bonus;
  }
  for (const t of talentsOf(game, 'nthStun')) if (every(game, t)) attack.stun = t.seconds;
  for (const t of talentsOf(game, 'nthChain')) if (every(game, t)) attack.chain = t;
  for (const t of talentsOf(game, 'nthVolley')) if (every(game, t)) attack.volley = t;
  for (const t of talentsOf(game, 'basicState')) if (Math.random() < t.chance) attack.states.push(t.state);
  for (const t of talentsOf(game, 'basicBleed')) if (Math.random() < t.chance) attack.bleed = 3;
  fireProcs(game, 'basic');
  return attack;
}

// Bonus contro un bersaglio: `bonus` va nel bucket, `situational` moltiplica (solo l'esecuzione)
export function targetModifiers(game, mob, skillId = null) {
  let bonus = 0;
  let situational = 1;
  const hero = game.hero;
  const distance = () => Math.hypot(mob.x - hero.x, mob.y - hero.y);
  for (const t of talentsOf(game, 'stateBonus')) {
    if ((!t.boss || mob.def.isBoss) && t.states.some((s) => isAfflicted(mob, s))) bonus += t.bonus;
  }
  for (const t of talentsOf(game, 'burnStack')) if (hasState(mob, 'burn')) bonus += t.bonus * (mob.embers || 0);
  for (const t of talentsOf(game, 'skillDamage')) if (skillId && slotOf(skillId) === t.slot) bonus += t.bonus;
  for (const t of talentsOf(game, 'farBoss')) if (mob.def.isBoss && distance() >= t.distance) bonus += t.bonus;
  for (const t of talentsOf(game, 'rangeBonus')) if (distance() >= t.distance) bonus += t.bonus;
  for (const t of talentsOf(game, 'crowd')) {
    let near = 0;
    forEachMobInRadius(game, mob.x, mob.y, t.radius, () => { near += 1; });
    if (near >= t.count) bonus += t.bonus;
  }
  for (const t of talentsOf(game, 'execute')) {
    if (mob.hp < mob.maxHp * t.threshold) situational += t.bonus;
  }
  return { bonus, situational };
}

// Freccia che prosegue oltre il bersaglio; non ne genera altre
function impale(game, mob, t) {
  const { hero } = game;
  spawnProjectile(game, {
    x: mob.x, y: mob.y, angle: Math.atan2(mob.y - hero.y, mob.x - hero.x), speed: 800, range: t.range,
    style: 'arrow', color: '#f9a8d4', pierce: true, hits: new Set([mob]), mult: t.mult, hit: { echo: true },
  });
}

export function onHit(game, mob, { isCrit, dealt, bleeding, echo }) {
  const hero = game.hero;
  for (const t of talentsOf(game, 'healOnHit')) if (t.state === 'bleed' && bleeding) healHero(game, dealt * t.pct);
  for (const t of talentsOf(game, 'burnStack')) mob.embers = hasState(mob, 'burn') ? Math.min(t.max, (mob.embers || 0) + 1) : 0;
  if (!isCrit) return;
  for (const t of talentsOf(game, 'critBleed')) applyBleed(mob, t.stacks);
  const distance = Math.hypot(mob.x - hero.x, mob.y - hero.y);
  for (const t of talentsOf(game, 'critPierce')) if (!echo && distance >= t.distance) impale(game, mob, t);
  fireProcs(game, 'crit', { distance });
}

// Attizza chi sta intorno a un nemico che bruciava
export function spreadBurn(game, mob) {
  const t = talentsOf(game, 'spreadBurn')[0];
  if (!t) return;
  addRing(game, mob.x, mob.y, t.radius, '#fb923c');
  forEachMobInRadius(game, mob.x, mob.y, t.radius, (m) => { if (m !== mob) applyState(m, 'burn'); });
}

export function onKill(game, mob, depth) {
  const hero = game.hero;
  const { stats } = hero;
  fireProcs(game, 'kill');
  for (const t of talentsOf(game, 'buffExtend')) {
    if (!(hero.buffTimer > 0)) continue;
    const extra = Math.max(0, Math.min(t.seconds, t.max - hero.buffExtended));
    hero.buffTimer += extra;
    hero.buffExtended += extra;
  }
  if (hasState(mob, 'burn')) spreadBurn(game, mob);
  if (depth >= 3) return;
  for (const t of talentsOf(game, 'killBlast')) {
    if (!isAfflicted(mob, t.state)) continue;
    const blast = Math.round(stats.attack * t.mult);
    addRing(game, mob.x, mob.y, t.radius, '#f87171');
    forEachMobInRadius(game, mob.x, mob.y, t.radius, (o) => damageMob(game, o, blast, { silent: true, depth: depth + 1 }));
  }
}

// Modifiche alle Detonazioni: moltiplicatore del danno e del raggio
export function comboModifiers(game, comboId) {
  let damage = 1;
  let radius = 1;
  for (const t of talentsOf(game, 'comboBoost')) {
    if (t.combo && t.combo !== comboId) continue;
    damage += t.bonus;
    radius += t.radius || 0;
  }
  return { damage, radius };
}

export const getExtraCount = (game, slot) => slotTalent(game, 'skillExtra', slot)?.extra || 0;
