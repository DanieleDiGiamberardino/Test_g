export const WORLD_SIZE = 2800;
export const TILE_SIZE = 48;

export const DAY_DURATION = 45;
export const NIGHT_DURATION = 35;

export const MAX_TIER = 6;

export const TIERS = [
  null,
  { name: 'Legno',     border: '#1e293b', trim: '#b45309', badge: '#d97706' },
  { name: 'Pietra',    border: '#334155', trim: '#94a3b8', badge: '#94a3b8' },
  { name: 'Ferro',     border: '#1e293b', trim: '#cbd5e1', badge: '#e2e8f0' },
  { name: 'Oro',       border: '#713f12', trim: '#facc15', badge: '#facc15' },
  { name: 'Diamante',  border: '#0c4a6e', trim: '#38bdf8', badge: '#38bdf8' },
  { name: 'Ossidiana', border: '#3b0764', trim: '#c084fc', badge: '#c084fc' },
];

export const TARGET_MODES = [
  { id: 'closest',   label: 'Più vicino' },
  { id: 'strongest', label: 'Più forte' },
  { id: 'weakest',   label: 'Più debole' },
  { id: 'fastest',   label: 'Più veloce' },
];

export const BUILDINGS = {
  stash: {
    id: 'stash',
    key: '1',
    name: 'Gold Stash',
    icon: '👑',
    size: 2,
    cost: { wood: 0, stone: 0, gold: 0 },
    upgradeBase: { wood: 25, stone: 25, gold: 80 },
    maxCount: 1,
    hp: 600,
    color: '#eab308',
    lightRadius: 250,
    desc: 'Cuore della base. Il suo livello sblocca i Tier superiori.',
  },
  wall: {
    id: 'wall',
    key: '2',
    name: 'Muro',
    icon: '🧱',
    size: 1,
    draggable: true,
    cost: { wood: 4, stone: 0, gold: 0 },
    upgradeBase: { wood: 5, stone: 5, gold: 8 },
    maxCount: 150,
    hp: 180,
    color: '#92400e',
    lightRadius: 0,
    desc: 'Blocca gli zombie (trascina per posare in fila)',
  },
  mine: {
    id: 'mine',
    key: '3',
    name: 'Miniera',
    icon: '⛏️',
    size: 2,
    cost: { wood: 10, stone: 10, gold: 0 },
    upgradeBase: { wood: 12, stone: 12, gold: 35 },
    maxCount: 8,
    hp: 200,
    goldPerSec: 5,
    color: '#ca8a04',
    lightRadius: 95,
    desc: 'Genera Oro passivamente',
  },
  torch: {
    id: 'torch',
    key: '4',
    name: 'Torcia',
    icon: '🔥',
    size: 1,
    draggable: true,
    cost: { wood: 6, stone: 2, gold: 0 },
    upgradeBase: { wood: 6, stone: 6, gold: 15 },
    maxCount: 24,
    hp: 90,
    color: '#f97316',
    lightRadius: 280,
    desc: 'Illumina la notte (+raggio luce ai livelli alti)',
  },
  arrow: {
    id: 'arrow',
    key: '5',
    name: 'Torre Frecce',
    icon: '🏹',
    size: 2,
    cost: { wood: 12, stone: 12, gold: 25 },
    upgradeBase: { wood: 14, stone: 14, gold: 45 },
    maxCount: 16,
    hp: 220,
    color: '#475569',
    lightRadius: 120,
    turret: {
      range: 340,
      fireRate: 0.42,
      damage: 24,
      projSpeed: 640,
      projColor: '#fef08a',
      projRadius: 5,
      splash: 0,
      slow: 0,
      slowDuration: 0,
    },
    desc: 'Fuoco rapido e preciso',
  },
  cannon: {
    id: 'cannon',
    key: '6',
    name: 'Cannone',
    icon: '💣',
    size: 2,
    cost: { wood: 18, stone: 22, gold: 60 },
    upgradeBase: { wood: 18, stone: 20, gold: 70 },
    maxCount: 10,
    hp: 260,
    color: '#334155',
    lightRadius: 130,
    turret: {
      range: 300,
      fireRate: 1.35,
      damage: 58,
      projSpeed: 420,
      projColor: '#fb923c',
      projRadius: 9,
      splash: 85,
      slow: 0,
      slowDuration: 0,
    },
    desc: 'Esplosioni ad area',
  },
  door: {
    id: 'door',
    key: '7',
    name: 'Porta',
    icon: '🚪',
    size: 1,
    draggable: true,
    isDoor: true,
    cost: { wood: 8, stone: 2, gold: 0 },
    upgradeBase: { wood: 6, stone: 6, gold: 12 },
    maxCount: 24,
    hp: 150,
    color: '#78350f',
    lightRadius: 0,
    desc: 'Si apre per te, blocca gli zombie',
  },
  frost: {
    id: 'frost',
    key: '8',
    name: 'Torre Gelo',
    icon: '❄️',
    size: 2,
    cost: { wood: 14, stone: 18, gold: 75 },
    upgradeBase: { wood: 16, stone: 18, gold: 65 },
    maxCount: 8,
    hp: 210,
    color: '#0e4f6e',
    lightRadius: 140,
    turret: {
      range: 310,
      fireRate: 0.72,
      damage: 16,
      projSpeed: 540,
      projColor: '#7dd3fc',
      projRadius: 6,
      splash: 55,
      slow: 0.42,
      slowDuration: 2.4,
    },
    desc: 'Rallenta gruppi di zombie in area',
  },
  trap: {
    id: 'trap',
    key: '9',
    name: 'Chiodi',
    icon: '⚙️',
    size: 1,
    draggable: true,
    isTrap: true,
    cost: { wood: 6, stone: 8, gold: 10 },
    upgradeBase: { wood: 6, stone: 8, gold: 16 },
    maxCount: 40,
    hp: 140,
    trapDps: 22,
    color: '#475569',
    lightRadius: 0,
    desc: 'Trappola calpestabile: danneggia e rallenta gli zombie',
  },
};

export function getBuildingStats(def, level = 1) {
  const lv = Math.max(1, Math.min(MAX_TIER, level));
  const hpMult = 1 + (lv - 1) * 0.65 + (lv - 1) * (lv - 1) * 0.12;
  const stats = {
    maxHp: Math.round(def.hp * hpMult),
    lightRadius: def.lightRadius > 0 ? Math.round(def.lightRadius * (1 + (lv - 1) * 0.14)) : 0,
    goldPerSec: def.goldPerSec ? Math.round(def.goldPerSec * (1 + (lv - 1) * 0.75)) : 0,
    trapDps: def.trapDps ? Math.round(def.trapDps * (1 + (lv - 1) * 0.55)) : 0,
    turret: null,
  };

  if (def.turret) {
    const t = def.turret;
    stats.turret = {
      ...t,
      damage: Math.round(t.damage * (1 + (lv - 1) * 0.52)),
      range: Math.round(t.range + (lv - 1) * 26),
      fireRate: Math.max(0.16, Number((t.fireRate * Math.pow(0.91, lv - 1)).toFixed(2))),
      splash: t.splash > 0 ? Math.round(t.splash + (lv - 1) * 10) : 0,
      slow: t.slow > 0 ? Math.min(0.65, Number((t.slow + (lv - 1) * 0.045).toFixed(2))) : 0,
      slowDuration: t.slowDuration > 0 ? Number((t.slowDuration + (lv - 1) * 0.3).toFixed(1)) : 0,
    };
  }
  return stats;
}

export function getUpgradeCost(def, currentLevel) {
  if (currentLevel >= MAX_TIER) return null;
  const mult = Math.pow(1.65, currentLevel - 1);
  return {
    wood: Math.round(def.upgradeBase.wood * mult),
    stone: Math.round(def.upgradeBase.stone * mult),
    gold: Math.round(def.upgradeBase.gold * mult),
  };
}

export const ZOMBIE_TYPES = {
  walker: {
    id: 'walker',
    radius: 17,
    speed: 92,
    hp: 65,
    damage: 14,
    attackRate: 0.85,
    goldDrop: 6,
    color: '#4d7c0f',
    handColor: '#65a30d',
  },
  runner: {
    id: 'runner',
    radius: 14,
    speed: 148,
    hp: 45,
    damage: 11,
    attackRate: 0.65,
    goldDrop: 9,
    color: '#15803d',
    handColor: '#22c55e',
  },
  brute: {
    id: 'brute',
    radius: 25,
    speed: 62,
    hp: 220,
    damage: 30,
    attackRate: 1.15,
    goldDrop: 20,
    color: '#3f6212',
    handColor: '#84cc16',
  },
  spitter: {
    id: 'spitter',
    radius: 16,
    speed: 82,
    hp: 70,
    damage: 18,
    attackRate: 1.65,
    spitRange: 230,
    goldDrop: 15,
    color: '#6b21a8',
    handColor: '#a3e635',
  },
  bomber: {
    id: 'bomber',
    radius: 16,
    speed: 126,
    hp: 58,
    damage: 65,
    attackRate: 0.5,
    explodeRadius: 88,
    goldDrop: 16,
    color: '#b91c1c',
    handColor: '#fb923c',
  },
  boss: {
    id: 'boss',
    isBoss: true,
    name: 'RE NON-MORTO',
    radius: 40,
    speed: 56,
    hp: 1150,
    damage: 48,
    attackRate: 1.1,
    goldDrop: 180,
    color: '#3b0764',
    handColor: '#a855f7',
  },
};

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
export const HERO_ABILITIES = {
  dash: {
    cooldown: 3.5,
    duration: 0.16,
    speedMult: 3.4,
  },
  shockwave: {
    unlockLevel: 2,
    cooldown: 9.0,
    radius: 165,
    baseDamage: 55,
    damagePerLevel: 18,
    knockback: 110,
  },
};

export function getXpForLevel(lv) {
  return Math.round(45 * Math.pow(1.45, lv - 1));
}
// Curva di difficoltà "mediamente difficile" correlata allo scaling di Mura/Torrette
export function getWaveDifficulty(dayNumber = 1) {
  const w = Math.max(1, dayNumber);
  const n = w - 1;

  // HP zombie tiene il passo col DPS delle torrette ai Tier 1..6
  const hpMult = Number((1 + n * 0.30 + n * n * 0.05).toFixed(2));
  // Danno zombie scala in relazione agli HP delle mura (costringe a fare upgrade)
  const dmgMult = Number((1 + n * 0.22 + n * n * 0.03).toFixed(2));
  // Velocità cresce leggermente fino a max +35%
  const speedMult = Number(Math.min(1.35, 1 + n * 0.035).toFixed(2));
  // Quantità orda e ritmo di spawn
  const zombieCount = Math.round(7 + w * 4 + w * w * 0.38);
  const spawnInterval = Math.max(0.22, Number((1.15 - n * 0.075).toFixed(2)));
  // Indice sintetico mostrato nell'HUD
  const threat = Number(((hpMult + dmgMult) / 2).toFixed(1));

  return { hpMult, dmgMult, speedMult, zombieCount, spawnInterval, threat };
}