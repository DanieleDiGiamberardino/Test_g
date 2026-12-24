export const POTION_CONFIG = {
  costGold: 45,
  maxStack: 4,
  healPct: 0.5,
};

export const SHOP_ITEMS = {
  pickaxe: {
    id: 'pickaxe',
    name: 'Piccone',
    icon: '⛏️',
    category: 'weapon',
    desc: 'Raccoglie risorse di giorno e ripara manualmente le mura durante l’assedio',
    levels: [
      { tier: 'Legno',     costGold: 0,    yield: 2,  repairHp: 16, damage: 12, cooldown: 0.30, color: '#cbd5e1' },
      { tier: 'Pietra',    costGold: 80,   yield: 3,  repairHp: 24, damage: 16, cooldown: 0.28, color: '#94a3b8' },
      { tier: 'Ferro',     costGold: 200,  yield: 5,  repairHp: 34, damage: 22, cooldown: 0.25, color: '#e2e8f0' },
      { tier: 'Oro',       costGold: 450,  yield: 7,  repairHp: 46, damage: 28, cooldown: 0.22, color: '#facc15' },
      { tier: 'Diamante',  costGold: 950,  yield: 10, repairHp: 62, damage: 36, cooldown: 0.20, color: '#38bdf8' },
    ],
  },
  sword: {
    id: 'sword',
    name: 'Lancia',
    icon: '🔱',
    category: 'weapon',
    desc: 'Affondo lungo oltre le mura: infilza gli zombie negli imbuti e li respinge',
    levels: [
      { tier: 'Ferro',     costGold: 110,  damage: 28,  range: 112, pierce: 2, cooldown: 0.40, knockback: 42, color: '#e2e8f0' },
      { tier: 'Acciaio',   costGold: 250,  damage: 44,  range: 118, pierce: 2, cooldown: 0.37, knockback: 48, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 500,  damage: 66,  range: 124, pierce: 3, cooldown: 0.34, knockback: 54, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1000, damage: 95,  range: 130, pierce: 3, cooldown: 0.31, knockback: 60, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 1850, damage: 132, range: 136, pierce: 4, cooldown: 0.28, knockback: 68, color: '#c084fc' },
    ],
  },
  bow: {
    id: 'bow',
    name: 'Arco',
    icon: '🏹',
    category: 'weapon',
    desc: 'Tira sopra le mura per eliminare Sputatori e Kamikaze (rallenta mentre spari)',
    levels: [
      { tier: 'Legno',     costGold: 140,  damage: 24,  range: 400, speed: 700, cooldown: 0.46, color: '#d97706' },
      { tier: 'Rinforzato',costGold: 300,  damage: 38,  range: 440, speed: 760, cooldown: 0.40, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 620,  damage: 58,  range: 480, speed: 820, cooldown: 0.35, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1150, damage: 84,  range: 520, speed: 880, cooldown: 0.30, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 2000, damage: 118, range: 560, speed: 940, cooldown: 0.26, color: '#c084fc' },
    ],
  },
  armor: {
    id: 'armor',
    name: 'Armatura',
    icon: '🛡️',
    category: 'passive',
    desc: 'Protezione leggera da assedio (non basta per sopravvivere fuori dalle mura)',
    levels: [
      { tier: 'Cuoio',     costGold: 100,  bonusHp: 20,  dmgReduce: 0.08, color: '#b45309' },
      { tier: 'Ferro',     costGold: 240,  bonusHp: 45,  dmgReduce: 0.14, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 520,  bonusHp: 75,  dmgReduce: 0.20, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1000, bonusHp: 110, dmgReduce: 0.26, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 1850, bonusHp: 150, dmgReduce: 0.32, color: '#c084fc' },
    ],
  },
};