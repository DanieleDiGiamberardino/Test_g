// Mago: DPS elementale ad area. Skill, rune e talenti (le meccaniche dei talenti sono in game/kits/KitTalents.js)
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

const talent = (id, name, desc, kind, params = {}) => ({ id, name, desc, kind, ...params });

export const MAGE_TALENTS = [
  { id: 'r5', level: 5, options: [
    talent('mg_focus', 'Concentrazione', 'Dopo un’abilità il prossimo dardo fa +100% danni.', 'empower', { bonus: 1 }),
    talent('mg_overflow', 'Traboccamento', 'Ogni 3° dardo esplode ad area.', 'nth', { every: 3, radius: 110, mult: 0.9 }),
  ] },
  { id: 'r10', level: 10, options: [
    talent('mg_ember', 'Scintille', 'I dardi hanno il 25% di Bruciare.', 'basicState', { state: 'burn', chance: 0.25 }),
    talent('mg_surge', 'Impulso', 'I critici riducono le ricariche di 0,5s (al massimo ogni 0,5s).', 'critCdr', { reduce: 0.5, cooldown: 0.5 }),
  ] },
  { id: 'r15', level: 15, options: [
    talent('mg_barrier', 'Barriera Istintiva', 'Sotto il 35% HP: scudo per 6s, ogni 30s.', 'lastStand', { threshold: 0.35, shieldPct: 0.3, duration: 6, cooldown: 30 }),
    talent('mg_siphon', 'Sifone di Mana', 'Ogni uccisione ripristina il 6% del Mana e cura il 2% degli HP.', 'killRestore', { manaPct: 0.06, healPct: 0.02 }),
  ] },
  { id: 'r20', level: 20, options: [
    talent('mg_pyre', 'Pira', 'I nemici che muoiono Bruciando esplodono.', 'killBlast', { state: 'burn', radius: 100, mult: 1.5 }),
    talent('mg_brittle', 'Fragilità', '+35% danni ai nemici Congelati o Storditi.', 'stateBonus', { states: ['frozen', 'stun'], bonus: 0.35 }),
  ] },
  { id: 'r25', level: 25, options: [
    talent('mg_blink', 'Flusso Gelido', 'La Nova ricarica il dardo, che diventa potenziato.', 'castReset', { slot: 1 }),
    talent('mg_momentum', 'Slancio Arcano', 'Durante lo Scudo ogni uccisione lo prolunga di 1s (massimo +6s).', 'buffExtend', { seconds: 1, max: 6 }),
  ] },
  { id: 'r30', level: 30, options: [
    talent('mg_archon', 'Arconte', 'Lo Scudo Arcano dimezza le ricariche delle altre abilità.', 'ultimateCdr', { mult: 0.5 }),
    talent('mg_combust', 'Combustione', 'Contro i nemici Bruciati: +25% danni, e curi il 3% del danno.', 'stateBonus', { states: ['burn'], bonus: 0.25, healPct: 0.03 }),
  ] },
];
