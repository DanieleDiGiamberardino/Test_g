import { getClass, SKILL_BY_ID } from '../../data/config.js';
import { damageMob, forEachMobInRadius } from '../CombatSystem.js';
import { healHero } from '../HeroSystem.js';
import { hasState } from '../ComboSystem.js';
import { addFloatingText, addRing } from '../Effects.js';

// Motore dei talenti di Mago, Arciere e Chierico: `kind` dice la meccanica, i numeri stanno in data/kits.
// I talenti del Guerriero non hanno `kind` e restano in TalentEffects.js

function actives(game, kind) {
  const found = [];
  for (const row of getClass(game.hero.classId).talents) {
    const pick = row.options.find((t) => t.id === game.talents[row.id]);
    if (pick?.kind === kind) found.push(pick);
  }
  return found;
}

function cutCooldowns(game, apply, except = null) {
  for (const id of Object.keys(game.skillCd)) {
    if (id !== except && game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, apply(game.skillCd[id]));
  }
}

export function onKitCast(game, skillId) {
  const hero = game.hero;
  const { slot } = SKILL_BY_ID[skillId];
  for (const t of actives(game, 'empower')) hero.kitEmpower = t.bonus;
  for (const t of actives(game, 'castReset')) {
    if (slot !== t.slot) continue;
    hero.swingCooldown = 0;
    hero.kitEmpower = 1;
  }
  for (const t of actives(game, 'ultimateCdr')) {
    if (slot === 3) cutCooldowns(game, (cd) => cd * t.mult, skillId);
  }
}

// Potenziamenti del prossimo attacco a distanza
export function takeKitAttack(game) {
  const hero = game.hero;
  const attack = { situational: 1 + (hero.kitEmpower || 0), explode: 0, states: [] };
  hero.kitEmpower = 0;
  for (const t of actives(game, 'nth')) {
    hero.swings = (hero.swings + 1) % t.every;
    if (hero.swings === 0) {
      attack.explode = t.radius;
      attack.situational *= t.mult;
    }
  }
  for (const t of actives(game, 'basicState')) {
    if (Math.random() < t.chance) attack.states.push(t.state);
  }
  return attack;
}

export function kitTargetModifiers(game, mob) {
  let bonus = 0;
  let situational = 1;
  for (const t of actives(game, 'stateBonus')) {
    if (t.states.some((s) => hasState(mob, s))) bonus += t.bonus;
  }
  for (const t of actives(game, 'execute')) {
    if (mob.hp < mob.maxHp * t.threshold) situational += t.bonus;
  }
  return { bonus, situational };
}

export function onKitHit(game, mob, { isCrit, dealt }) {
  const hero = game.hero;
  for (const t of actives(game, 'stateBonus')) {
    if (t.healPct && t.states.some((s) => hasState(mob, s))) healHero(game, dealt * t.healPct);
  }
  if (!isCrit || hero.reflexCd > 0) return;
  for (const t of actives(game, 'critCdr')) {
    hero.reflexCd = t.cooldown;
    cutCooldowns(game, (cd) => cd - t.reduce);
  }
}

export function onKitKill(game, mob, depth) {
  const hero = game.hero;
  for (const t of actives(game, 'killRestore')) {
    if (t.healPct) healHero(game, hero.stats.maxHp * t.healPct);
    if (t.manaPct) hero.mana = Math.min(hero.stats.maxMana, hero.mana + hero.stats.maxMana * t.manaPct);
  }
  for (const t of actives(game, 'buffExtend')) {
    if (!(hero.buffTimer > 0)) continue;
    const extra = Math.min(t.seconds, t.max - hero.buffExtended);
    hero.buffTimer += extra;
    hero.buffExtended += extra;
  }
  if (depth >= 3) return;
  for (const t of actives(game, 'killBlast')) {
    if (!hasState(mob, t.state)) continue;
    const blast = Math.round(hero.stats.attack * t.mult);
    addRing(game, mob.x, mob.y, t.radius, '#f87171');
    forEachMobInRadius(game, mob.x, mob.y, t.radius, (o) => damageMob(game, o, blast, { silent: true, depth: depth + 1 }));
  }
}

export function tryKitLastStand(game) {
  const hero = game.hero;
  const { maxHp } = hero.stats;
  for (const t of actives(game, 'lastStand')) {
    if (hero.shieldCd > 0 || hero.hp <= 0 || hero.hp > maxHp * t.threshold) continue;
    hero.shield = Math.round(maxHp * t.shieldPct);
    hero.shieldTime = t.duration;
    hero.shieldCd = t.cooldown;
    addRing(game, hero.x, hero.y, 60, '#38bdf8', 0.45);
    addFloatingText(game, hero.x, hero.y - 46, `${t.name.toUpperCase()}!`, '#7dd3fc');
  }
}
