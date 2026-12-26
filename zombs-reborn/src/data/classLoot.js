// Loot per classe: pesi Smart-Party e implicita d'arma. Valgono per armi e Anelli Leggendari
import { CLASS_IDS } from './classes.js';

// Quota della propria classe, degli alleati (in tutto) e delle assenti, per numero di altre classi presenti
export const CLASS_WEIGHTS = [
  { own: 0.85, allies: 0, absent: 0.15 },
  { own: 0.6, allies: 0.3, absent: 0.1 },
  { own: 0.55, allies: 0.35, absent: 0.1 },
];

// `party` = classi presenti in squadra. `even`: "Bottino di tutte le classi"
export function classWeights(own, party = [own], even = false) {
  if (even) return Object.fromEntries(CLASS_IDS.map((id) => [id, 1 / CLASS_IDS.length]));
  const allies = new Set(party.filter((id) => id !== own));
  const row = CLASS_WEIGHTS[Math.min(allies.size, CLASS_WEIGHTS.length - 1)];
  const absent = CLASS_IDS.length - 1 - allies.size;
  return Object.fromEntries(CLASS_IDS.map((id) => {
    if (id === own) return [id, row.own + (absent ? 0 : row.absent)];
    return [id, allies.has(id) ? row.allies / allies.size : row.absent / absent];
  }));
}

// Una delle due, tirata al drop. `value` = valore di un'arma Leggendaria
export const CLASS_IMPLICITS = {
  warrior: [{ key: 'defensePct', value: 0.08 }, { key: 'staggerPct', value: 0.15 }],
  mage: [{ key: 'maxManaPct', value: 0.12 }, { key: 'aoePct', value: 0.1 }],
  archer: [{ key: 'crit', value: 0.04 }, { key: 'atkSpeed', value: 0.07 }],
  cleric: [{ key: 'supportPct', value: 0.1 }, { key: 'cdr', value: 0.04 }],
};

export const IMPLICIT_SCALE = { common: 0.4, uncommon: 0.55, rare: 0.7, epic: 0.85, legendary: 1 };

export const IMPLICIT_LABELS = {
  defensePct: 'Difesa', staggerPct: 'Stagger', maxManaPct: 'Mana massimo', aoePct: 'Raggio ad area',
  crit: 'Critico', atkSpeed: 'Velocità d’Attacco', supportPct: 'Cure e Scudi', cdr: 'Riduzione Cooldown',
};
