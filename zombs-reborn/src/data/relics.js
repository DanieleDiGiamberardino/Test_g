export const RELIC_RARITIES = {
  common:    { label: 'COMUNE',     color: '#94a3b8' },
  rare:      { label: 'RARA',       color: '#38bdf8' },
  epic:      { label: 'EPICA',      color: '#c084fc' },
  legendary: { label: 'LEGGENDARIA', color: '#f59e0b' },
};

export const RELICS = {
  thorns: {
    id: 'thorns',
    name: 'Mura Spinose',
    rarity: 'rare',
    desc: 'Gli edifici riflettono il 35% del danno subito sugli zombie attaccanti.',
  },
  vampirism: {
    id: 'vampirism',
    name: 'Lama Vampirica',
    rarity: 'epic',
    desc: 'Ogni uccisione ti cura di +4 HP (raddoppiato sui Boss).',
  },
  overclock: {
    id: 'overclock',
    name: 'Sovraccarico',
    rarity: 'epic',
    desc: 'Tutte le Torrette sparano il 20% più velocemente.',
  },
  midas: {
    id: 'midas',
    name: 'Tocco di Mida',
    rarity: 'rare',
    desc: '+30% Oro da miniere e zombie uccisi.',
  },
  titan_heart: {
    id: 'titan_heart',
    name: 'Cuore di Titano',
    rarity: 'common',
    desc: '+80 HP massimi permanenti e rigenerazione diurna raddoppiata.',
  },
  adrenaline: {
    id: 'adrenaline',
    name: 'Adrenalina',
    rarity: 'rare',
    desc: '-25% cooldown su Scatto [SHIFT] e Onda d’Urto [SPAZIO].',
  },
  heavy_shells: {
    id: 'heavy_shells',
    name: 'Munizioni Pesanti',
    rarity: 'legendary',
    desc: '+28% danno a tutte le Torrette e alle armi dell’Eroe.',
  },
  scholar: {
    id: 'scholar',
    name: 'Tomo Antico',
    rarity: 'common',
    desc: '+35% XP da tutte le uccisioni e +1 Punto Abilità immediato.',
  },
  artisan: {
    id: 'artisan',
    name: 'Sigillo del Fabbro',
    rarity: 'legendary',
    desc: 'Riparare la base costa il 40% in meno e le farm producono +25%.',
  },
};