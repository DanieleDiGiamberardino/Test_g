// Capobranco Élite: moltiplicatori sul nemico già scalato dalla difficoltà
export const ELITE = {
  hpMult: 2,
  dmgMult: 1.2,
  radiusMult: 1.2,
  xpMult: 3,
  goldMult: 3,
  minRarity: 'rare',
  rarityBonus: { epic: 3, legendary: 3 },
  color: '#facc15',
};

export const ELITE_AFFIXES = {
  swift: { id: 'swift', name: 'Veloce', color: '#4ade80', speedMult: 1.35, speedMax: 290 },
  armored: { id: 'armored', name: 'Corazzato', color: '#94a3b8', hpMult: 1.25, defenseBase: 10, defensePerLevel: 4 },
  frenzied: { id: 'frenzied', name: 'Frenetico', color: '#fb923c', attackRateMult: 0.65 },
  vampiric: { id: 'vampiric', name: 'Vampirico', color: '#f43f5e', healPct: 0.06 },
  explosive: { id: 'explosive', name: 'Esplosivo', color: '#f97316', blast: { radius: 110, windup: 1.2, mult: 2 } },
  // `from`: solo in queste difficoltà
  chill: { id: 'chill', name: 'Gelo', color: '#7dd3fc', from: ['nightmare', 'torment'], chill: { speed: -0.25, duration: 3 } },
  mortar: {
    id: 'mortar', name: 'Mortaio', color: '#a3e635', from: ['nightmare', 'torment'],
    mortar: { range: 420, radius: 80, cooldown: 7, windup: 1.3, mult: 1.3 },
  },
};

// Frammenti diretti nel mondo aperto dove la difficoltà non ne prevede già
export const ZONE_FRAGMENTS = { boss: 8, elite: 2 };
