// Effetti dei Poteri Leggendari: ogni funzione è chiamata dal sistema che genera l'evento.
// Senza il Potere non fanno nulla e non toccano `Math.random`
import { POWER_TUNING } from '../data/legendaryPowers.js';
import { areaAttack } from './CombatSystem.js';
import { spawnArea, spawnProjectile } from './ProjectileSystem.js';
import { applyState, hasState } from './ComboSystem.js';
import { healHero } from './HeroSystem.js';
import { giveShield } from './kits/kitUtils.js';
import { addRing } from './Effects.js';
import { eachTarget } from './partyHooks.js';

export const hasPower = (game, id) => Boolean(game.hero.stats.powers?.includes(id));

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const skillHit = (id) => ({ skill: true, skillId: id });

function emberTrail(game, def, power) {
  const { hero } = game;
  const dash = hero.dash;
  if (!dash) return;
  const { radius, duration, interval, mult, count } = POWER_TUNING.trail;
  for (let i = 1; i <= count; i++) {
    const t = (dash.time * i) / count;
    spawnArea(game, {
      x: hero.x + dash.vx * t, y: hero.y + dash.vy * t, radius, duration, interval, style: 'fire',
      mult: (mult * power) / (duration / interval), hit: skillHit(def.id),
    });
  }
}

function barrierBurst(game, def, power) {
  const { x, y } = game.hero;
  const { radius, mult } = POWER_TUNING.barrier;
  addRing(game, x, y, radius, '#a78bfa', 0.45);
  areaAttack(game, x, y, radius, mult * power, skillHit(def.id));
}

// Cure e scudi a chi sta entro `radius` dal lanciatore (in Solo, lui)
function around(game, radius, fn) {
  const at = { x: game.hero.x, y: game.hero.y };
  eachTarget(game, () => { if (dist(game.hero, at) <= radius) fn(); });
}

function healingTide(game, def, power) {
  const { duration, share } = POWER_TUNING.tide;
  const { x, y } = game.hero;
  spawnArea(game, { x, y, radius: def.radius, duration, interval: 1, delay: 1, regenPct: (def.healPct * share * power) / duration });
}

// Dopo ogni skill riuscita
const ON_CAST = {
  charge: ['emberTrail', emberTrail],
  warcry: ['longCry', (game) => { game.hero.buffTimer += POWER_TUNING.cry; }],
  shockwave: ['waveEcho', (game, def, power) => {
    const { delay, mult } = POWER_TUNING.echo;
    const { x, y } = game.hero;
    spawnArea(game, { x, y, radius: def.radius, delay, interval: 0.1, ring: '#c4b5fd', mult: def.mult * mult * power, hit: skillHit(def.id) });
  }],
  arcaneshield: ['barrierBurst', barrierBurst],
  hammer: ['mercyHammer', (game, def, power) => {
    const { radius, heal } = POWER_TUNING.hammer;
    around(game, radius, () => healHero(game, game.hero.stats.maxHp * heal * power));
  }],
  healwave: ['healingTide', healingTide],
  blessing: ['grace', (game, def, power) => {
    around(game, def.radius, () => giveShield(game, POWER_TUNING.grace.shield * power, def.duration));
  }],
};

export function onPowerCast(game, def, power) {
  const [id, effect] = ON_CAST[def.id] || [];
  if (id && hasPower(game, id)) effect(game, def, power);
}

export function powerHitBonus(game, mob, skillId) {
  const marked = hasState(mob, 'mark') || mob.mark > 0;
  const id = { pierce: 'splitPoint', rain: 'markRain' }[skillId];
  return marked && id && hasPower(game, id) ? POWER_TUNING.marked[skillId] : 0;
}

export function onPowerHit(game, mob, skillId) {
  if (skillId === 'rain' && hasPower(game, 'markRain')) applyState(mob, 'mark');
  if (skillId === 'lightbolt' && hasPower(game, 'holyBolt')) applyState(mob, 'consecrated', 3);
}

export function powerParry(game) {
  if (!hasPower(game, 'counterWave')) return;
  const { x, y } = game.hero;
  const { radius, mult } = POWER_TUNING.shock;
  addRing(game, x, y, radius, '#fde68a', 0.4);
  areaAttack(game, x, y, radius, mult, { skill: true });
}

// Moltiplicatore dell'ultimo giro: vale il 15% di tutto il Turbine
export const powerSpinMult = (game, spin) => (spin.left === 1 && hasPower(game, 'lastSpin') ? 1 + POWER_TUNING.quake * spin.ticks : 1);

export const powerJumps = (game, target) => (hasState(target, 'frozen') && hasPower(game, 'frozenChain') ? POWER_TUNING.jumps : 0);

export function powerPool(game, def, power) {
  if (def.id !== 'arcanebolt' || !hasPower(game, 'arcaneEmbers')) return undefined;
  const { duration, interval, mult } = POWER_TUNING.embers;
  return { duration, interval, mult: (def.mult * mult * power) / (duration / interval) };
}

export function powerLeapTrap(game, from, def, power) {
  if (!hasPower(game, 'leapTrap')) return;
  const { radius, mult, stun } = POWER_TUNING.trap;
  spawnArea(game, { ...from, radius, duration: 8, trap: true, style: 'trap', mult: mult * power, stun, hit: skillHit(def.id) });
}

export function powerArrows(game) {
  if (!hasPower(game, 'fullQuiver')) return 0;
  const { every, arrows } = POWER_TUNING.quiver;
  game.hero.quiver = ((game.hero.quiver || 0) + 1) % every;
  return game.hero.quiver === 0 ? arrows : 0;
}
