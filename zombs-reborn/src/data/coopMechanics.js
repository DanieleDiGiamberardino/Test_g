// Stagger, interruzioni e meccaniche di ruolo. `partySize` va da 1 a 3
export const COOP_MAX = 3;

export const STAGGER = {
  base: 260, perMember: 0.7, growth: 1.4, maxGrowth: 2.5,
  // Per lancio di skill (slot 0..3): pesanti e di controllo pesano di più
  skill: [30, 45, 40, 25],
  // Le skill lanciate dall'AFK o dall'Auto-Cast spingono molto meno
  autoFactor: 0.25,
  basic: 0.4,
  interrupt: 0.35,
  window: 4.5,
  damageBonus: 0.3,
};

export const coopSize = (partySize) => Math.max(1, Math.min(COOP_MAX, partySize));

export const staggerCapacity = (partySize, breaks) => STAGGER.base
  * (1 + STAGGER.perMember * (coopSize(partySize) - 1))
  * Math.min(STAGGER.maxGrowth, STAGGER.growth ** breaks);

// Da soli la torre è una e la scarica è ridotta: nessuna meccanica resta impossibile
export const soakTowers = (partySize) => Math.min(coopSize(partySize), 2);
export const stackMult = (partySize) => (coopSize(partySize) === 1 ? 0.6 : 1);

export const CORROSION = { duration: 8, defensePct: -0.25, tick: 1, mult: 0.18 };
// Skill del Chierico che purificano
export const CLEANSE_SKILLS = ['healwave', 'blessing'];
export const CLEANSABLE = ['corrosion'];

// Ruoli previsti per il co-op: la Provocazione avrà effetto solo con più eroi in campo
export const ROLES = {
  warrior: ['cone', 'taunt', 'soak'],
  mage: ['adds', 'stagger', 'burst'],
  archer: ['adds', 'stagger', 'burst'],
  cleric: ['cleanse'],
};
