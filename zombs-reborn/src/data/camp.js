// Campo Base: stazioni potenziabili (Lv. 1→5, Oro + Sigilli), Calore del Falò, Forgia Mirata,
// Trasmutazione e Benedizioni. Le posizioni sono nelle zone (`zones.js`)

export const STATIONS = {
  fire: { name: 'Falò del Campo', short: 'Falò', color: '#fb923c' },
  forge: { name: 'Forgia del Fabbro', short: 'Forgia', color: '#94a3b8' },
  board: { name: 'Bacheca delle Taglie', short: 'Bacheca', color: '#e6c36a' },
  altar: { name: 'Altare delle Reliquie', short: 'Altare', color: '#c084fc' },
};

// Edifici senza livelli, solo dove la zona ne dà la posizione. La loro scheda si apre da ogni Campo Base
export const FACILITIES = {
  stable: { name: 'Stalla di Lightshire', short: 'Stalla', color: '#e2b866' },
};

// Tutto ciò con cui si interagisce nel Campo Base di una zona
export const campSpots = (camp) => [...Object.keys(STATIONS), ...Object.keys(FACILITIES)].filter((id) => camp[id]);

// Costo per passare al livello 2, 3, 4 e 5
export const STATION_COSTS = [
  { gold: 2000, sigils: 10 },
  { gold: 8000, sigils: 25 },
  { gold: 30000, sigils: 50 },
  { gold: 100000, sigils: 90 },
];

export const WARMTH = {
  duration: 600,
  // Vicinanza che basta ad accendere il buff senza interagire
  radius: 60,
  linger: 1.5,
  xpPct: [0.08, 0.11, 0.14, 0.17, 0.2],
  goldPct: [0.05, 0.075, 0.1, 0.125, 0.15],
};

// `setChance` vale per i Set di zona che hanno il pezzo nello slot chiesto
export const FORGE = {
  gold: 250,
  tiers: {
    standard: {
      name: 'Forgiatura', gold: 1, fragments: 0, rarity: 'rare', upgrade: 'epic',
      upgradeChance: [0.08, 0.12, 0.16, 0.2, 0.25], setChance: [0, 0, 0, 0, 0],
    },
    epic: {
      name: 'Forgiatura Epica', gold: 3, fragments: 40, rarity: 'epic', upgrade: 'legendary',
      upgradeChance: [0.05, 0.09, 0.13, 0.18, 0.25], setChance: [0, 0.03, 0.05, 0.08, 0.12],
    },
  },
  sets: [{ setId: 'ratkin_king', level: 1 }, { setId: 'ashen', level: 10 }],
};

export const TRANSMUTE = { fragments: 120, sigils: 15, duplicates: 2 };

export const BLESSING_FROM = 2;
// Valori per i livelli d'Altare 2, 3, 4 e 5
export const BLESSINGS = [
  { id: 'hunter', name: 'Cacciatore', desc: 'Magic Find', stats: ['dropRate'], values: [0.08, 0.12, 0.16, 0.2] },
  { id: 'guardian', name: 'Guardiano', desc: 'HP e Difesa', stats: ['hpPct', 'defensePct'], values: [0.05, 0.07, 0.09, 0.11] },
  { id: 'fury', name: 'Furia', desc: 'Danno contro Boss ed Élite', stats: ['bossDamage', 'eliteDamage'], values: [0.06, 0.09, 0.12, 0.15] },
];

export const BLESSING_BY_ID = Object.fromEntries(BLESSINGS.map((b) => [b.id, b]));
export const blessingValue = (blessing, level) => (level >= BLESSING_FROM ? blessing.values[level - BLESSING_FROM] : 0);
