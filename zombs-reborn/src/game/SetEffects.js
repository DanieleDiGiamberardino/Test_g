import { SET_TUNING } from '../data/config.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { gainXp, refreshHeroStats } from './HeroSystem.js';
import { addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';
import { formatNumber } from '../core/format.js';

// Meccaniche dei Set da spedizione: ogni funzione è chiamata dal sistema che genera l'evento

// Colpo diretto dell'eroe: marchio, cariche del Cercatore e contatore del Vuoto
export function onSetHit(game, mob, { isCrit, skill }) {
  const hero = game.hero;
  const { skillMark, hunter } = hero.stats;
  if (skill && skillMark && !mob.dead) mob.mark = SET_TUNING.mark.duration;
  if (hunter && isCrit) {
    hero.hunterStacks = Math.min(SET_TUNING.hunter.max, hero.hunterStacks + 1);
    hero.hunterTime = SET_TUNING.hunter.duration;
    refreshHeroStats(game);
  }
  countVoidHit(game, mob);
  game.party?.onSetHit(mob);
}

// Ogni 10° colpo del portatore (in squadra contano anche quelli degli alleati)
export function countVoidHit(game, mob) {
  const hero = game.hero;
  if (!hero.stats.voidBurst) return;
  const { every, mult, radius } = SET_TUNING.voidBurst;
  hero.voidHits = (hero.voidHits + 1) % every;
  if (hero.voidHits !== 0) return;
  addRing(game, mob.x, mob.y, radius, '#c084fc', 0.45);
  addShake(game, 7);
  const blast = Math.round(hero.stats.attack * mult);
  forEachMobInRadius(game, mob.x, mob.y, radius, (m) => damageMob(game, m, blast, { silent: true, color: '#e9d5ff' }));
}

export function onSetSkill(game) {
  const hero = game.hero;
  if (!hero.stats.eclipse) return;
  hero.eclipseTime = SET_TUNING.eclipse.duration;
  refreshHeroStats(game);
}

// Globo di XP del Set del Sapiente
export function onSetKill(game, mob) {
  const { xpOrb } = game.hero.stats;
  if (!(xpOrb > 0) || !mob.def.xp) return;
  const xp = gainXp(game, Math.max(1, mob.def.xp * xpOrb));
  spawnParticles(game, mob.x, mob.y, '#38bdf8', 6);
  addFloatingText(game, mob.x, mob.y - 26, `+${formatNumber(xp)} XP`, '#7dd3fc', 0.9);
}

export function updateSetTimers(game, dt) {
  const hero = game.hero;
  let expired = false;
  if (hero.hunterTime > 0) {
    hero.hunterTime -= dt;
    if (hero.hunterTime <= 0) { hero.hunterStacks = 0; expired = true; }
  }
  if (hero.eclipseTime > 0) {
    hero.eclipseTime -= dt;
    if (hero.eclipseTime <= 0) expired = true;
  }
  if (expired) refreshHeroStats(game);
}
