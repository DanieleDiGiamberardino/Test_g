// Bauli e Santuari delle spedizioni. Le quote di Oro e ◆ si riferiscono al premio di vittoria
export const CHESTS = {
  ordinary: { id: 'ordinary', name: 'Baule', goldShare: 0.12, fragmentShare: 0.15 },
  treasure: { id: 'treasure', name: 'Baule del Tesoro', goldShare: 0.3, fragmentShare: 0.4, item: true, sigils: [2, 4] },
};

export const LOCKED_LABEL = 'Sconfiggi il Guardiano';

// Élite a guardia del Tesoro: il nemico più robusto della spedizione, con questi affissi
export const GUARDIAN = { name: 'Guardiano del Tesoro', affixes: ['armored', 'frenzied'] };

// Uno per spedizione, a sorte; vale per tutta la squadra e non si accumula
export const SHRINE_DURATION = 35;
export const SHRINES = {
  fury: { id: 'fury', name: 'Santuario della Furia', color: '#f87171', mods: { atkSpeed: 0.25, crit: 0.15 } },
  wind: { id: 'wind', name: 'Santuario del Vento', color: '#4ade80', mods: { speedPct: 0.3, cdr: 0.2 } },
  aegis: { id: 'aegis', name: 'Santuario dell’Egida', color: '#fde68a', mods: {}, shieldPct: 0.35, regenPct: 0.01 },
};
export const SHRINE_IDS = Object.keys(SHRINES);
export const shrineBuff = (id) => `shrine_${id}`;
