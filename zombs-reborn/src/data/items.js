import { DUNGEON_SETS, DUNGEON_SET_LORE } from './dungeonSets.js';
// I sei pezzi di equipaggiamento: drop casuali, Enhance e Risvegli
export const GEAR_SLOTS = [
  { id: 'weapon', name: 'Arma' },
  { id: 'helm', name: 'Elmo' },
  { id: 'armor', name: 'Armatura' },
  { id: 'pants', name: 'Pantaloni' },
  { id: 'boots', name: 'Stivali' },
  { id: 'ring', name: 'Anello' },
];

// Tutto ciò che si indossa: in più la Reliquia, che si ottiene a parte
export const ITEM_SLOTS = [...GEAR_SLOTS, { id: 'relic', name: 'Reliquia' }];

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

// Configurazioni di equipaggiamento salvabili
export const GEAR_PRESETS = ['Farm', 'Dungeon', 'Boss'];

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
  // Esclusivi degli oggetti da Dungeon
  xpPct:       { name: 'XP', min: 0.03, max: 0.08, power: 100, dungeonOnly: true },
  goldPct:     { name: 'Oro', min: 0.05, max: 0.12, power: 80, dungeonOnly: true },
  fragmentPct: { name: 'Frammenti', min: 0.05, max: 0.12, power: 80, dungeonOnly: true },
  dropRate:    { name: 'Drop e Fortuna', min: 0.03, max: 0.08, power: 120, dungeonOnly: true },
  // +N alla skill montata in quello slot della barra, solo dalla rarità `minRarity` in su
  skillCleave:    { name: 'Abilità slot 1', min: 1, max: 2, power: 100, flat: true, skill: true, barSlot: 0, minRarity: 'epic' },
  skillCharge:    { name: 'Abilità slot 2', min: 1, max: 2, power: 100, flat: true, skill: true, barSlot: 1, minRarity: 'epic' },
  skillWhirlwind: { name: 'Abilità slot 3', min: 1, max: 2, power: 100, flat: true, skill: true, barSlot: 2, minRarity: 'epic' },
  skillWarcry:    { name: 'Abilità slot 4', min: 1, max: 2, power: 100, flat: true, skill: true, barSlot: 3, minRarity: 'epic' },
  skillFifth:     { name: 'Abilità slot 5', min: 1, max: 2, power: 100, flat: true, skill: true, barSlot: 4, minRarity: 'epic' },
};

export const SKILL_AFFIX = {
  maxPerItem: 1,
  maxRollChance: 0.25, // probabilità di +2 invece di +1
  quality: { 1: 0.5, 2: 1 },
};

// Tier di un singolo tiro in base alla qualità (dal più alto); colori presi da RARITIES
export const AFFIX_TIERS = [
  { min: 0.85, rarity: 'legendary' },
  { min: 0.65, rarity: 'epic' },
  { min: 0.4, rarity: 'rare' },
  { min: 0.2, rarity: 'uncommon' },
  { min: 0, rarity: 'common' },
];

// Stat base con un tiro casuale: ±10% attorno al valore nominale
export const BASE_ROLL = { min: 0.9, spread: 0.2, fixedStats: ['crit', 'speed'] };

export const ITEM_LORE = {
  ...DUNGEON_SET_LORE,
  'Mietitrice di Stelle': 'Forgiata dal ferro caduto dal cielo sopra Lightshire. Di notte la lama ronza piano.',
  'Elmo del Primo Re': 'Il primo sovrano lo indossò il giorno in cui tracciò i confini delle campagne.',
  'Corazza dell’Aurora': 'Si dice che scaldi chi la porta finché il sole non torna a sorgere.',
  'Gambali del Colosso': 'Ricavati dalle piastre di un guardiano di pietra che nessuno ha più visto muoversi.',
  'Orme del Fulmine': 'Chi li calza arriva sempre un istante prima del tuono.',
  'Occhio del Vuoto': 'Una gemma che non riflette nulla. A volte sembra ricambiare lo sguardo.',
  'Corona del Re dei Ratkin': 'Posate saldate con la pece: per la sua corte valeva più dell’oro.',
  'Manto del Re dei Ratkin': 'Cucito con stendardi rubati ai villaggi. Puzza ancora di cantina.',
  'Brache del Re dei Ratkin': 'Larghe e piene di tasche, perché un re non lascia mai il formaggio incustodito.',
  'Zampe del Re dei Ratkin': 'Calzature silenziose come chi ha passato la vita a sgattaiolare nei granai.',
  'Elmo delle Ceneri': 'La visiera è ancora tiepida. Chi l’ha portato guardava Valscura bruciare.',
  'Corazza delle Ceneri': 'Piastre fuse insieme da un incendio che nessuna pioggia è riuscita a spegnere.',
  'Gambali delle Ceneri': 'A ogni passo perdono un velo di polvere grigia, ma non si assottigliano mai.',
  'Calzari delle Ceneri': 'Lasciano impronte che fumano: nelle Rovine tutti sanno cosa significa.',
};

export const ITEM_SETS = {
  ...DUNGEON_SETS,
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
      { count: 2, desc: 'Fendente fa sempre sanguinare e le tue emorragie infliggono +50% danni.', classDesc: '{1} fa sempre sanguinare e le tue emorragie infliggono +50% danni.', effects: { cleaveBleed: true, bleedBonus: 0.5 } },
      { count: 4, desc: 'Turbine costa -30% Mana e attira i nemici. Attrazione +50% e danno +20%.', classDesc: '{3}: -30% Mana e attira i nemici. Attrazione +50% e danno +20%.', effects: { whirlwindCostMult: 0.7, whirlwindPull: true, vortexRadiusMult: 1.5, vortexDamageMult: 1.2 } },
    ],
  },
  ashen: {
    id: 'ashen',
    name: 'Set delle Ceneri',
    rarity: 'legendary',
    pieces: {
      helm: 'Elmo delle Ceneri',
      armor: 'Corazza delle Ceneri',
      pants: 'Gambali delle Ceneri',
      boots: 'Calzari delle Ceneri',
    },
    bonuses: [
      { count: 2, desc: 'Carica infligge +35% danni e Incenerisce per 4s: +15% Critico contro i colpiti.', classDesc: '{2}: +35% danni e Incenerisce per 4s (+15% Critico contro i colpiti).', effects: { chargeDamage: 0.35, ashMark: true } },
      { count: 4, desc: 'Il Grido toglie 2s alle ricariche attive e dà +35% Danno Critico finché dura.', classDesc: '{4}: toglie 2s alle ricariche attive e dà +35% Danno Critico finché dura.', effects: { cryRefund: 2, cryCritDamage: 0.35 } },
    ],
  },
};

// Rarità selezionabili per l'Auto-Ricicla; Set, Leggendari e oggetti bloccati non si riciclano mai
export const AUTO_SALVAGE_RARITIES = ['common', 'uncommon', 'rare', 'epic'];
export const NEVER_SALVAGE_RARITIES = ['legendary'];
// Non riciclate in automatico a zaino pieno e conservate a terra
export const PROTECTED_RARITIES = ['epic', 'legendary'];
export const DROP_LIFE = 90;
export const PRECIOUS_DROP_LIFE = 240;
