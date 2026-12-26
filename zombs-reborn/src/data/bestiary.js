const COMMON_TIERS = [25, 100, 300, 750, 1500];
// I boss ricompaiono di rado: soglie più basse
const BOSS_TIERS = [1, 5, 15, 40, 100];

// `bonus` si accumula a ogni stella
export const BESTIARY = [
  { id: 'ratkin', name: 'Ratkin', tiers: COMMON_TIERS, bonus: { goldPct: 0.02 }, desc: '+2% Oro' },
  { id: 'wolf', name: 'Lupo', tiers: COMMON_TIERS, bonus: { crit: 0.01 }, desc: '+1% Critico' },
  { id: 'ratkin_king', name: 'Re dei Ratkin', tiers: BOSS_TIERS, bonus: { bossDamage: 0.03 }, desc: '+3% Danno ai Boss' },
  { id: 'ruin_raider', name: 'Predone delle Rovine', tiers: COMMON_TIERS, bonus: { atkSpeed: 0.01 }, desc: '+1% Velocità d’Attacco' },
  { id: 'bone_guardian', name: 'Guardiano d’Ossa', tiers: COMMON_TIERS, bonus: { defensePct: 0.01 }, desc: '+1% Difesa' },
  { id: 'shadow_cultist', name: 'Cultista dell’Ombra', tiers: COMMON_TIERS, bonus: { critDamage: 0.02 }, desc: '+2% Danno Critico' },
  { id: 'ash_lord', name: 'Signore delle Ceneri', tiers: BOSS_TIERS, bonus: { bossDamage: 0.03 }, desc: '+3% Danno ai Boss' },
  { id: 'dune_scorpion', name: 'Scorpione delle Dune', tiers: COMMON_TIERS, bonus: { crit: 0.005 }, desc: '+0,5% Critico' },
  { id: 'sun_priest', name: 'Sacerdote Solare', tiers: COMMON_TIERS, bonus: { goldPct: 0.01 }, desc: '+1% Oro' },
  { id: 'frost_brute', name: 'Bruto dei Ghiacci', tiers: COMMON_TIERS, bonus: { dropRate: 0.005 }, desc: '+0,5% Drop' },
  { id: 'rime_elemental', name: 'Elementale di Brina', tiers: COMMON_TIERS, bonus: { critDamage: 0.01 }, desc: '+1% Danno Critico' },
  { id: 'basalt_golem', name: 'Golem di Basalto', tiers: COMMON_TIERS, bonus: { defensePct: 0.005 }, desc: '+0,5% Difesa' },
  { id: 'obsidian_fury', name: 'Furia d’Ossidiana', tiers: COMMON_TIERS, bonus: { atkSpeed: 0.005 }, desc: '+0,5% Velocità d’Attacco' },
  { id: 'dune_dragon', name: 'Drago delle Dune', tiers: BOSS_TIERS, bonus: { goldPct: 0.03 }, desc: '+3% Oro' },
  { id: 'frost_dragon', name: 'Drago del Gelo', tiers: BOSS_TIERS, bonus: { defensePct: 0.02 }, desc: '+2% Difesa' },
  { id: 'obsidian_dragon', name: 'Drago d’Ossidiana', tiers: BOSS_TIERS, bonus: { critDamage: 0.04 }, desc: '+4% Danno Critico' },
  { id: 'mythic_boss', name: 'Boss Mitico', tiers: BOSS_TIERS, bonus: { dropRate: 0.02 }, desc: '+2% Drop' },
];

// Bonus extra per ogni tipo portato all'ultima stella
export const BESTIARY_MASTERY = { bonus: { hpPct: 0.01 }, desc: '+1% HP' };
