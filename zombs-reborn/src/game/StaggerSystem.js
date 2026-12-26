// Barra Stagger dei Boss e interruzione dei lanci
import { STAGGER, staggerCapacity, SKILL_BY_ID } from '../data/config.js';
import { cancelTelegraph, cancelCasts } from './TelegraphSystem.js';
import { addFloatingText, addRing } from './Effects.js';
import { obeliskNear } from './ObeliskSystem.js';
import { OBELISK } from '../data/variants.js';
import { recordStagger } from './DpsMeter.js';
import { emitCombatEvent } from './CombatEvents.js';

export const createStagger = () => ({ value: 0, breaks: 0 });

// Fuori dalle spedizioni vale il gruppo di uno; il Cacciatore del Vuoto ha la barra ridotta
export const getCapacity = (game, m) => staggerCapacity(game.dungeon?.partySize ?? game.party?.size ?? 1, m.stagger.breaks) * (m.def.staggerMult ?? 1);

function breakBoss(game, m) {
  m.stagger.value = 0;
  m.stagger.breaks += 1;
  m.broken = STAGGER.window;
  m.stun = STAGGER.window;
  if (game.dungeon) {
    cancelCasts(game, m);
    game.dungeon.metrics.breaks += 1;
  } else m.telegraph = null;
  addRing(game, m.x, m.y, m.radius + 40, '#fde68a', 0.6);
  addFloatingText(game, m.x, m.y - m.radius - 24, 'STAGGER!', '#fde68a', 1.6);
  game.sound.playShockwave();
}

// Durante la finestra di rottura la barra non si accumula
export function addStagger(game, m, amount) {
  if (!m.stagger || m.broken > 0 || m.dead) return;
  m.stagger.value += amount;
  if (m.def.dummy) recordStagger(game.meter, game.time, amount);
  if (m.stagger.value >= getCapacity(game, m) - 1e-9) breakBoss(game, m);
}

// Solo una skill lanciata a mano interrompe il lancio in corso
function interrupt(game, m) {
  const cast = game.dungeon ? m.cast : m.telegraph;
  if (!cast?.interruptible) return false;
  if (game.dungeon) {
    cancelTelegraph(game, cast);
    game.dungeon.metrics.interrupts += 1;
  } else m.telegraph = null;
  emitCombatEvent(game, 'interrupt', { mob: m });
  addFloatingText(game, m.x, m.y - m.radius - 40, 'INTERROTTO!', '#67e8f9', 1.4);
  return true;
}

// Chiamata a ogni colpo diretto dell'eroe
export function onHeroStrike(game, m, skillId) {
  if (!game.dungeon && !m.stagger) return;
  const source = skillId ? game.skillSource[skillId] : null;
  if (skillId && !source) return;
  const interrupted = Boolean(source?.manual) && interrupt(game, m);
  if (!m.stagger || m.broken > 0) return;
  let gain = interrupted ? STAGGER.interrupt * getCapacity(game, m) : 0;
  const bonus = game.dodgeState.staggerBonus;
  if (source) {
    // Un lancio pesa una volta sola, anche se colpisce più volte
    if (!source.staggered) {
      source.staggered = true;
      gain += SKILL_BY_ID[skillId].stagger * (source.manual ? 1 : STAGGER.autoFactor) + bonus;
      game.dodgeState.staggerBonus = 0;
    }
  } else {
    gain += STAGGER.basic + bonus;
    game.dodgeState.staggerBonus = 0;
  }
  addStagger(game, m, gain * (1 + (game.hero.stats.staggerPct || 0)));
}

// Scudo del Custode sugli alleati vicini e vulnerabilità dopo la rottura
export function damageFactor(game, m) {
  let factor = m.broken > 0 ? 1 + STAGGER.damageBonus : 1;
  const guard = game.mobs.find((g) => g !== m && !g.dead && g.def.aura && Math.hypot(g.x - m.x, g.y - m.y) <= g.def.aura.radius);
  if (guard) factor *= 1 - guard.def.aura.reduction;
  if (!game.dungeon && obeliskNear(game, m)) factor *= OBELISK.damageTaken;
  return factor;
}
