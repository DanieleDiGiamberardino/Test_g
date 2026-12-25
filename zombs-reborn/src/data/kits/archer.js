// Arciere: DPS su bersaglio singolo e mobilità
export const ARCHER_SKILLS = [
  {
    id: 'rapidshot', key: '1', name: 'Tiro Rapido', desc: 'Raffica di frecce che Marchia.', unlockLevel: 1, mana: 10, cooldown: 4,
    range: 340, mult: 0.62, count: 4, speed: 800, ai: 'target', tags: [], applies: ['mark'],
    variants: [
      { id: 'volley', name: 'Raffica', desc: '+2 frecce.', extra: 2 },
      { id: 'fan', name: 'Ventaglio', desc: '6 frecce aperte a ventaglio.', extra: 2, spread: 0.9 },
      { id: 'stalker', name: 'Cacciatore', desc: '+40% danni ai nemici già Marchiati.', markedBonus: 0.4 },
    ],
  },
  {
    id: 'pierce', key: '2', name: 'Tiro Perforante', desc: 'Freccia pesante che trapassa tutti.', unlockLevel: 2, mana: 16, cooldown: 6,
    range: 440, mult: 2.3, speed: 900, ai: 'target', tags: ['ignite', 'heavy'],
    variants: [
      { id: 'weighty', name: 'Pesante', desc: '+35% danni, punta più larga.', damageMult: 1.35, size: 16 },
      { id: 'twin', name: 'Gemello', desc: 'Due frecce affiancate, ciascuna al 70%.', count: 2, countMult: 0.7 },
      { id: 'rend', name: 'Squarciante', desc: 'Fa sanguinare fino a 3 volte.', bleedStacks: 3 },
    ],
  },
  {
    id: 'rain', key: '3', name: 'Pioggia di Frecce', desc: 'Frecce dal cielo sul bersaglio.', unlockLevel: 3, mana: 22, cooldown: 9,
    range: 380, radius: 120, mult: 2.3, duration: 2.5, interval: 0.5, ai: 'cluster', tags: [],
    variants: [
      { id: 'fire', name: 'Incendiaria', desc: 'Le frecce Bruciano.', applies: ['burn'] },
      { id: 'dense', name: 'Fitta', desc: '+35% danni.', damageMult: 1.35 },
      { id: 'snare', name: 'Rallentante', desc: 'I nemici sotto la pioggia sono rallentati.', slow: 0.5 },
    ],
  },
  {
    id: 'leap', key: '4', name: 'Balzo', desc: 'Salti indietro e tiri più veloce.', unlockLevel: 4, mana: 14, cooldown: 10,
    distance: 190, atkBuff: 0.2, duration: 6, ai: 'escape', buff: true,
    variants: [
      { id: 'evasive', name: 'Evasivo', desc: 'Atterri con uno scudo del 20% degli HP.', shieldPct: 0.2 },
      { id: 'trap', name: 'Trappola', desc: 'Lasci una trappola che ferisce e Stordisce.', trap: { radius: 80, mult: 1.6, stun: 2 } },
      { id: 'assault', name: 'Offensivo', desc: 'Atterrando scocchi 7 frecce, +25% velocità d’attacco.', arrows: 7, arrowMult: 0.7, atkSpeed: 0.25 },
    ],
  },
];
