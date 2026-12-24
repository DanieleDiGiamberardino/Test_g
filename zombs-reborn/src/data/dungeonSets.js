// Set esclusivi delle spedizioni. `stats` si somma ai bonus del gear, `effects` accende le meccaniche
export const SET_TUNING = {
  hunter: { attack: 0.04, atkSpeed: 0.03, max: 8, duration: 5 },
  mark: { duration: 5, bonus: 0.2 },
  eclipse: { duration: 6, attack: 0.2 },
  voidBurst: { every: 10, mult: 2.5, radius: 130 },
};

const set = (id, name, pieces, two, four) => ({
  id, name, rarity: 'legendary',
  pieces: Object.fromEntries(['helm', 'armor', 'pants', 'boots'].map((slot, i) => [slot, pieces[i]])),
  bonuses: [{ count: 2, ...two }, { count: 4, ...four }],
});

export const DUNGEON_SETS = {
  sage: set('sage', 'Set del Sapiente',
    ['Cappuccio del Sapiente', 'Veste del Sapiente', 'Brache del Sapiente', 'Sandali del Sapiente'],
    { desc: '+25% XP e +25% Oro.', stats: { xpPct: 0.25, goldPct: 0.25 } },
    { desc: 'Ogni uccisione libera un globo di XP (+15%) e le ricariche scendono del 10%.', effects: { xpOrb: 0.15, setCdr: 0.1 } }),
  seeker: set('seeker', 'Set del Cercatore',
    ['Elmo del Cercatore', 'Corazza del Cercatore', 'Gambali del Cercatore', 'Stivali del Cercatore'],
    { desc: '+30% Frammenti e +20% drop e rarità alta.', stats: { fragmentPct: 0.3, dropRate: 0.2 } },
    { desc: 'I critici danno +4% Attacco e +3% Velocità d’Attacco, fino a 8 cariche per 5s.', effects: { hunter: true } }),
  conqueror: set('conqueror', 'Set del Conquistatore',
    ['Elmo del Conquistatore', 'Corazza del Conquistatore', 'Gambali del Conquistatore', 'Calzari del Conquistatore'],
    { desc: '+25% Danno ai Boss e +15% Difesa.', stats: { bossDamage: 0.25, defensePct: 0.15 } },
    { desc: 'Le abilità marchiano il bersaglio per 5s: subisce +20% di tutti i danni.', effects: { skillMark: true } }),
  eclipse: set('eclipse', 'Set dell’Eclissi',
    ['Corona dell’Eclissi', 'Egida dell’Eclissi', 'Gambali dell’Eclissi', 'Passi dell’Eclissi'],
    { desc: '+30% XP e +20% Danno Mitico.', stats: { xpPct: 0.3, dungeonDamage: 0.2 } },
    { desc: 'Usare un’abilità dà a te e agli alleati +20% Attacco per 6s.', effects: { eclipse: true } }),
  void: set('void', 'Set del Vuoto',
    ['Diadema del Vuoto', 'Manto del Vuoto', 'Cosciali del Vuoto', 'Orme del Vuoto'],
    { desc: '+40% Oro e +30% Danno Mitico.', stats: { goldPct: 0.4, dungeonDamage: 0.3 } },
    { desc: 'Ogni 10° colpo tuo o di un alleato scatena un’esplosione del Vuoto (250% Attacco).', effects: { voidBurst: true } }),
};

export const DUNGEON_SET_LORE = {
  'Cappuccio del Sapiente': 'Chi lo indossa impara anche dagli errori degli altri.',
  'Veste del Sapiente': 'Le tasche sono piene di appunti che nessuno ha mai finito di leggere.',
  'Elmo del Cercatore': 'La visiera si appanna solo quando c’è un tesoro vicino.',
  'Corazza del Conquistatore': 'Ogni ammaccatura porta il nome di una fortezza caduta.',
  'Corona dell’Eclissi': 'Brilla soltanto quando il sole smette di farlo.',
  'Diadema del Vuoto': 'Pesa pochissimo, come se non fosse del tutto qui.',
};
