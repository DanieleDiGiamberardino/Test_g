import { TALENT_TUNING } from '../data/config.js';
import { hasTalent } from './TalentSystem.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { healHero } from './HeroSystem.js';
import { addFloatingText, addRing } from './Effects.js';
import { onKitCast, kitTargetModifiers, onKitHit, onKitKill, tryKitLastStand } from './kits/KitTalents.js';

// Inneschi dei talenti: ogni funzione viene chiamata dal sistema che genera l'evento

function reduceCooldowns(game, apply) {
  for (const id of Object.keys(game.skillCd)) {
    if (game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, apply(game.skillCd[id], id));
  }
}

export function onSkillCast(game, skillId) {
  onKitCast(game, skillId);
  if (hasTalent(game, 'momentum')) game.hero.empowered = true;
  if (skillId === 'warcry' && hasTalent(game, 'warlord')) {
    const { cooldownMult } = TALENT_TUNING.warlord;
    reduceCooldowns(game, (cd, id) => (id === 'warcry' ? cd : cd * cooldownMult));
  }
}

export function onChargeEnd(game) {
  if (!hasTalent(game, 'inertia')) return;
  game.hero.swingCooldown = 0;
  game.hero.sweep = true;
}

// Consuma i potenziamenti del prossimo attacco base
export function takeBasicAttack(game) {
  const hero = game.hero;
  const attack = {
    sweep: hero.sweep,
    situational: hero.empowered ? 1 + TALENT_TUNING.momentum.bonus : 1,
    bleed: hasTalent(game, 'laceration') && Math.random() < TALENT_TUNING.laceration.chance,
  };
  hero.sweep = false;
  hero.empowered = false;
  return attack;
}

export function afterBasicAttack(game) {
  if (!hasTalent(game, 'shockwave')) return;
  const { every, radius, mult } = TALENT_TUNING.shockwave;
  const hero = game.hero;
  hero.swings = (hero.swings + 1) % every;
  if (hero.swings !== 0) return;
  addRing(game, hero.x, hero.y, radius, '#fde68a');
  forEachMobInRadius(game, hero.x, hero.y, radius, (m) => damageMob(game, m, Math.max(1, Math.round(hero.stats.attack * mult)), { silent: true }));
}

// Bonus del talento contro un bersaglio: `bonus` va nel bucket, `situational` moltiplica
export function targetModifiers(game, mob) {
  let { bonus, situational } = kitTargetModifiers(game, mob);
  if (mob.bleed && hasTalent(game, 'bloodFury')) bonus += TALENT_TUNING.bloodFury.bonus;
  const { threshold, bonus: execute } = TALENT_TUNING.executioner;
  if (mob.hp < mob.maxHp * threshold && hasTalent(game, 'executioner')) situational += execute;
  return { bonus, situational };
}

export function getLifesteal(game) {
  const { lifesteal } = game.hero.stats;
  if (!(game.hero.lastStand > 0)) return lifesteal;
  const { minLifesteal, lifestealMult } = TALENT_TUNING.lastStand;
  return Math.max(minLifesteal, lifesteal * lifestealMult);
}

export function onHit(game, mob, { isCrit, dealt, bleeding }) {
  onKitHit(game, mob, { isCrit, dealt });
  const hero = game.hero;
  if (bleeding && hasTalent(game, 'bloodFury')) healHero(game, dealt * TALENT_TUNING.bloodFury.healPct);
  if (isCrit && !(hero.reflexCd > 0) && hasTalent(game, 'reflexes')) {
    const { reduce, cooldown } = TALENT_TUNING.reflexes;
    hero.reflexCd = cooldown;
    reduceCooldowns(game, (cd) => cd - reduce);
  }
}

export function onKill(game, mob, depth) {
  const hero = game.hero;
  onKitKill(game, mob, depth);
  if (hasTalent(game, 'secondWind')) healHero(game, hero.stats.maxHp * TALENT_TUNING.secondWind.healPct);
  if (hero.buffTimer > 0 && hasTalent(game, 'warMomentum')) {
    const { seconds, max } = TALENT_TUNING.warMomentum;
    const extra = Math.min(seconds, max - hero.buffExtended);
    hero.buffTimer += extra;
    hero.buffExtended += extra;
  }
  if (mob.bleed && depth < 3 && hasTalent(game, 'corpseBlast')) {
    const { radius, attackMult } = TALENT_TUNING.corpseBlast;
    const blast = Math.round(hero.stats.attack * attackMult);
    addRing(game, mob.x, mob.y, radius, '#f87171');
    forEachMobInRadius(game, mob.x, mob.y, radius, (o) => damageMob(game, o, blast, { silent: true, depth: depth + 1 }));
  }
}

export function tryLastStand(game) {
  tryKitLastStand(game);
  const hero = game.hero;
  const { threshold, shieldPct, duration, cooldown } = TALENT_TUNING.lastStand;
  const { maxHp } = hero.stats;
  if (hero.shieldCd > 0 || hero.hp <= 0 || hero.hp > maxHp * threshold || !hasTalent(game, 'lastStand')) return;
  hero.shield = Math.round(maxHp * shieldPct);
  hero.shieldTime = duration;
  hero.shieldCd = cooldown;
  hero.lastStand = duration;
  addRing(game, hero.x, hero.y, 60, '#38bdf8', 0.45);
  addFloatingText(game, hero.x, hero.y - 46, 'ULTIMA DIFESA!', '#7dd3fc');
}

export function updateTalentTimers(game, dt) {
  const hero = game.hero;
  if (hero.reflexCd > 0) hero.reflexCd -= dt;
  if (hero.lastStand > 0) hero.lastStand -= dt;
}
