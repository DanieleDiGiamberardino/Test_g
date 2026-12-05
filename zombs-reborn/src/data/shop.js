export const POTION_CONFIG = {
  costGold: 45,
  maxStack: 5,
  healPct: 0.5,
};

export const SHOP_ITEMS = {
  pickaxe: {
    id: 'pickaxe',
    name: 'Piccone',
    icon: '⛏️',
    category: 'weapon',
    desc: 'Raccoglie più Legno e Pietra ad ogni colpo',
    levels: [
      { tier: 'Legno',     costGold: 0,    yield: 2,  damage: 20, cooldown: 0.28, color: '#cbd5e1' },
      { tier: 'Pietra',    costGold: 80,   yield: 3,  damage: 26, cooldown: 0.26, color: '#94a3b8' },
      { tier: 'Ferro',     costGold: 200,  yield: 5,  damage: 34, cooldown: 0.24, color: '#e2e8f0' },
      { tier: 'Oro',       costGold: 450,  yield: 7,  damage: 44, cooldown: 0.21, color: '#facc15' },
      { tier: 'Diamante',  costGold: 950,  yield: 10, damage: 58, cooldown: 0.19, color: '#38bdf8' },
    ],
  },
  sword: {
    id: 'sword',
    name: 'Spada',
    icon: '⚔️',
    category: 'weapon',
    desc: 'Fendente ad arco ampio: colpisce più zombie e li respinge',
    levels: [
      { tier: 'Ferro',     costGold: 120,  damage: 42,  range: 72, cooldown: 0.34, knockback: 28, color: '#e2e8f0' },
      { tier: 'Acciaio',   costGold: 260,  damage: 65,  range: 76, cooldown: 0.31, knockback: 32, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 520,  damage: 95,  range: 80, cooldown: 0.28, knockback: 36, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1050, damage: 135, range: 84, cooldown: 0.25, knockback: 40, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 1900, damage: 190, range: 90, cooldown: 0.22, knockback: 45, color: '#c084fc' },
    ],
  },
  bow: {
    id: 'bow',
    name: 'Arco',
    icon: '🏹',
    category: 'weapon',
    desc: 'Spara frecce veloci a distanza che illuminano la notte',
    levels: [
      { tier: 'Legno',     costGold: 150,  damage: 32,  range: 380, speed: 680, cooldown: 0.42, color: '#d97706' },
      { tier: 'Rinforzato',costGold: 320,  damage: 50,  range: 420, speed: 740, cooldown: 0.36, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 640,  damage: 76,  range: 460, speed: 800, cooldown: 0.31, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1200, damage: 112, range: 500, speed: 860, cooldown: 0.26, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 2100, damage: 160, range: 540, speed: 920, cooldown: 0.22, color: '#c084fc' },
    ],
  },
  armor: {
    id: 'armor',
    name: 'Armatura',
    icon: '🛡️',
    category: 'passive',
    desc: 'Aumenta la Salute massima e riduce i danni degli zombie',
    levels: [
      { tier: 'Cuoio',     costGold: 100,  bonusHp: 40,  dmgReduce: 0.10, color: '#b45309' },
      { tier: 'Ferro',     costGold: 240,  bonusHp: 90,  dmgReduce: 0.16, color: '#cbd5e1' },
      { tier: 'Oro',       costGold: 520,  bonusHp: 150, dmgReduce: 0.22, color: '#facc15' },
      { tier: 'Diamante',  costGold: 1000, bonusHp: 220, dmgReduce: 0.28, color: '#38bdf8' },
      { tier: 'Ossidiana', costGold: 1850, bonusHp: 300, dmgReduce: 0.35, color: '#c084fc' },
    ],
  },
};