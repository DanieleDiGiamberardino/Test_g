// Difficoltà della campagna. `altLevel`: livello minimo per chi l'ha già sbloccata sull'account (senza, il floor). Fuori da Normale ogni sotto-area ha una fascia fissa (regionBands.js)
// compresa tra `floor` e `cap`. `hpMult` e `dmgMult` sono [al floor, al cap]: sotto il Lv. 30 l'eroe cresce
// meno dei nemici e in alto l'equipaggiamento li supera. Tarati con le simulazioni di tests/step7b.test.js
const diff = (data) => ({
  floor: null, cap: null, hpMult: [1, 1], dmgMult: [1, 1], xpMult: 1, goldMult: 1, rarity: null, setMult: 1,
  eliteChance: 0, eliteAffixes: [0, 0], fragments: 0, ...data,
});

export const DIFFICULTIES = [
  diff({ id: 'normal', name: 'Normale', color: '#cbd5e1', bonus: 'Livelli base delle zone', hint: 'Sempre disponibile' }),
  diff({
    id: 'heroic', name: 'Eroica', color: '#38bdf8', floor: 30, cap: 40, altLevel: 25, hpMult: [0.7, 0.8], dmgMult: [0.47, 0.6], xpMult: 1.4, goldMult: 1.4,
    rarity: { rare: 1.5, epic: 2, legendary: 2 }, eliteChance: 0.2, eliteAffixes: [1, 1],
    unlock: { level: 30, bestiary: 'obsidian_dragon' },
    bonus: 'Nemici Lv. 30–40 • +40% XP e Oro • rarità migliore • nemici Élite',
    hint: 'Sconfiggi il Drago d’Ossidiana o raggiungi il Lv. 30',
  }),
  diff({
    id: 'nightmare', name: 'Incubo', color: '#c084fc', obelisks: true, floor: 41, cap: 60, hpMult: [0.8, 1.5], dmgMult: [0.6, 1.5], xpMult: 1.9, goldMult: 1.8,
    rarity: { rare: 2.5, epic: 5, legendary: 5 }, setMult: 1.2, eliteChance: 0.35, eliteAffixes: [1, 2], fragments: 4,
    unlock: { level: 45, clearLevel: 40 },
    bonus: 'Nemici Lv. 41–60 • +90% XP, +80% Oro • Frammenti da Élite e Boss • più Élite',
    hint: 'Completa una spedizione Lv. 40+ o raggiungi il Lv. 45',
  }),
  diff({
    id: 'torment', name: 'Tormento', color: '#f87171', obelisks: true, floor: 61, cap: 80, hpMult: [1.2, 2.1], dmgMult: [0.9, 2.2], xpMult: 2.6, goldMult: 2.3,
    rarity: { rare: 4, epic: 14, legendary: 14 }, setMult: 1.4, eliteChance: 0.5, eliteAffixes: [1, 2], fragments: 8,
    unlock: { level: 60, clear: 'citadel' },
    bonus: 'Nemici Lv. 61–80 • +160% XP, +130% Oro • molti Epici e Leggendari',
    hint: 'Completa la Cittadella del Titano o raggiungi il Lv. 60',
  }),
];

export const DIFFICULTY_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));
// Frammenti dei Boss di zona rispetto a quelli di un Élite
export const BOSS_FRAGMENT_MULT = 3;
