// Misure della spedizione in corso: servono a Maestria Attiva e Riepilogo
import { MASTERY } from '../data/config.js';

export const createRunMetrics = () => ({
  elapsed: 0, active: 0, perfectDodges: 0, parries: 0, interrupts: 0, breaks: 0, avoided: 0, chip: 0, heavy: 0,
});

// Chi sta guidando l'eroe adesso
export function isPlayingByHand(game) {
  if (game.auto.enabled) return game.auto.hold > 0;
  return game.time - game.lastManualInput <= MASTERY.inputWindow;
}

export function updateRunMetrics(game, dt) {
  const m = game.dungeon.metrics;
  m.elapsed += dt;
  if (isPlayingByHand(game)) m.active += dt;
}

export const activeRatio = (m) => (m.elapsed > 0 ? m.active / m.elapsed : 0);

// Conta l'intera spedizione: spegnere l'AFK sul finale non basta
export const earnedMastery = (m) => activeRatio(m) >= MASTERY.ratio - 1e-9
  && m.perfectDodges + m.parries >= MASTERY.perfectDodges && m.interrupts >= MASTERY.interrupts;
