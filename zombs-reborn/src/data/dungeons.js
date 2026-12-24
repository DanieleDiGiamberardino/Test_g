export const DUNGEON = {
  duration: 90,
  // Arena lontana dal villaggio (coordinate mondo)
  arena: { x: 1440, y: 900, radius: 620 },
  entry: { x: 1440, y: 1360 },
  waveSpawns: [{ x: 1440, y: 900 }, { x: 1100, y: 800 }, { x: 1780, y: 760 }],
  bossSpawn: { x: 1440, y: 560 },
  waves: [
    [['ratkin', 6]],
    [['wolf', 4]],
    [['ratkin', 4], ['wolf', 3]],
  ],
  // Tutti i nemici del dungeon hanno questo livello
  level: 30,
  unlockLevel: 25,
  dangerBelow: 30, // sotto questo livello il pannello avvisa del pericolo
  levelGrowth: 1.12, // crescita di HP e danno per livello, a partire dai valori di DUNGEON_ENEMIES
  scaling: { hpGrowth: 1.22, dmgGrowth: 1.15, xpGrowth: 1.08 },
  secondModifierTier: 5,
};

// HP e danno al livello 1 dei nemici del dungeon (tarati con le simulazioni)
export const DUNGEON_ENEMIES = {
  ratkin: { hp: 60, damage: 0.95 },
  wolf: { hp: 112, damage: 1.7 },
  mythic_boss: { hp: 1050, damage: 3.6 },
};

export const MYTHIC_BOSS = {
  id: 'mythic_boss', shape: 'ratkin_king', name: 'Boss Mitico', level: 30, isBoss: true, radius: 44, speed: 105,
  attackRate: 1.3, aggro: 2000, xp: 300, gold: [0, 0], dropChance: 0,
  color: '#4c1d95', accent: '#f0abfc',
  slam: { radius: 140, cooldown: 6, windup: 0.9, mult: 1.6 },
};

export const DUNGEON_MODIFIERS = {
  explosive: { id: 'explosive', name: 'Esplosivi', desc: 'I nemici esplodono poco dopo la morte.', radius: 85, delay: 0.8, mult: 1.3 },
  frenzy: { id: 'frenzy', name: 'Frenesia', desc: 'Sotto il 30% HP i nemici si scatenano.', threshold: 0.3, speedMult: 1.35, damageMult: 1.3, attackRateMult: 0.7 },
  boss_regen: { id: 'boss_regen', name: 'Rigenerazione Boss', desc: 'Il Boss Mitico recupera HP nel tempo.', pctPerSec: 0.012 },
  poison: { id: 'poison', name: 'Colpi Velenosi', desc: 'I colpi nemici avvelenano per 4s.', duration: 4, tick: 1, damagePct: 0.25 },
};

export const DUNGEON_REWARDS = {
  gold: (tier) => Math.round(250 * Math.pow(1.15, tier - 1)),
  fragments: (tier) => 8 + 4 * tier,
  xp: (tier) => Math.round(1500 * Math.pow(1.12, tier - 1)),
  items: 2,
  // Pesi delle rarità: Epici e Leggendari salgono con il tier
  weights: (tier) => ({ rare: 60, epic: 30 + 4 * tier, legendary: 8 + 2 * tier }),
  setId: 'ratkin_king',
  setChance: (tier) => Math.min(0.6, 0.2 + 0.02 * tier),
  minItemLevel: 7,
};
