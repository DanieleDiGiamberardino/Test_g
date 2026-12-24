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
];

// Dopo la catena: caccia che alterna i bersagli
export function getRepeatableQuest(round) {
  const wolf = round % 2 === 1;
  const count = 15;
  return {
    id: `hunt_${round}`,
    title: 'Caccia Continua',
    type: 'kill',
    target: wolf ? 'wolf' : 'ratkin',
    count,
    desc: wolf ? `Uccidi ${count} Lupi` : `Uccidi ${count} Ratkin`,
    rewards: { xp: wolf ? 260 : 150, gold: wolf ? 160 : 100, item: { slot: null, rarity: 'uncommon' } },
  };
}
