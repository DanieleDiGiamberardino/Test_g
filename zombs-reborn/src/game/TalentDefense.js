import { talentsOf } from './TalentSystem.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { applyStun } from './CombatEffects.js';
import { applyState } from './ComboSystem.js';
import { addFloatingText, addRing, addShake } from './Effects.js';

// Talenti che agiscono su scudi e danno subito

export function getLifesteal(game) {
  const { lifesteal } = game.hero.stats;
  if (!(game.hero.lastStand > 0)) return lifesteal;
  const t = talentsOf(game, 'lastStand').find((n) => n.lifestealMult);
  return t ? Math.max(t.minLifesteal, lifesteal * t.lifestealMult) : lifesteal;
}

// Quota di danno che passa
export const guardFactor = (game) => (game.hero.guardTime > 0 ? 1 - game.hero.guard : 1);

// Colpo assorbito in tutto o in parte dallo scudo
export function onShieldedHit(game, source) {
  if (!source || source.dead) return;
  for (const t of talentsOf(game, 'freezeAttacker')) {
    applyStun(source, t.seconds);
    applyState(source, 'frozen', t.seconds);
  }
  for (const t of talentsOf(game, 'shieldReflect')) {
    damageMob(game, source, Math.max(1, Math.round(game.hero.stats.attack * t.mult)), { silent: true, color: '#93c5fd' });
  }
}

// Lo scudo è finito o si è rotto
export function onShieldEnd(game) {
  const { hero } = game;
  if (hero.dead) return;
  for (const t of talentsOf(game, 'shieldBurst')) {
    const blast = Math.round(hero.stats.attack * t.mult);
    addRing(game, hero.x, hero.y, t.radius, '#60a5fa', 0.45);
    addShake(game, 6);
    forEachMobInRadius(game, hero.x, hero.y, t.radius, (m) => {
      applyStun(m, t.stun);
      damageMob(game, m, blast, { silent: true, color: '#93c5fd' });
    });
  }
}

export function onOverheal(game, excess) {
  const { hero } = game;
  if (excess <= 0) return;
  for (const t of talentsOf(game, 'overheal')) {
    const cap = Math.round(hero.stats.maxHp * t.cap);
    // Uno scudo più grande, di altra fonte, non si riduce
    if (hero.shield >= cap) continue;
    hero.shield = Math.min(cap, hero.shield + excess);
    hero.shieldTime = Math.max(hero.shieldTime, t.duration);
  }
}

export function tryLastStand(game) {
  const { hero } = game;
  const { maxHp } = hero.stats;
  for (const t of talentsOf(game, 'lastStand')) {
    if (hero.shieldCd > 0 || hero.hp <= 0 || hero.hp > maxHp * t.threshold) continue;
    hero.shield = Math.round(maxHp * t.shieldPct);
    hero.shieldTime = t.duration;
    hero.shieldCd = t.cooldown;
    if (t.lifestealMult) hero.lastStand = t.duration;
    addRing(game, hero.x, hero.y, 60, '#38bdf8', 0.45);
    addFloatingText(game, hero.x, hero.y - 46, `${t.name.toUpperCase()}!`, '#7dd3fc');
  }
}

export function updateTalentTimers(game, dt) {
  const { hero } = game;
  if (hero.reflexCd > 0) hero.reflexCd -= dt;
  if (hero.healCd > 0) hero.healCd -= dt;
  if (hero.lastStand > 0) hero.lastStand -= dt;
  if (hero.guardTime > 0) hero.guardTime -= dt;
  if (hero.hasteTime > 0) {
    hero.hasteTime -= dt;
    if (hero.hasteTime <= 0) refreshHeroStats(game);
  }
}

