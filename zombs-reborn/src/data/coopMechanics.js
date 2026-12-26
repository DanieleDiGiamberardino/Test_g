// Stagger, interruzioni e meccaniche di ruolo. `partySize` va da 1 a 3
export const COOP_MAX = 3;

export const STAGGER = {
  base: 260, perMember: 0.7, growth: 1.4, maxGrowth: 2.5,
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
// Le skill con `cleanse` le tolgono
export const CLEANSABLE = ['corrosion'];

// Ruoli previsti per il co-op: la Provocazione avrà effetto solo con più eroi in campo
export const ROLES = {
  warrior: ['cone', 'taunt', 'soak'],
  mage: ['adds', 'stagger', 'burst'],
  archer: ['adds', 'stagger', 'burst'],
  cleric: ['cleanse'],
};

// Scaling sub-lineare per 1..3 giocatori. Il caso 4 del Solo "pronto co-op" resta lineare
export const PARTY_SCALING = { hp: [1, 1.75, 2.45], damage: [1, 1.05, 1.1] };
export const partyHp = (size, perMember = 0.7) => PARTY_SCALING.hp[size - 1] ?? 1 + perMember * (size - 1);
export const partyDamage = (size, perMember = 0.15) => PARTY_SCALING.damage[size - 1] ?? 1 + perMember * (size - 1);

export const AGGRO = {
  healFactor: 0.5,
  // Guerriero: Baluardo, altri rami; tutti gli altri 1,0
  role: { bulwark: 3.5, warrior: 1.5, other: 1 },
  melee: 90, meleeSwitch: 1.1, rangedSwitch: 1.3,
  taunt: { lead: 1.15, fixate: 4, radius: 230 },
};

export const SUPPORT = { radius: 260, smartRadius: 420, smartShare: 0.5 };
export const SYNERGY_BONUS = 0.15;

// Level Sync: oltre `margin` livelli di distanza dal contenuto si scalano HP, Attacco e Scudo
export const LEVEL_SYNC = { margin: 4, mentorEdge: 1.232, sidekickFloor: 0.85, maxDelta: 3, mentorSigils: 5 };

export const REVIVE = {
  bleedout: 30, crawl: 35, range: 64, hp: 0.5, guard: 2, pause: 1.5, decay: 0.25, campDelay: 5,
  // Secondi di canale e cariche condivise per dimensione del gruppo
  time: { 2: 2.2, 3: 3 }, double: 1.71, charges: { 2: 3, 3: 4 },
};
