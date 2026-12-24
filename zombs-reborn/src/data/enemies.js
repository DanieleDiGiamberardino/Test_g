export const ENEMY_TYPES = {
  ratkin: {
    id: 'ratkin', name: 'Ratkin', level: 1, radius: 15, speed: 108, hp: 115, damage: 10,
    attackRate: 1.05, aggro: 165, xp: 9, gold: [3, 6], dropChance: 0.1,
    questDrop: { id: 'ratkin_tail', chance: 0.65 }, color: '#8d6e63', accent: '#f9a8d4',
  },
  wolf: {
    id: 'wolf', name: 'Lupo', level: 4, radius: 18, speed: 150, hp: 300, damage: 21,
    attackRate: 1.15, aggro: 205, xp: 20, gold: [7, 12], dropChance: 0.13,
    questDrop: { id: 'wolf_fang', chance: 0.65 }, color: '#64748b', accent: '#e2e8f0',
  },
  ratkin_king: {
    id: 'ratkin_king', name: 'Re dei Ratkin', level: 7, isBoss: true, radius: 38, speed: 92, hp: 1900,
    damage: 30, attackRate: 1.35, aggro: 250, xp: 260, gold: [90, 130], dropChance: 1,
    dropCount: 2, minRarity: 'uncommon', setDrop: { setId: 'ratkin_king', chance: 0.35 }, color: '#5b3a2e', accent: '#facc15',
    slam: { radius: 125, cooldown: 7, windup: 0.9, mult: 1.6 },
  },
};
