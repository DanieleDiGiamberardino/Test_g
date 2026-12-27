import { voiceSkill } from '../SoundSkills.js';
import { refreshHeroStats, healHero } from '../HeroSystem.js';
import { pullMobs } from '../CombatEffects.js';
import { sees } from '../DungeonLayout.js';
import { addFloatingText, addRing } from '../Effects.js';

// Dall'eroe serve la linea di tiro; i rimbalzi (`from` diverso) passano anche dietro i pilastri
export function nearestMob(game, range, from = game.hero, skip = null) {
  let best = null;
  let bestD = range;
  for (const m of game.mobs) {
    const d = Math.hypot(m.x - from.x, m.y - from.y) - m.radius;
    if (!m.dead && !skip?.has(m) && d <= bestD && (from !== game.hero || sees(game, m))) { bestD = d; best = m; }
  }
  return best;
}

// Il bersaglio scelto se è a portata, altrimenti il più vicino; l'eroe si gira verso di lui
export function aim(game, range) {
  const hero = game.hero;
  const locked = hero.attackTarget;
  const inRange = locked && !locked.dead && Math.hypot(locked.x - hero.x, locked.y - hero.y) - locked.radius <= range && sees(game, locked);
  const target = inRange ? locked : nearestMob(game, range);
  if (target) hero.angle = Math.atan2(target.y - hero.y, target.x - hero.x);
  return target;
}

// Opzioni di un colpo da abilità, con i bonus dei Set legati allo slot
export function slotHit(game, def) {
  const { stats } = game.hero;
  return {
    skillId: def.id,
    skill: true,
    bleed: def.slot === 0 && stats.cleaveBleed ? 1 : 0,
    bonus: def.slot === 1 ? stats.chargeDamage : 0,
    mark: def.slot === 1 && stats.ashMark,
  };
}

// Set del Re dei Ratkin sulla terza abilità: attira e, con la prima runa, colpisce più forte
export function thirdSlotMods(game, def, variant, center, radius) {
  const { stats } = game.hero;
  const boosted = def.slot === 2 && stats.whirlwindPull && variant.id === def.variants[0].id;
  if (def.slot === 2 && stats.whirlwindPull) pullMobs(game, radius * 1.6 * (boosted ? stats.vortexRadiusMult : 1), center);
  return boosted ? stats.vortexDamageMult : 1;
}

// Quarta abilità: potenziamento a tempo, come il Grido di Guerra
export function startBuff(game, def, variant, power) {
  const hero = game.hero;
  hero.buffTimer = def.duration;
  hero.buffExtended = 0;
  hero.buffPower = def.atkBuff * power;
  hero.buffVariant = variant.id;
  refreshHeroStats(game);
  if (variant.shieldPct) giveShield(game, variant.shieldPct * power, def.duration);
  // Set delle Ceneri: le altre ricariche scendono
  if (hero.stats.cryRefund) {
    for (const id of Object.keys(game.skillCd)) {
      if (id !== def.id) game.skillCd[id] = Math.max(0, game.skillCd[id] - hero.stats.cryRefund);
    }
  }
  addRing(game, hero.x, hero.y, 90, '#f59e0b', 0.45, def.vfx);
  addFloatingText(game, hero.x, hero.y - 44, `${def.name.toUpperCase()}!`, '#fbbf24');
  voiceSkill(game, def.id, 'cast', 'playHeal');
}

export function giveShield(game, pct, duration) {
  const hero = game.hero;
  hero.shield = Math.max(hero.shield, Math.round(hero.stats.maxHp * pct * (1 + (hero.stats.supportPct || 0))));
  hero.shieldTime = Math.max(hero.shieldTime, duration);
}

export function heal(game, pct) {
  healHero(game, game.hero.stats.maxHp * pct);
}
