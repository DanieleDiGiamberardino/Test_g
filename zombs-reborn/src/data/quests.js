export const QUEST_ITEMS = {
  ratkin_tail: { id: 'ratkin_tail', name: 'Coda di Ratkin', from: 'ratkin', color: '#f9a8d4' },
  wolf_fang: { id: 'wolf_fang', name: 'Zanna di Lupo', from: 'wolf', color: '#f8fafc' },
};

export const QUEST_CHAIN = [
  { id: 'q_ratkin', title: 'Infestazione', type: 'kill', target: 'ratkin', count: 8, desc: 'Uccidi 8 Ratkin', rewards: { xp: 80, gold: 60, item: { slot: 'helm', rarity: 'uncommon' } } },
  { id: 'q_tails', title: 'Prove per l’Anziano', type: 'collect', target: 'ratkin_tail', count: 6, desc: 'Raccogli 6 Code di Ratkin', rewards: { xp: 130, gold: 90, item: { slot: 'boots', rarity: 'uncommon' } } },
  { id: 'q_wolves', title: 'Il Bosco Ulula', type: 'kill', target: 'wolf', count: 10, desc: 'Uccidi 10 Lupi', rewards: { xp: 220, gold: 140, item: { slot: 'armor', rarity: 'uncommon' } } },
  { id: 'q_fangs', title: 'Zanne Affilate', type: 'collect', target: 'wolf_fang', count: 5, desc: 'Raccogli 5 Zanne di Lupo', rewards: { xp: 300, gold: 180, item: { slot: 'weapon', rarity: 'rare' } } },
  { id: 'q_king', title: 'Il Re delle Fogne', type: 'kill', target: 'ratkin_king', count: 1, desc: 'Sconfiggi il Re dei Ratkin', rewards: { xp: 500, gold: 400, item: { slot: 'ring', rarity: 'epic' } } },
  // Zona 2: Rovine di Valscura
  { id: 'q_gate', title: 'Oltre il Varco', type: 'visit', target: 'valscura', count: 1, desc: 'Attraversa il Varco a nord e raggiungi Valscura', rewards: { xp: 1200, gold: 250, item: { slot: 'weapon', rarity: 'rare' } } },
  // `targets`: contati insieme, in qualsiasi ordine
  { id: 'q_threats', title: 'Le Tre Minacce', type: 'multi', targets: { ruin_raider: 15, bone_guardian: 12, shadow_cultist: 10 }, count: 37, desc: 'Elimina Predoni, Guardiani d’Ossa e Cultisti', rewards: { xp: 6000, gold: 900, item: { slot: 'armor', rarity: 'epic' } } },
  { id: 'q_lord', title: 'Il Signore delle Ceneri', type: 'kill', target: 'ash_lord', count: 1, desc: 'Sconfiggi il Signore delle Ceneri', rewards: { xp: 4000, gold: 1200, item: { slot: 'ring', rarity: 'epic' } } },
  { id: 'q_abyss', title: 'Pronto per l’Abisso', type: 'level', target: 25, count: 25, desc: 'Raggiungi il Lv. 25 per sfidare i Dungeon Mitici', rewards: { xp: 2000, gold: 800, item: { slot: 'weapon', rarity: 'epic' } } },
];

// Dopo la catena: caccia che alterna i bersagli adatti al livello di inizio caccia
const HUNTS = [
  { from: 20, pool: [{ target: 'shadow_cultist', label: 'Cultisti', xp: 900, gold: 260 }, { target: 'bone_guardian', label: 'Guardiani d’Ossa', xp: 700, gold: 220 }] },
  { from: 15, pool: [{ target: 'bone_guardian', label: 'Guardiani d’Ossa', xp: 700, gold: 220 }, { target: 'ruin_raider', label: 'Predoni', xp: 450, gold: 170 }] },
  { from: 10, pool: [{ target: 'ruin_raider', label: 'Predoni', xp: 450, gold: 170 }] },
  { from: 1, pool: [{ target: 'ratkin', label: 'Ratkin', xp: 150, gold: 100 }, { target: 'wolf', label: 'Lupi', xp: 260, gold: 160 }] },
];

export function getRepeatableQuest(round, level = 1) {
  const { pool } = HUNTS.find((h) => level >= h.from) || HUNTS.at(-1);
  const hunt = pool[round % pool.length];
  const count = 15;
  return {
    id: `hunt_${round}`,
    title: 'Caccia Continua',
    type: 'kill',
    target: hunt.target,
    count,
    desc: `Uccidi ${count} ${hunt.label}`,
    rewards: { xp: hunt.xp, gold: hunt.gold, item: { slot: null, rarity: 'uncommon' } },
  };
}
