import { ENHANCE_COST } from './balance.js';

// Potenziamento degli slot: il livello resta allo slot anche cambiando oggetto
export const ENHANCE = {
  maxLevel: 20,
  statPerLevel: 0.06, // sulle stat base dell'oggetto, non sugli affissi
  awakeningEvery: 5,
};

export function getEnhanceCost(level) {
  return {
    gold: Math.round(ENHANCE_COST.gold * Math.pow(ENHANCE_COST.growth, level)),
    fragments: 2 + Math.floor(level * 1.2),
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
