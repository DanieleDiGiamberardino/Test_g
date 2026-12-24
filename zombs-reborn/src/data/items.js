export const ITEM_SLOTS = [
  { id: 'weapon', name: 'Arma' },
  { id: 'helm', name: 'Elmo' },
  { id: 'armor', name: 'Armatura' },
  { id: 'pants', name: 'Pantaloni' },
  { id: 'boots', name: 'Stivali' },
  { id: 'ring', name: 'Anello' },
];

export const RARITIES = {
  common:   { id: 'common',   name: 'Comune',     color: '#cbd5e1', mult: 1,    weight: 70, sell: 8,   fragments: 1 },
  uncommon: { id: 'uncommon', name: 'Non Comune', color: '#4ade80', mult: 1.35, weight: 22, sell: 20,  fragments: 3 },
  rare:     { id: 'rare',     name: 'Raro',       color: '#38bdf8', mult: 1.8,  weight: 7,  sell: 55,  fragments: 8 },
  epic:     { id: 'epic',     name: 'Epico',      color: '#c084fc', mult: 2.5,  weight: 1,  sell: 150, fragments: 20 },
};

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic'];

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
  weapon: ['Spada Arrugginita', 'Spada d’Acciaio', 'Lama Runica', 'Spadone del Drago'],
  helm:   ['Cappuccio di Cuoio', 'Elmo di Ferro', 'Elmo del Cavaliere', 'Corona di Guerra'],
  armor:  ['Giubba Imbottita', 'Cotta di Maglia', 'Corazza a Piastre', 'Egida Ancestrale'],
  pants:  ['Brache di Tela', 'Gambali di Cuoio', 'Cosciali d’Acciaio', 'Gambali del Titano'],
  boots:  ['Stivali Logori', 'Stivali da Viandante', 'Calzari del Vento', 'Passi dell’Eroe'],
  ring:   ['Anello di Rame', 'Anello d’Argento', 'Anello di Zaffiro', 'Sigillo Arcano'],
};

export const STARTER_ITEM = { slot: 'weapon', rarity: 'common', level: 1 };
