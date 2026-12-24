import { XP_CURVE } from './balance.js';

export const HERO = {
  name: 'Guerriero',
  radius: 20,
  speed: 235,
  base: { hp: 130, mana: 60, attack: 13, defense: 4, crit: 0.05 },
  perLevel: { hp: 20, mana: 5, attack: 2.2, defense: 1.2, crit: 0.003 },
  manaRegen: 4,
  hpRegenPct: 0.012, // fuori combattimento
  villageRegenPct: 0.15,
  attackRange: 58,
  attackArc: 1.9,
  attackCooldown: 0.65,
  respawnDelay: 3,
};

export function getXpForLevel(lv) {
  const { base, growth, softFrom, softGrowth } = XP_CURVE;
  const steep = Math.min(lv, softFrom) - 1;
  return Math.round(base * Math.pow(growth, steep) * Math.pow(softGrowth, Math.max(0, lv - softFrom)));
}
