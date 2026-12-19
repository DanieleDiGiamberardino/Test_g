export const EQUIP_SLOTS = {
  weapon: {
    id: 'weapon',
    name: 'Piccone',
    primaryStat: 'attackDamage',
    secondaryPool: ['attackSpeed', 'lifesteal', 'critChance'],
    names: [
      'Piccone Arrugginito',
      'Piccone di Ferro',
      'Trivella Pneumatica',
      'Piccone al Titanio',
      'Sfondatore al Plasma',
      'Mannaia del Nucleo'
    ]
  },
  helmet: {
    id: 'helmet',
    name: 'Elmo',
    primaryStat: 'maxHp',
    secondaryPool: ['damageReduction', 'hpRegen'],
    names: [
      'Casco da Minatore',
      'Elmo Rinforzato',
      'Visore Tattico',
      'Elmo in Lega Pesante',
      'Corona del Guardiano',
      'Elmo dell’Aegis'
    ]
  },
  armor: {
    id: 'armor',
    name: 'Tuta',
    primaryStat: 'moveSpeed',
    secondaryPool: ['hpRegen', 'damageReduction', 'maxHp'],
    names: [
      'Tuta da Lavoro',
      'Corazza Leggera',
      'Esoscheletro Base',
      'Tuta Reattiva',
      'Armatura Quantica',
      'Manto del Colosso'
    ]
  },
  core: {
    id: 'core',
    name: 'Nucleo',
    primaryStat: 'critChance',
    secondaryPool: ['turretDamageBonus', 'pickupRange', 'attackSpeed'],
    names: [
      'Batteria di Scarto',
      'Cella al Litio',
      'Condensatore d’Arco',
      'Nucleo a Fusione',
      'Reattore Stellare',
      'Cuore dell’Abisso'
    ]
  }
};

export const SLOT_IDS = Object.keys(EQUIP_SLOTS);

export const RARITIES = [
  { id: 'common',    name: 'Comune',      color: '#9ca3af', mult: 1.0,  sellGold: 15,  drillXp: 10, hasSecondary: false },
  { id: 'uncommon',  name: 'Non Comune',  color: '#22c55e', mult: 1.35, sellGold: 30,  drillXp: 20, hasSecondary: false },
  { id: 'rare',      name: 'Raro',        color: '#3b82f6', mult: 1.8,  sellGold: 60,  drillXp: 35, hasSecondary: true  },
  { id: 'epic',      name: 'Epico',       color: '#a855f7', mult: 2.4,  sellGold: 120, drillXp: 60, hasSecondary: true  },
  { id: 'legendary', name: 'Leggendario', color: '#f59e0b', mult: 3.2,  sellGold: 250, drillXp: 110, hasSecondary: true },
  { id: 'mythic',    name: 'Mitico',      color: '#ef4444', mult: 4.5,  sellGold: 500, drillXp: 200, hasSecondary: true }
];

// Valori base a Livello 1 + crescita per livello eroe/capitolo
export const STAT_CONFIG = {
  attackDamage:      { label: 'Danno',           base: 8,    perLevel: 2.5,  isPercent: false, powerWeight: 3.0 },
  maxHp:             { label: 'HP Max',          base: 30,   perLevel: 12,   isPercent: false, powerWeight: 0.8 },
  moveSpeed:         { label: 'Velocità',        base: 8,    perLevel: 1.5,  isPercent: false, powerWeight: 2.5 },
  critChance:        { label: 'Critico',         base: 0.04, perLevel: 0.005, isPercent: true, powerWeight: 350 },
  attackSpeed:       { label: 'Vel. Attacco',    base: 0.05, perLevel: 0.006, isPercent: true, powerWeight: 300 },
  lifesteal:         { label: 'Lifesteal',       base: 0.03, perLevel: 0.003, isPercent: true, powerWeight: 400 },
  damageReduction:   { label: 'Riduz. Danno',    base: 0.04, perLevel: 0.005, isPercent: true, powerWeight: 380 },
  hpRegen:           { label: 'Rigenerazione',   base: 1.5,  perLevel: 0.6,  isPercent: false, powerWeight: 10  },
  turretDamageBonus: { label: 'Danno Torrette',  base: 0.06, perLevel: 0.008, isPercent: true, powerWeight: 320 },
  pickupRange:       { label: 'Raggio Raccolta', base: 20,   perLevel: 4,    isPercent: false, powerWeight: 0.5 }
};

// Probabilità di drop [common, uncommon, rare, epic, legendary, mythic] per livello Trivella
export const DRILL_LEVELS = [
  { level: 1,  xpToNext: 100,  weights: [70, 25,  5,  0,   0,   0] },
  { level: 2,  xpToNext: 220,  weights: [55, 30, 12,  3,   0,   0] },
  { level: 3,  xpToNext: 400,  weights: [40, 32, 19,  8,   1,   0] },
  { level: 4,  xpToNext: 700,  weights: [28, 30, 24, 14,   4,   0] },
  { level: 5,  xpToNext: 1100, weights: [18, 26, 28, 19,   8,   1] },
  { level: 6,  xpToNext: 1700, weights: [10, 20, 30, 24,  13,   3] },
  { level: 7,  xpToNext: 2500, weights: [ 5, 14, 28, 28,  19,   6] },
  { level: 8,  xpToNext: null, weights: [ 0, 10, 22, 32,  25,  11] }
];