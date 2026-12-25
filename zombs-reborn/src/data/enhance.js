import { ENHANCE_COST } from './balance.js';

// Potenziamento degli slot: il livello resta allo slot anche cambiando oggetto
export const ENHANCE = {
  maxLevel: 20,
  statPerLevel: 0.06, // sulle stat base dell'oggetto, non sugli affissi
  awakeningEvery: 5,
  // Solo i passaggi di Risveglio (a +5, +10, +15, +20) chiedono anche Frammenti
  awakeningFragments: [10, 25, 50, 90],
};

export const isAwakeningStep = (level) => (level + 1) % ENHANCE.awakeningEvery === 0;

// Costo per passare da `level` a `level + 1`
export function getEnhanceCost(level) {
  const awakening = isAwakeningStep(level);
  return {
    gold: Math.round(ENHANCE_COST.gold * Math.pow(ENHANCE_COST.growth, level)),
    fragments: awakening ? ENHANCE.awakeningFragments[(level + 1) / ENHANCE.awakeningEvery - 1] || 0 : 0,
  };
}

// Bonus Risveglio: si accumula a +5, +10, +15, +20 e vale anche a slot vuoto
export const AWAKENINGS = {
  weapon: { desc: '+5% Critico', bonus: { crit: 0.05 } },
  helm:   { desc: '+8% Mana massimo', bonus: { maxManaPct: 0.08 } },
  armor:  { desc: '+8% HP massimi', bonus: { hpPct: 0.08 } },
  pants:  { desc: '+6% Difesa', bonus: { defensePct: 0.06 } },
  boots:  { desc: '+4% Velocità di movimento', bonus: { speedPct: 0.04 } },
  ring:   { desc: '-5% Cooldown', bonus: { cdr: 0.05 } },
};
