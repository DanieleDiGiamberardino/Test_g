// Potenziamento degli slot: il livello resta allo slot anche cambiando oggetto
export const ENHANCE = {
  maxLevel: 20,
  statPerLevel: 0.06, // sulle stat base dell'oggetto, non sugli affissi
  awakeningEvery: 5,
  // Solo i passaggi di Risveglio (a +5, +10, +15, +20) chiedono anche Frammenti
  awakeningFragments: [15, 50, 110, 200],
  // Oro per ogni passaggio, da +1 a +20. Dipende solo dallo slot: ogni gradino segue le entrate della fascia in cui
  // il tetto lo apre (15–30 minuti per salire a +5 e +8, 1–2 ore da +10 in su; tools/progress-bench.mjs)
  gold: [
    60, 110, 170, 250, 360, 520, 770, 1110, 6000, 10500,
    13000, 19000, 27000, 90000, 320000, 480000, 700000, 1050000, 1500000, 2000000,
  ],
  // Tetto per livello dell'eroe: [dal livello, massimo]
  caps: [[1, 5], [10, 8], [20, 10], [30, 13], [45, 15], [60, 18], [75, 20]],
};

export const isAwakeningStep = (level) => (level + 1) % ENHANCE.awakeningEvery === 0;

// Fin dove può salire uno slot. Chi è già oltre tiene livello e bonus, ma non sale finché il tetto non lo raggiunge
export const enhanceCap = (heroLevel) => ENHANCE.caps.findLast(([from]) => heroLevel >= from)[1];

// Il gradino dopo: { level, cap }, oppure null in cima
export function nextEnhanceCap(heroLevel) {
  const next = ENHANCE.caps.find(([from]) => from > heroLevel);
  return next ? { level: next[0], cap: next[1] } : null;
}

// Costo per passare da `level` a `level + 1`
export function getEnhanceCost(level) {
  const awakening = isAwakeningStep(level);
  return {
    gold: ENHANCE.gold[level],
    fragments: awakening ? ENHANCE.awakeningFragments[(level + 1) / ENHANCE.awakeningEvery - 1] || 0 : 0,
  };
}

// Bonus Risveglio: si accumula a +5, +10, +15, +20 e vale anche a slot vuoto
export const AWAKENINGS = {
  weapon: { desc: '+5% Critico', bonus: { crit: 0.05 } },
  helm:   { desc: '+8% Mana massimo', bonus: { maxManaPct: 0.08 } },
  armor:  { desc: '+8% HP massimi', bonus: { hpPct: 0.08 } },
  pants:  { desc: '+6% Difesa', bonus: { defensePct: 0.06 } },
  boots:  { desc: '+4% Velocità di movimento', bonus: { speedPct: 0.04 } },
  ring:   { desc: '-5% Cooldown', bonus: { cdr: 0.05 } },
};
