// Effetti di una skill Evoluta su chi colpisce: bonus al danno prima del colpo, stati dopo
import { applyBleed, applyStun } from '../CombatEffects.js';
import { applyState, hasState } from '../ComboSystem.js';
import { healHero } from '../HeroSystem.js';
import { resolveCollisions } from '../WorldSystem.js';

const has = (mob, state) => (state === 'bleed' ? Boolean(mob.bleed) : hasState(mob, state));

export function riderModifiers(game, mob, d) {
  const { hero } = game;
  let bonus = 0;
  let situational = 1;
  if (d.far && Math.hypot(mob.x - hero.x, mob.y - hero.y) >= d.far.distance) bonus += d.far.bonus;
  if (d.frozenBonus && hasState(mob, 'frozen')) bonus += d.frozenBonus;
  if (d.healScale) bonus += (hero.stats.healPower || 0) * d.healScale;
  if (d.defScale) bonus += (d.defScale * hero.stats.defense) / hero.stats.attack;
  if (d.execute && mob.hp < mob.maxHp * d.execute.threshold) situational += d.execute.bonus;
  if (d.detonate && has(mob, d.detonate.state)) {
    situational *= 1 + d.detonate.bonus;
    // La carica si consuma
    if (d.detonate.state !== 'bleed') mob.states[d.detonate.state] = 0;
  }
  return { bonus, situational };
}

function push(game, mob, distance) {
  if (mob.def.isBoss) return;
  const dx = mob.x - game.hero.x;
  const dy = mob.y - game.hero.y;
  const d = Math.hypot(dx, dy) || 1;
  mob.x += (dx / d) * distance;
  mob.y += (dy / d) * distance;
  resolveCollisions(game, mob);
}

// Un'uccisione restituisce parte della ricarica, una volta per lancio
function refund(game, d) {
  const cast = game.skillSource[d.id];
  if (!d.killRefund || !cast || cast.refunded) return;
  cast.refunded = true;
  game.skillCd[d.id] *= 1 - d.killRefund;
}

export function afflict(game, mob, d, { dealt, bleeding }) {
  const leech = (d.leech || 0) + (bleeding ? d.bleedLeech || 0 : 0);
  if (leech) healHero(game, dealt * leech);
  if (mob.dead) {
    refund(game, d);
    return;
  }
  if (d.bleed) applyBleed(mob, d.bleed);
  // Come la Carica: chi è stordito è pronto per la Frantumazione
  if (d.stun) {
    applyStun(mob, d.stun);
    applyState(mob, 'stun');
  }
  if (d.freeze) {
    applyStun(mob, d.freeze);
    applyState(mob, 'frozen', d.freeze);
  }
  for (const state of d.states || []) applyState(mob, state);
  if (d.weaken) mob.weaken = { time: d.weaken.duration, pct: d.weaken.pct };
  if (d.hunted) mob.hunted = { time: d.hunted.duration, pct: d.hunted.pct };
  if (d.sunder) mob.sunder = Math.max(mob.sunder || 0, d.sunder);
  if (d.slow) mob.slow = Math.max(mob.slow || 0, d.slow);
  if (d.push) push(game, mob, d.push);
}
