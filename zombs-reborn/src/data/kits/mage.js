// Mago: DPS elementale ad area. Skill e rune (i talenti sono in data/talents/)
export const MAGE_SKILLS = [
  {
    id: 'fireball', key: '1', name: 'Palla di Fuoco', desc: 'Sfera che esplode e Brucia.', unlockLevel: 1, mana: 14, cooldown: 4,
    range: 340, radius: 85, mult: 2, speed: 520, ai: 'target', tags: ['heavy'], applies: ['burn'],
    variants: [
      { id: 'blast', name: 'Deflagrante', desc: 'Esplosione molto più ampia.', radiusMult: 1.5 },
      { id: 'triple', name: 'Triplice', desc: 'Tre sfere a ventaglio, ciascuna al 55%.', count: 3, countMult: 0.55 },
      { id: 'lingering', name: 'Persistente', desc: 'Lascia una pozza di fuoco per 3s.', pool: { duration: 3, interval: 0.5, mult: 0.25 } },
    ],
  },
  {
    id: 'frostnova', key: '2', name: 'Nova di Gelo', desc: 'Onda gelida intorno a te che Congela.', unlockLevel: 2, mana: 18, cooldown: 9,
    radius: 145, mult: 1.2, freeze: 2, ai: 'nova', tags: [], applies: ['frozen'],
    variants: [
      { id: 'wide', name: 'Ampia', desc: 'Raggio molto maggiore.', radiusMult: 1.4 },
      { id: 'glacial', name: 'Glaciale', desc: 'Il congelamento dura 3,5s.', freeze: 3.5 },
      { id: 'shards', name: 'Schegge', desc: 'Lancia 8 schegge tutto intorno.', shards: 8, shardMult: 0.7 },
    ],
  },
  {
    id: 'chain', key: '3', name: 'Catena di Fulmini', desc: 'Fulmine che salta tra i nemici.', unlockLevel: 3, mana: 20, cooldown: 6,
    range: 330, mult: 1.7, jumps: 3, jumpRange: 180, ai: 'target', tags: ['ignite'],
    variants: [
      { id: 'forked', name: 'Ramificata', desc: '+3 salti.', jumps: 3 },
      { id: 'overload', name: 'Sovraccarico', desc: 'Il primo bersaglio subisce il doppio.', firstMult: 2 },
      { id: 'conductive', name: 'Conduttiva', desc: 'Ogni nemico colpito riduce le altre ricariche di 0,4s.', cdrPerHit: 0.4 },
    ],
  },
  {
    id: 'arcaneshield', key: '4', name: 'Scudo Arcano', desc: 'Scudo e potere arcano per qualche secondo.', unlockLevel: 4, mana: 25, cooldown: 16,
    shieldPct: 0.3, atkBuff: 0.2, duration: 8, ai: 'buff', buff: true,
    variants: [
      { id: 'reflect', name: 'Riflettente', desc: '40% di spine finché dura.', thorns: 0.4 },
      { id: 'mending', name: 'Rigenerante', desc: 'Recuperi il 3% degli HP al secondo.', regenPct: 0.03 },
      { id: 'burst', name: 'Esplosivo', desc: 'Al lancio un’esplosione arcana ad area.', burstRadius: 140, burstMult: 1.6 },
    ],
  },
];
