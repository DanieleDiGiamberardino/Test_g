// Minion prioritari: partono da un nemico base (stat, Bestiario) e ne cambiano comportamento
export const MINION_ARCHETYPES = {
  sniper: {
    base: 'shadow_cultist', name: 'Cecchino', hpMult: 0.9, speed: 95, keepRange: 300, radius: 16,
    color: '#881337', accent: '#fda4af', move: 'snipe', cooldown: 4.5, first: 1.5, range: 370,
  },
  shielder: {
    base: 'bone_guardian', name: 'Custode Scudiero', hpMult: 1.8, speed: 80, radius: 24,
    color: '#1e3a8a', accent: '#93c5fd', move: 'mend', cooldown: 6, first: 3, range: 600,
    aura: { radius: 140, reduction: 0.35 }, heal: { radius: 220, pct: 0.15, bossPct: 0.04 },
  },
  detonator: {
    base: 'ratkin', name: 'Detonatore', hpMult: 1.1, speed: 165, radius: 17,
    color: '#9a3412', accent: '#fdba74', move: 'detonate', cooldown: 1, first: 0, range: 110,
  },
  hazard_placer: {
    base: 'ruin_raider', name: 'Artigliere', hpMult: 0.95, speed: 100, keepRange: 270, radius: 18,
    color: '#3f6212', accent: '#bef264', move: 'mortar', cooldown: 5.5, first: 2, range: 420,
  },
};

// Aggiunti in coda alle ondate della spedizione, nell'ordine
export const WAVE_ARCHETYPES = [['sniper'], ['shielder', 'detonator'], ['hazard_placer', 'sniper']];

// Il Boss chiama rinforzi a metà vita
export const BOSS_ADDS = { at: 0.5, types: ['shielder', 'detonator', 'sniper'] };
