// Anomalie delle difficoltà oltre Normale. Le varianti tengono l'id del nemico base (Bestiario,
// Taglie) e cambiano nome, aspetto e mosse. `mult` di un attacco vale sul danno del nemico

const circle = (radius, cooldown, windup, mult) => ({ radius, cooldown, windup, mult });

export const VETERANS = {
  ratkin: { key: 'ratkin_berserker', name: 'Ratto Berserker', hp: 1.2, damage: 1.15, speed: 1.3, attackRate: 0.7, color: '#9f3b2f', accent: '#fbbf24', slam: circle(80, 7, 0.9, 1.5) },
  wolf: { key: 'alpha_wolf', name: 'Lupo Alfa', hp: 1.35, damage: 1.15, color: '#3f3f46', accent: '#fca5a5', cone: { radius: 135, arc: 1.1, cooldown: 8, windup: 0.95, mult: 1.6 } },
  ruin_raider: { key: 'veteran_raider', name: 'Predone Veterano', hp: 1.25, damage: 1.1, color: '#854d0e', accent: '#f87171', slam: circle(85, 8, 0.9, 1.5) },
  bone_guardian: { key: 'veteran_guardian', name: 'Guardiano Veterano', hp: 1.25, damage: 1.1, color: '#e7d9b0', accent: '#b91c1c', cone: { radius: 150, arc: 1.2, cooldown: 9, windup: 1.1, mult: 1.7 } },
  shadow_cultist: { key: 'pyro_cultist', name: 'Cultista Piromante', hp: 1.15, damage: 1.1, color: '#7c2d12', accent: '#fdba74', cone: { radius: 210, arc: 0.9, cooldown: 7, windup: 1.15, mult: 1.7 } },
};

Object.assign(VETERANS, {
  dune_scorpion: { key: 'royal_scorpion', name: 'Scorpione Reale', hp: 1.3, damage: 1.1, color: '#7f1d1d', accent: '#facc15', slam: circle(75, 8, 0.9, 1.4) },
  sun_priest: { key: 'sun_hierophant', name: 'Ierofante Solare', hp: 1.2, damage: 1.1, color: '#fde68a', accent: '#dc2626', cone: { radius: 200, arc: 0.9, cooldown: 8, windup: 1.15, mult: 1.6 } },
  frost_brute: { key: 'glacier_brute', name: 'Bruto Antico', hp: 1.25, damage: 1.1, color: '#1e5f8a', accent: '#f0f9ff', slam: circle(100, 9, 1, 1.5) },
  rime_elemental: { key: 'blizzard_elemental', name: 'Elementale della Bufera', hp: 1.2, damage: 1.1, color: '#4f46e5', accent: '#e0e7ff', fan: { range: 340, count: 5, spread: 0.26, speed: 270, radius: 8, cooldown: 5, windup: 0.9, mult: 0.75 } },
  basalt_golem: { key: 'magma_golem', name: 'Golem di Magma', hp: 1.25, damage: 1.1, color: '#7c2d12', accent: '#fde047', cone: { radius: 160, arc: 1.2, cooldown: 9, windup: 1.2, mult: 1.6 } },
  obsidian_fury: { key: 'ember_fury', name: 'Furia Ardente', hp: 1.2, damage: 1.1, speed: 1.15, attackRate: 0.8, color: '#9f1239', accent: '#fde047', slam: circle(80, 7, 0.9, 1.5) },
});

// Un preavviso in più per i Boss di zona, da Eroica
export const BOSS_EXTRA = {
  ratkin_king: { cast: { range: 380, radius: 95, cooldown: 10, windup: 1.2, mult: 1.5 } },
  ash_lord: { line: { length: 420, width: 64, cooldown: 11, windup: 1.2, mult: 1.7 } },
  dune_dragon: { line: { length: 440, width: 60, cooldown: 11, windup: 1.2, mult: 1.7 } },
  frost_dragon: { slam: { radius: 150, cooldown: 11, windup: 1.1, mult: 1.7 } },
  obsidian_dragon: { mortar: { range: 440, radius: 90, cooldown: 9, windup: 1.25, mult: 1.2, pool: { duration: 4, tick: 0.5, mult: 0.2 } } },
};

// Unità tattica nei branchi esterni di Incubo e Tormento, dagli archetipi delle spedizioni
export const TACTICAL = {
  sniper: {
    archetype: 'sniper', key: 'field_sniper', name: 'Cecchino', keepRange: 300,
    line: { length: 370, width: 52, cooldown: 4.5, windup: 1, mult: 1.8 },
  },
  shielder: { archetype: 'shielder', key: 'field_shielder', name: 'Custode Scudiero', aura: { radius: 140, reduction: 0.3 } },
  artillery: {
    archetype: 'hazard_placer', key: 'field_artillery', name: 'Artigliere', keepRange: 260,
    mortar: { range: 420, radius: 85, cooldown: 5.5, windup: 1.25, mult: 1.3, pool: { duration: 3, tick: 0.5, mult: 0.2 } },
  },
};

export const VOID = {
  hp: 1.15, damage: 1.08, color: '#312e81', accent: '#fde08a',
  ring: { inner: 60, radius: 155, cooldown: 11, windup: 1.35, mult: 1.6 },
};

// Quota di branchi che diventano Veterani (o del Vuoto)
export const VETERAN_CHANCE = { heroic: 0.45, nightmare: 0.45, torment: 0.55 };
export const TACTICAL_FROM = ['nightmare', 'torment'];

export const OBELISK = {
  def: {
    id: 'obelisk', name: 'Obelisco Corrotto', shortName: 'Obelisco', level: 1, radius: 24, speed: 0, hp: 650, damage: 0,
    defense: 6, attackRate: 99, aggro: 0, xp: 20, gold: [0, 0], dropChance: 0, color: '#3b0764', accent: '#f43f5e',
    mapColor: '#f43f5e', obelisk: true,
  },
  perZone: 2, buffRadius: 270, damageBonus: 0.2, damageTaken: 0.85, respawn: 90, fragments: 4,
};

export const THREAT = { max: 100, kill: 3, elite: 10, boss: 15, obelisk: 25 };

export const HUNTER = {
  id: 'void_hunter', name: 'Cacciatore del Vuoto', shortName: 'Cacciatore', level: 1, isBoss: true, hunter: true, radius: 34,
  speed: 150, hp: 1300, damage: 8, defense: 8, attackRate: 1.2, aggro: 600, leash: 1800, xp: 240, gold: [80, 120],
  dropChance: 1, dropCount: 1, minRarity: 'epic', staggerMult: 0.5, color: '#1e1b4b', accent: '#fde047', mapColor: '#fde047',
  line: { length: 420, width: 60, cooldown: 8, windup: 1.6, mult: 2, interruptible: true },
  ring: { inner: 70, radius: 190, cooldown: 11, windup: 1.4, mult: 1.8 },
};
export const HUNTER_SETS = { lightshire: 'ratkin_king', valscura: 'ashen', deserto: 'ashen', tundra: 'ashen', ossidiana: 'ashen' };
export const HUNTER_SET_CHANCE = 0.6;
