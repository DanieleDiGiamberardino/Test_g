// Attacchi con preavviso delle spedizioni. `mult` moltiplica il danno base del Boss Mitico
// di quella spedizione; `at`: dove nasce (sull'eroe o sulla fonte)
export const FAIR_MARGIN = 5;
// Quota massima dell'arena coperta insieme da preavvisi letali
export const ARENA_BUDGET = 0.42;
// Stacco minimo fra due risoluzioni letali
export const LETHAL_GAP = 0.35;

const deg = (d) => (d * Math.PI) / 180;

export const TELEGRAPHS = {
  // Boss
  slam: { name: 'Schianto', shape: 'circle', radius: 115, windup: 1.15, mult: 2.6, at: 'source', color: '#ef4444' },
  breath: { name: 'Cono di Fiamme', shape: 'cone', radius: 220, arc: deg(70), windup: 1.1, mult: 2.6, at: 'source', color: '#f97316' },
  ray: { name: 'Raggio', shape: 'line', width: 52, length: 380, windup: 1, mult: 2.4, at: 'source', color: '#f472b6' },
  voidring: { name: 'Anello del Vuoto', shape: 'donut', inner: 95, radius: 230, windup: 1.35, mult: 3, at: 'source', color: '#a855f7' },
  cataclysm: { name: 'Cataclisma', shape: 'circle', radius: 150, windup: 2.2, mult: 6, at: 'hero', color: '#dc2626', interruptible: true },
  // Meccaniche di gruppo
  soak: { name: 'Torre da occupare', shape: 'circle', radius: 62, windup: 2.2, mult: 3, at: 'soak', color: '#38bdf8', soak: true },
  stack: { name: 'Scarica condivisa', shape: 'circle', radius: 75, windup: 1.4, mult: 2, at: 'hero', color: '#facc15' },
  corrosive: { name: 'Getto Corrosivo', shape: 'circle', radius: 95, windup: 1.2, mult: 1.2, at: 'hero', color: '#84cc16', debuff: 'corrosion' },
  // Minion
  snipe: { name: 'Colpo del Cecchino', shape: 'line', width: 52, length: 380, windup: 1, mult: 1.8, at: 'source', color: '#f43f5e' },
  detonate: { name: 'Detonazione', shape: 'circle', radius: 95, windup: 1.05, mult: 2, at: 'source', color: '#fb923c', suicide: true },
  mortar: { name: 'Mortaio', shape: 'circle', radius: 85, windup: 1.25, mult: 1.3, at: 'hero', color: '#a3e635', pool: { duration: 5, tick: 0.5, mult: 0.12 } },
  // Cura del Custode: nessuna area, solo la barra del lancio
  mend: { name: 'Rito di Cura', shape: 'none', windup: 1.8, mult: 0, at: 'source', color: '#4ade80', interruptible: true },
};

// Proiettile dei Cultisti nelle spedizioni
export const HOSTILE_SHOT = { speed: 300, radius: 9, cooldown: 2.2, range: 340, mult: 0.45, color: '#22d3ee' };
