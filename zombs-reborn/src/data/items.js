export const ITEM_SLOTS = [
  { id: 'weapon', name: 'Arma' },
  { id: 'helm', name: 'Elmo' },
  { id: 'armor', name: 'Armatura' },
  { id: 'pants', name: 'Pantaloni' },
  { id: 'boots', name: 'Stivali' },
  { id: 'ring', name: 'Anello' },
];

// `affixes` = numero di affissi casuali sugli oggetti di quella rarità
export const RARITIES = {
  common:   { id: 'common',   name: 'Comune',     color: '#cbd5e1', mult: 1,    weight: 70, sell: 8,   fragments: 1, affixes: 0 },
  uncommon: { id: 'uncommon', name: 'Non Comune', color: '#4ade80', mult: 1.35, weight: 22, sell: 20,  fragments: 3, affixes: 1 },
  rare:     { id: 'rare',     name: 'Raro',       color: '#38bdf8', mult: 1.8,  weight: 7,  sell: 55,  fragments: 8, affixes: 2 },
  epic:     { id: 'epic',     name: 'Epico',      color: '#c084fc', mult: 2.5,  weight: 1,  sell: 150, fragments: 20, affixes: 3 },
  legendary: { id: 'legendary', name: 'Leggendario', color: '#f59e0b', mult: 3.4,  weight: 0.25, sell: 400, fragments: 45, affixes: 4 },
};

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export const SLOT_STATS = {
  weapon: { attack: 5 },
  helm:   { defense: 2, hp: 12 },
  armor:  { defense: 4, hp: 20 },
  pants:  { defense: 2, hp: 16 },
  boots:  { defense: 2, speed: 6 },
  ring:   { attack: 2, crit: 0.02, mana: 8 },
};

export const ITEM_LEVEL_SCALING = 0.18;

export const ITEM_NAMES = {
  weapon: ['Spada Arrugginita', 'Spada d’Acciaio', 'Lama Runica', 'Spadone del Drago', 'Mietitrice di Stelle'],
  helm:   ['Cappuccio di Cuoio', 'Elmo di Ferro', 'Elmo del Cavaliere', 'Corona di Guerra', 'Elmo del Primo Re'],
  armor:  ['Giubba Imbottita', 'Cotta di Maglia', 'Corazza a Piastre', 'Egida Ancestrale', 'Corazza dell’Aurora'],
  pants:  ['Brache di Tela', 'Gambali di Cuoio', 'Cosciali d’Acciaio', 'Gambali del Titano', 'Gambali del Colosso'],
  boots:  ['Stivali Logori', 'Stivali da Viandante', 'Calzari del Vento', 'Passi dell’Eroe', 'Orme del Fulmine'],
  ring:   ['Anello di Rame', 'Anello d’Argento', 'Anello di Zaffiro', 'Sigillo Arcano', 'Occhio del Vuoto'],
};

export const STARTER_ITEM = { slot: 'weapon', rarity: 'common', level: 1 };

// Affissi casuali. `power` = peso nel calcolo della Potenza; `flat` = valore intero, non percentuale
export const AFFIXES = {
  lifesteal:  { name: 'Rubavita', min: 0.01, max: 0.025, power: 1000 },
  cdr:        { name: 'Riduzione Cooldown', min: 0.02, max: 0.05, power: 500 },
  atkSpeed:   { name: 'Velocità d’Attacco', min: 0.03, max: 0.08, power: 300 },
  critDamage: { name: 'Danno Critico', min: 0.08, max: 0.2, power: 150 },
  bossDamage: { name: 'Danno ai Boss', min: 0.05, max: 0.14, power: 150 },
  thorns:     { name: 'Spine (riflesso danni)', min: 0.05, max: 0.12, power: 150 },
  manaOnKill: { name: 'Mana per Uccisione', min: 1, max: 4, power: 5, flat: true },
};

export const ITEM_SETS = {
  ratkin_king: {
    id: 'ratkin_king',
    name: 'Set del Re dei Ratkin',
    rarity: 'legendary',
    pieces: {
      helm: 'Corona del Re dei Ratkin',
      armor: 'Manto del Re dei Ratkin',
      pants: 'Brache del Re dei Ratkin',
      boots: 'Zampe del Re dei Ratkin',
    },
    bonuses: [
      { count: 2, desc: 'Fendente applica Sanguinamento per 4s.', effects: { cleaveBleed: true } },
      { count: 4, desc: 'Turbine costa -30% Mana e attira i nemici vicini.', effects: { whirlwindCostMult: 0.7, whirlwindPull: true } },
    ],
  },
};

// Rarità selezionabili per l'Auto-Smonta; Set, Epici e Leggendari sono sempre protetti
export const AUTO_SALVAGE_RARITIES = ['common', 'uncommon'];
export const PROTECTED_RARITIES = ['epic', 'legendary'];
export const DROP_LIFE = 90;
export const PRECIOUS_DROP_LIFE = 240;
