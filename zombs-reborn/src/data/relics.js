// Reliquie Uniche: si equipaggiano nel 7° slot, una alla volta
export const RELIC_RARITIES = {
  common:    { id: 'common',    label: 'Comune',      color: '#94a3b8', weight: 10 },
  rare:      { id: 'rare',      label: 'Rara',        color: '#38bdf8', weight: 6 },
  epic:      { id: 'epic',      label: 'Epica',       color: '#c084fc', weight: 3 },
  legendary: { id: 'legendary', label: 'Leggendaria', color: '#f59e0b', weight: 1.5 },
};

export const RELIC_GRADES = {
  max: 5,
  // Moltiplica i soli effetti positivi: i malus restano quelli del Grado I
  mult: [1, 1.25, 1.5, 1.75, 2],
  // Frammenti per passare da I→II, II→III, III→IV, IV→V
  cost: [40, 80, 140, 220],
  roman: ['I', 'II', 'III', 'IV', 'V'],
};

export const RELIC_DROP = {
  chance: { boss: 0.12, elite: 0.02, dungeon: 0.1, hunter: 0.5 },
  // Quando si possiedono già tutte: il doppione diventa Frammenti
  duplicateFragments: 30,
  // Riciclare rende questi Frammenti, più metà dei Frammenti spesi in Gradi
  salvage: { common: 15, rare: 25, epic: 40, legendary: 60 },
};

const pc = (v) => `${Math.round(v * 100)}%`;
// Con un decimale quando serve (Grado II: 3,75%)
const fine = (v) => `${String(Math.round(v * 1000) / 10).replace('.', ',')}%`;

// `effects(m)` riceve il moltiplicatore del Grado
const relic = (id, name, rarity, effects, desc) => ({ id, name, rarity, effects, desc });

export const RELICS = Object.fromEntries([
  relic('vampirism', 'Calice Ematico', 'epic', (m) => ({ vampHealPct: 0.03 * m }),
    (e) => `Ogni uccisione ti cura del ${fine(e.vampHealPct)} degli HP massimi.`),
  relic('glass_heart', 'Cuore di Vetro', 'legendary', (m) => ({ heroDmgBonus: 0.6 * m, hpMult: 0.65 }),
    (e) => `+${pc(e.heroDmgBonus)} Danno, ma HP massimi ridotti del 35%.`),
  relic('volatile_corpse', 'Polvere Necrotica', 'epic', (m) => ({ explodeOnKillPct: 0.35 * m }),
    (e) => `I nemici uccisi esplodono (${pc(e.explodeOnKillPct)} dei loro HP).`),
  relic('tesla_coil', 'Bobina di Tesla', 'rare', (m) => ({ teslaChain: Math.round(2 * m) }),
    (e) => `Ogni attacco base scatena un arco che salta a ${e.teslaChain} nemici.`),
  relic('heavy_barrels', 'Lama Ciclopica', 'rare', (m) => ({ heroDmgBonus: 0.6 * m, heroAtkSpeedMult: 0.75 }),
    (e) => `+${pc(e.heroDmgBonus)} Danno, ma cadenza d’attacco -25%.`),
  relic('lead_milk', 'Latte di Piombo', 'rare', (m) => ({ heroDmgBonus: -0.2, heroAtkSpeedMult: 1 + 0.6 * m }),
    (e) => `Cadenza d’attacco x${e.heroAtkSpeedMult.toFixed(2).replace('.', ',')}, ma -20% Danno.`),
  relic('midas', 'Tocco di Mida', 'common', (m) => ({ goldDrop: 0.5 * m }),
    (e) => `+${pc(e.goldDrop)} Oro dai nemici.`),
  relic('iron_heart', 'Cuore di Ferro', 'common', (m) => ({ relicHpPct: 0.12 * m }),
    (e) => `+${fine(e.relicHpPct)} HP massimi.`),
  relic('d6_dice', 'Dado D6', 'rare', (m) => ({ dropRate: 0.25 * m }),
    (e) => `+${pc(e.dropRate)} di trovare bottino e rarità alte.`),
].map((r) => [r.id, r]));
