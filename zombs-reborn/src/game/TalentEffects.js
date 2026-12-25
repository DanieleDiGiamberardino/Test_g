import { SKILL_BY_ID, getClass } from '../data/config.js';
import { talentsOf, slotTalent } from './TalentSystem.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { healHero, refreshHeroStats } from './HeroSystem.js';
import { applyBleed, pullMobs } from './CombatEffects.js';
import { hasState, applyState } from './ComboSystem.js';
import { spawnProjectile, spawnArea } from './ProjectileSystem.js';
import { giveShield } from './kits/kitUtils.js';
import { addRing } from './Effects.js';

// Inneschi dei talenti su lancio, attacco, colpo e uccisione: ogni funzione è chiamata da chi genera l'evento.
// `kind` dice la meccanica, i numeri stanno in data/talents/

const isAfflicted = (mob, state) => (state === 'bleed' ? Boolean(mob.bleed) : hasState(mob, state));

function cutCooldowns(game, apply, except = null) {
  for (const id of Object.keys(game.skillCd)) {
    if (id !== except && game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, apply(game.skillCd[id]));
  }
}

const skillAt = (game, slot) => getClass(game.hero.classId).skills[slot];

export function onSkillCast(game, skillId) {
  const hero = game.hero;
  const { slot } = SKILL_BY_ID[skillId];
  for (const t of talentsOf(game, 'empower')) hero.empowered = t.bonus;
  const reset = slotTalent(game, 'castReset', slot);
  if (reset) {
    hero.swingCooldown = 0;
    hero.empowered = 1;
  }
  const ward = slotTalent(game, 'castShield', slot);
  if (ward) {
    giveShield(game, ward.pct, ward.duration);
    if (ward.pull) pullMobs(game, ward.pull);
  }
  const snare = slotTalent(game, 'castTrap', slot);
  if (snare) {
    spawnArea(game, {
      x: hero.x, y: hero.y, radius: snare.radius, duration: 8, trap: true, style: 'trap', mult: snare.mult, stun: snare.stun,
      hit: { skill: true, states: ['stun'] },
    });
  }
  const guard = slotTalent(game, 'castGuard', slot);
  if (guard) {
    hero.guard = guard.reduce;
    hero.guardTime = guard.duration;
  }
  if (slot === 3) {
    for (const t of talentsOf(game, 'ultimateCdr')) cutCooldowns(game, (cd) => cd * t.mult, skillId);
  }
}

export function onChargeEnd(game) {
  if (!talentsOf(game, 'chargeReset').length) return;
  game.hero.swingCooldown = 0;
  game.hero.sweep = true;
}

// Ogni talento "a ogni N colpi" conta per sé
function every(game, t) {
  const count = ((game.hero.counters[t.id] || 0) + 1) % t.every;
  game.hero.counters[t.id] = count;
  return count === 0;
}

// Consuma i potenziamenti del prossimo attacco base, in mischia o a distanza
export function takeAttack(game) {
  const hero = game.hero;
  const attack = {
    sweep: hero.sweep, situational: 1 + (hero.empowered || 0), explode: 0, states: [], bleed: 0, stun: 0, chain: null, volley: null,
  };
  hero.sweep = false;
  hero.empowered = 0;
  for (const t of talentsOf(game, 'nth')) {
    if (!every(game, t)) continue;
    attack.explode = t.radius;
    attack.situational *= t.mult;
  }
  for (const t of talentsOf(game, 'nthStun')) if (every(game, t)) attack.stun = t.seconds;
  for (const t of talentsOf(game, 'nthChain')) if (every(game, t)) attack.chain = t;
  for (const t of talentsOf(game, 'nthVolley')) if (every(game, t)) attack.volley = t;
  for (const t of talentsOf(game, 'basicState')) if (Math.random() < t.chance) attack.states.push(t.state);
  for (const t of talentsOf(game, 'basicBleed')) if (Math.random() < t.chance) attack.bleed = 1;
  return attack;
}

// Bonus contro un bersaglio: `bonus` va nel bucket, `situational` moltiplica
export function targetModifiers(game, mob) {
  let bonus = 0;
  let situational = 1;
  const hero = game.hero;
  for (const t of talentsOf(game, 'stateBonus')) {
    if (t.states.some((s) => isAfflicted(mob, s))) bonus += t.bonus;
  }
  for (const t of talentsOf(game, 'carnage')) if (mob.bleed) bonus += t.bonus;
  for (const t of talentsOf(game, 'farBoss')) {
    if (mob.def.isBoss && Math.hypot(mob.x - hero.x, mob.y - hero.y) >= t.distance) bonus += t.bonus;
  }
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
  for (const t of talentsOf(game, 'stateBonus')) {
    if (t.healPct && t.states.some((s) => isAfflicted(mob, s))) healHero(game, dealt * t.healPct);
  }
  for (const t of talentsOf(game, 'carnage')) {
    if (bleeding) healHero(game, dealt * t.healPct);
    if (isCrit) applyBleed(mob, t.stacks);
  }
  if (!isCrit) return;
  for (const t of talentsOf(game, 'critPierce')) {
    if (!echo && Math.hypot(mob.x - hero.x, mob.y - hero.y) >= t.distance) impale(game, mob, t);
  }
  for (const t of talentsOf(game, 'critHeal')) {
    if (hero.healCd > 0) continue;
    hero.healCd = t.cooldown;
    healHero(game, hero.stats.maxHp * t.pct);
  }
  if (hero.reflexCd > 0) return;
  for (const t of talentsOf(game, 'critCdr')) {
    hero.reflexCd = t.cooldown;
    cutCooldowns(game, (cd) => cd - t.reduce);
  }
}

// Attizza chi sta intorno a un nemico che bruciava
export function spreadBurn(game, mob) {
  for (const t of talentsOf(game, 'spreadBurn')) {
    addRing(game, mob.x, mob.y, t.radius, '#fb923c');
    forEachMobInRadius(game, mob.x, mob.y, t.radius, (m) => { if (m !== mob) applyState(m, 'burn'); });
  }
}

export function onKill(game, mob, depth) {
  const hero = game.hero;
  const { stats } = hero;
  for (const t of talentsOf(game, 'killRestore')) {
    if (t.healPct) healHero(game, stats.maxHp * t.healPct);
    if (t.manaPct) hero.mana = Math.min(stats.maxMana, hero.mana + stats.maxMana * t.manaPct);
  }
  for (const t of talentsOf(game, 'killCdr')) {
    const { id } = skillAt(game, t.slot);
    game.skillCd[id] = Math.max(0, game.skillCd[id] - t.seconds);
  }
  for (const t of talentsOf(game, 'killHaste')) {
    const starting = !(hero.hasteTime > 0);
    hero.haste = t.atkSpeed;
    hero.hasteTime = t.duration;
    if (starting) refreshHeroStats(game);
  }
  for (const t of talentsOf(game, 'buffExtend')) {
    if (!(hero.buffTimer > 0)) continue;
    const extra = Math.min(t.seconds, t.max - hero.buffExtended);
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
    radius *= t.radiusMult || 1;
  }
  return { damage, radius };
}

export const getExtraCount = (game, slot) => slotTalent(game, 'skillExtra', slot)?.extra || 0;

