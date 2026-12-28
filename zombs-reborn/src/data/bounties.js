// Taglie: contratti che avanzano mentre si combatte. `event` è il fatto contato, `needs` il
// requisito per proporle (letto da BountySystem). Punti: 1 ordinarie, 2 Élite e Spedizioni
// `where` restringe il fatto (id del nemico, tipo di evento…); `needs.zones`: basta una regione aperta
const bounty = (id, title, desc, event, goal, points, needs = {}, where = null) => ({ id, title, desc, event, goal, points, needs, ...(where ? { where } : {}) });
const hunt = (id, title, desc, enemy, zone) => bounty(id, title, desc, 'kill', 10, 1, { zones: [zone] }, { id: enemy });

export const BOUNTIES = [
  bounty('b_slayer', 'Strage', 'Abbatti 50 nemici', 'kill', 50, 1),
  bounty('b_reflex', 'Riflessi d’Acciaio', 'Esegui 5 Schivate Perfette', 'perfectDodge', 5, 1, { level: 4 }),
  bounty('b_boss', 'Taglia sul Capo', 'Elimina 2 Boss di zona', 'boss', 2, 2, { level: 6 }),
  bounty('b_parry', 'Guardia Ferrea', 'Riesci in 6 Parate', 'parry', 6, 1, { parry: true }),
  bounty('b_elite', 'Capibranco', 'Abbatti 5 nemici Élite', 'elite', 5, 2, { difficulty: 'heroic' }),
  bounty('b_expedition', 'Incarico nel Portale', 'Completa una Spedizione', 'expedition', 1, 2, { level: 25 }),
  bounty('b_interrupt', 'Silenzio Forzato', 'Interrompi 3 lanci dei Boss', 'interrupt', 3, 2, { level: 25 }),
  bounty('b_obelisk', 'Spezzare la Corruzione', 'Distruggi 3 Obelischi Corrotti', 'obelisk', 3, 2, { difficulty: 'nightmare' }),
  bounty('b_hunter', 'Preda del Vuoto', 'Abbatti il Cacciatore del Vuoto', 'hunter', 1, 2, { difficulty: 'torment' }),
  bounty('b_events', 'Pronto Intervento', 'Completa 2 Eventi di Zona', 'zoneEvent', 2, 2, { level: 3 }),
  bounty('b_ritual', 'Rituale Spezzato', 'Interrompi un Rituale Élite', 'zoneEvent', 1, 2, { level: 6, zones: ['valscura', 'deserto', 'ossidiana'] }, { event: 'rituale' }),
  bounty('b_purify', 'Terra Purificata', 'Purifica una Pietra Profanata', 'zoneEvent', 1, 1, { level: 6 }, { event: 'pietra' }),
  hunt('b_cult', 'Culto d’Ombra', 'Abbatti 10 Cultisti dell’Ombra', 'shadow_cultist', 'valscura'),
  hunt('b_priests', 'Sacerdoti del Sole', 'Abbatti 10 Sacerdoti Solari', 'sun_priest', 'deserto'),
  hunt('b_rime', 'Cuori di Brina', 'Abbatti 10 Elementali di Brina', 'rime_elemental', 'tundra'),
  hunt('b_golems', 'Golem di Basalto', 'Abbatti 10 Golem di Basalto', 'basalt_golem', 'ossidiana'),
  bounty('b_dragon', 'Ammazzadraghi', 'Abbatti un Drago Elementale', 'boss', 1, 2, { zones: ['deserto', 'tundra', 'ossidiana'] }, { dragon: true }),
  bounty('b_guardian', 'Custode Caduto', 'Sconfiggi il Guardiano di un’alcova', 'kill', 1, 2, { level: 25 }, { guardian: true }),
  bounty('b_treasure', 'Alcova Violata', 'Apri un Baule del Tesoro in Spedizione', 'treasure', 1, 2, { level: 25 }),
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
