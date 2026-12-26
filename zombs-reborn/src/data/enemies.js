export const ENEMY_TYPES = {
  ratkin: {
    id: 'ratkin', name: 'Ratkin', shortName: 'Ratkin', level: 1, radius: 15, speed: 108, hp: 115, damage: 10,
    attackRate: 1.05, aggro: 165, xp: 9, gold: [3, 6], dropChance: 0.1, color: '#8d6e63', accent: '#f9a8d4',
  },
  wolf: {
    id: 'wolf', name: 'Lupo', shortName: 'Lupi', level: 4, radius: 18, speed: 150, hp: 300, damage: 21,
    attackRate: 1.15, aggro: 205, xp: 20, gold: [7, 12], dropChance: 0.13, color: '#64748b', accent: '#e2e8f0',
  },
  ratkin_king: {
    id: 'ratkin_king', name: 'Re dei Ratkin', shortName: 'Re dei Ratkin', level: 7, isBoss: true, radius: 38, speed: 92, hp: 1900,
    damage: 30, attackRate: 1.35, aggro: 250, xp: 260, gold: [90, 130], dropChance: 1,
    dropCount: 2, minRarity: 'uncommon', setDrop: { setId: 'ratkin_king', chance: 0.35 }, color: '#5b3a2e', accent: '#facc15',
    slam: { radius: 125, cooldown: 7, windup: 0.9, mult: 1.6 },
  },
  // Rovine di Valscura: valori di Lv. 1, scalati al livello di ogni spawn (vedi balance.js)
  ruin_raider: {
    id: 'ruin_raider', name: 'Predone delle Rovine', shortName: 'Predoni', level: 1, radius: 16, speed: 165, hp: 170, damage: 11, defense: 0,
    attackRate: 0.95, aggro: 200, xp: 10, gold: [3, 5], dropChance: 0.12, color: '#a16207', accent: '#fde68a', mapColor: '#f59e0b',
  },
  bone_guardian: {
    id: 'bone_guardian', name: 'Guardiano d’Ossa', shortName: 'Guardiani', level: 1, radius: 23, speed: 88, hp: 220, damage: 13, defense: 22,
    attackRate: 1.5, aggro: 180, xp: 16, gold: [5, 8], dropChance: 0.16, color: '#d6d3c4', accent: '#57534e', mapColor: '#f5f5f4',
  },
  shadow_cultist: {
    id: 'shadow_cultist', name: 'Cultista dell’Ombra', shortName: 'Cultisti', level: 1, radius: 17, speed: 112, hp: 140, damage: 10, defense: 4,
    attackRate: 1.4, aggro: 260, xp: 14, gold: [5, 9], dropChance: 0.16, color: '#4c1d95', accent: '#22d3ee', mapColor: '#22d3ee',
    keepRange: 210, cast: { range: 280, radius: 80, cooldown: 4.5, windup: 1.1, mult: 1.9 },
  },
  ash_lord: {
    id: 'ash_lord', name: 'Signore delle Ceneri', shortName: 'Signore delle Ceneri', level: 1, isBoss: true, radius: 46, speed: 98, hp: 1500, damage: 4.5, defense: 10,
    attackRate: 1.35, aggro: 280, xp: 260, gold: [60, 90], dropChance: 1, dropCount: 2, minRarity: 'rare',
    setDrop: { setId: 'ashen', chance: 0.35 }, color: '#292524', accent: '#fb923c', mapColor: '#fb923c',
    slam: { radius: 140, cooldown: 7, windup: 1, mult: 1.6 },
    cone: { radius: 250, arc: 1.2, cooldown: 9, windup: 1.2, mult: 2 },
  },
  // Draghi Elementali, Boss Mondiali delle regioni: valori di Lv. 1 come sopra
  dune_dragon: {
    id: 'dune_dragon', name: 'Drago delle Dune', shortName: 'Drago delle Dune', level: 1, isBoss: true, dragon: true, radius: 52, speed: 96, hp: 2500, damage: 5.4, defense: 10,
    attackRate: 1.4, aggro: 300, xp: 420, gold: [150, 220], dropChance: 1, dropCount: 2, minRarity: 'rare', fragments: 8, sigils: 4,
    relicChance: 0.45, setDrop: { setId: 'ashen', chance: 0.5 }, color: '#c2692f', accent: '#fbbf24', mapColor: '#fb923c',
    cone: { radius: 260, arc: 1.1, cooldown: 7, windup: 1.2, mult: 2 },
    slam: { radius: 150, cooldown: 9, windup: 1, mult: 1.7 },
    mortar: { range: 420, radius: 90, cooldown: 11, windup: 1.25, mult: 1.1, pool: { duration: 4, tick: 0.5, mult: 0.18 } },
  },
  frost_dragon: {
    id: 'frost_dragon', name: 'Drago del Gelo', shortName: 'Drago del Gelo', level: 1, isBoss: true, dragon: true, radius: 52, speed: 96, hp: 2000, damage: 4.2, defense: 10,
    attackRate: 1.4, aggro: 300, xp: 420, gold: [150, 220], dropChance: 1, dropCount: 2, minRarity: 'rare', fragments: 8, sigils: 4,
    relicChance: 0.45, setDrop: { setId: 'ashen', chance: 0.5 }, color: '#6ea8d4', accent: '#e0f7ff', mapColor: '#7dd3fc',
    // Ogni suo colpo rallenta (buff `chill`)
    chill: { speed: -0.25, duration: 3 },
    cone: { radius: 260, arc: 1.1, cooldown: 7, windup: 1.2, mult: 1.9 },
    ring: { inner: 80, radius: 220, cooldown: 10, windup: 1.35, mult: 1.8 },
    mortar: { range: 440, radius: 60, cooldown: 8, windup: 1.2, mult: 1.1, count: 4 },
  },
  obsidian_dragon: {
    id: 'obsidian_dragon', name: 'Drago d’Ossidiana', shortName: 'Drago d’Ossidiana', level: 1, isBoss: true, dragon: true, radius: 52, speed: 96, hp: 1500, damage: 1.8, defense: 10,
    attackRate: 1.4, aggro: 300, xp: 420, gold: [150, 220], dropChance: 1, dropCount: 2, minRarity: 'rare', fragments: 8, sigils: 4,
    relicChance: 0.45, setDrop: { setId: 'ashen', chance: 0.5 }, color: '#4a3560', accent: '#fb923c', mapColor: '#c084fc',
    line: { length: 460, width: 70, cooldown: 7, windup: 1.2, mult: 3.4 },
    ring: { inner: 80, radius: 230, cooldown: 11, windup: 1.35, mult: 3.2 },
    slam: { radius: 160, cooldown: 8, windup: 1, mult: 3 },
  },
};
