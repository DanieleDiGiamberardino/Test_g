export const ENEMY_TYPES = {
  ratkin: {
    id: 'ratkin', name: 'Ratkin', shortName: 'Ratkin', level: 1, radius: 15, speed: 190, hp: 115, damage: 10,
    attackRate: 1.05, aggro: 165, xp: 9, gold: [3, 6], dropChance: 0.1, color: '#8d6e63', accent: '#f9a8d4',
  },
  wolf: {
    id: 'wolf', name: 'Lupo', shortName: 'Lupi', level: 4, radius: 18, speed: 205, hp: 300, damage: 21,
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
    id: 'ruin_raider', name: 'Predone delle Rovine', shortName: 'Predoni', level: 1, radius: 16, speed: 185, hp: 170, damage: 11, defense: 0,
    attackRate: 0.95, aggro: 200, xp: 12, gold: [3, 5], dropChance: 0.12, color: '#a16207', accent: '#fde68a', mapColor: '#f59e0b',
  },
  bone_guardian: {
    id: 'bone_guardian', name: 'Guardiano d’Ossa', shortName: 'Guardiani', level: 1, radius: 23, speed: 155, hp: 220, damage: 13, defense: 22,
    attackRate: 1.5, aggro: 180, xp: 18, gold: [5, 8], dropChance: 0.16, color: '#d6d3c4', accent: '#57534e', mapColor: '#f5f5f4',
  },
  shadow_cultist: {
    id: 'shadow_cultist', name: 'Cultista dell’Ombra', shortName: 'Cultisti', level: 1, radius: 17, speed: 195, hp: 140, damage: 10, defense: 4,
    attackRate: 1.4, aggro: 260, xp: 18, gold: [5, 9], dropChance: 0.16, color: '#4c1d95', accent: '#22d3ee', mapColor: '#22d3ee',
    keepRange: 210, cast: { range: 280, radius: 80, cooldown: 4.5, windup: 1.1, mult: 1.9 },
  },
  ash_lord: {
    id: 'ash_lord', name: 'Signore delle Ceneri', shortName: 'Signore delle Ceneri', level: 1, isBoss: true, radius: 46, speed: 98, hp: 1500, damage: 4.5, defense: 10,
    attackRate: 1.35, aggro: 280, xp: 260, gold: [60, 90], dropChance: 1, dropCount: 2, minRarity: 'rare',
    setDrop: { setId: 'ashen', chance: 0.35 }, color: '#292524', accent: '#fb923c', mapColor: '#fb923c',
    slam: { radius: 140, cooldown: 7, windup: 1, mult: 1.6 },
    cone: { radius: 250, arc: 1.2, cooldown: 9, windup: 1.2, mult: 2 },
  },
  // Mob di bioma delle regioni nuove: valori di Lv. 1 come sopra. Le mosse stanno in MobAttacks.js
  dune_scorpion: {
    id: 'dune_scorpion', name: 'Scorpione delle Dune', shortName: 'Scorpioni', level: 1, radius: 17, speed: 200, hp: 150, damage: 9, defense: 4,
    attackRate: 0.9, aggro: 210, xp: 17, gold: [3, 6], dropChance: 0.13, color: '#b91c1c', accent: '#a3e635', mapColor: '#ef4444',
    lunge: { length: 170, width: 40, cooldown: 4.5, windup: 0.6, mult: 1.4, venom: { duration: 3, tick: 1, mult: 0.25 } },
  },
  sun_priest: {
    id: 'sun_priest', name: 'Sacerdote Solare', shortName: 'Sacerdoti', level: 1, radius: 17, speed: 190, hp: 135, damage: 10, defense: 4,
    attackRate: 1.4, aggro: 270, xp: 17, gold: [5, 9], dropChance: 0.16, color: '#f5e6c4', accent: '#f59e0b', mapColor: '#fbbf24',
    keepRange: 230, cast: { range: 300, radius: 75, cooldown: 5, windup: 1.2, mult: 1.6, pool: { duration: 2, tick: 0.5, mult: 0.2 }, poolLabel: 'Bruciatura' },
  },
  frost_brute: {
    id: 'frost_brute', name: 'Bruto dei Ghiacci', shortName: 'Bruti', level: 1, radius: 26, speed: 130, hp: 300, damage: 14, defense: 12,
    attackRate: 1.7, aggro: 180, xp: 18, gold: [6, 10], dropChance: 0.17, color: '#7ea8c4', accent: '#e0f2fe', mapColor: '#bae6fd',
    cone: { radius: 145, arc: 1.5, cooldown: 6, windup: 1.15, mult: 1.5, chill: { speed: -0.3, duration: 3 } },
  },
  rime_elemental: {
    id: 'rime_elemental', name: 'Elementale di Brina', shortName: 'Elementali', level: 1, radius: 18, speed: 190, hp: 130, damage: 10, defense: 6,
    attackRate: 1.5, aggro: 280, xp: 17, gold: [5, 9], dropChance: 0.16, color: '#38bdf8', accent: '#f0f9ff', mapColor: '#7dd3fc',
    keepRange: 240, fan: { range: 330, count: 3, spread: 0.3, speed: 270, radius: 8, cooldown: 4.5, windup: 0.8, mult: 0.8 },
  },
  basalt_golem: {
    id: 'basalt_golem', name: 'Golem di Basalto', shortName: 'Golem', level: 1, radius: 28, speed: 155, hp: 220, damage: 10, defense: 8,
    attackRate: 1.8, aggro: 180, xp: 20, gold: [7, 11], dropChance: 0.18, color: '#3f3a44', accent: '#fb923c', mapColor: '#a8a29e',
    slam: { radius: 100, cooldown: 7, windup: 1.15, mult: 1.5, pool: { duration: 2, tick: 0.5, mult: 0.15 }, poolLabel: 'Magma' },
    deathPool: { radius: 60, duration: 2, grace: 0.8, tick: 0.5, mult: 0.15 },
  },
  obsidian_fury: {
    id: 'obsidian_fury', name: 'Furia d’Ossidiana', shortName: 'Furie', level: 1, radius: 17, speed: 215, hp: 160, damage: 11, defense: 6,
    attackRate: 1, aggro: 250, xp: 18, gold: [5, 9], dropChance: 0.16, color: '#4c1d95', accent: '#f97316', mapColor: '#c084fc',
    keepRange: 150, mortar: { range: 290, radius: 55, cooldown: 3.8, windup: 0.95, mult: 1.2 },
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
    id: 'frost_dragon', name: 'Drago del Gelo', shortName: 'Drago del Gelo', level: 1, isBoss: true, dragon: true, radius: 52, speed: 96, hp: 2000, damage: 3.6, defense: 10,
    attackRate: 2.2, aggro: 300, xp: 420, gold: [150, 220], dropChance: 1, dropCount: 2, minRarity: 'rare', fragments: 8, sigils: 4,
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
