import { talentsOf } from './TalentSystem.js';
import { fireProcs, updateProcs } from './TalentProcs.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { applyStun } from './CombatEffects.js';
import { applyState } from './ComboSystem.js';
import { addRing, addShake } from './Effects.js';

// Talenti che agiscono su scudi e danno subito

// Il tetto del 10% è già applicato nelle stat
export const getLifesteal = (game) => game.hero.stats.lifesteal;

// Quota di danno che passa
export const guardFactor = (game) => 1 - game.hero.stats.damageReduction;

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
  fireProcs(game, 'shieldEnd');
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
  const shields = talentsOf(game, 'overheal');
  if (!shields.length) return;
  const cap = Math.round(hero.stats.maxHp * Math.max(...shields.map((t) => t.cap)));
  const duration = Math.max(...shields.map((t) => t.duration));
  // Uno scudo più grande, di altra fonte, non si riduce
  if (hero.shield < cap) {
    hero.shield = Math.min(cap, hero.shield + excess);
    hero.shieldTime = Math.max(hero.shieldTime, duration);
  }
  fireProcs(game, 'overheal');
}

export function onDamaged(game) {
  fireProcs(game, 'damaged');
  fireProcs(game, 'lowHp');
}

export const updateTalentTimers = updateProcs;
