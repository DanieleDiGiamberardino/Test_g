// Taglie: contratti che avanzano mentre si combatte. `event` è il fatto contato, `needs` il
// requisito per proporle (letto da BountySystem). Punti: 1 ordinarie, 2 Élite e Spedizioni
const bounty = (id, title, desc, event, goal, points, needs = {}) => ({ id, title, desc, event, goal, points, needs });

export const BOUNTIES = [
  bounty('b_slayer', 'Strage', 'Abbatti 50 nemici', 'kill', 50, 1),
  bounty('b_reflex', 'Riflessi d’Acciaio', 'Esegui 8 Schivate Perfette', 'perfectDodge', 8, 1),
  bounty('b_boss', 'Taglia sul Capo', 'Elimina 2 Boss di zona', 'boss', 2, 2, { level: 6 }),
  bounty('b_parry', 'Guardia Ferrea', 'Riesci in 6 Parate', 'parry', 6, 1, { parry: true }),
  bounty('b_elite', 'Capibranco', 'Abbatti 5 nemici Élite', 'elite', 5, 2, { difficulty: 'heroic' }),
  bounty('b_expedition', 'Incarico nel Portale', 'Completa una Spedizione', 'expedition', 1, 2, { level: 25 }),
  bounty('b_interrupt', 'Silenzio Forzato', 'Interrompi 3 lanci dei Boss', 'interrupt', 3, 2, { level: 25 }),
  bounty('b_obelisk', 'Spezzare la Corruzione', 'Distruggi 3 Obelischi Corrotti', 'obelisk', 3, 2, { difficulty: 'nightmare' }),
  bounty('b_hunter', 'Preda del Vuoto', 'Abbatti il Cacciatore del Vuoto', 'hunter', 1, 2, { difficulty: 'torment' }),
];

export const BOUNTY_BY_ID = Object.fromEntries(BOUNTIES.map((b) => [b.id, b]));

export const BOUNTY_RULES = {
  active: 3,
  chestEvery: 5,
  // Oro = base × curva del livello dell'eroe; Sigilli per punto, +25% per livello di Bacheca oltre il primo
  gold: 120,
  sigilsPerPoint: 2,
  boardBonus: 0.25,
};

export const CHESTS = [
  { id: 'gear', name: 'Cassa Armi e Armature', desc: 'Un pezzo per il tuo slot più debole' },
  { id: 'riches', name: 'Cassa Oro e Frammenti', desc: 'Oro e Frammenti in abbondanza' },
  { id: 'relic', name: 'Cassa Reliquie e Sigilli', desc: 'Sigilli della Gilda, forse una Reliquia mancante' },
];
export const CHEST_TUNING = {
  goldMult: 8,
  fragments: 25,
  sigils: 6,
  relicChance: 0.2,
  // Per livello di Bacheca oltre il primo
  relicPerLevel: 0.1,
  rarity: ['rare', 'epic', 'epic', 'legendary', 'legendary'],
};
