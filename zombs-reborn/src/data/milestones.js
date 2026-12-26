// Pietre Miliari della campagna: i passaggi veri del gioco, senza compiti riempitivi.
// `check` è valutato da MilestoneSystem; `boss` indica il bersaglio sulla mappa.
// Gli XP ridistribuiscono quelli della vecchia catena di quest (14.430 in tutto)
const stone = (id, title, desc, check, rewards, extra = {}) => ({ id, title, desc, check, rewards, ...extra });

export const MILESTONES = [
  stone('m_king', 'Il Re delle Fogne', 'Sconfiggi il Re dei Ratkin a Lightshire', { bestiary: 'ratkin_king' },
    { xp: 1230, gold: 400, sigils: 5, relic: true }, { boss: 'ratkin_king', legacy: 'q_king' }),
  stone('m_lord', 'Il Signore delle Ceneri', 'Sconfiggi il Signore delle Ceneri a Valscura', { bestiary: 'ash_lord' },
    { xp: 4000, gold: 1200, sigils: 8, item: { slot: 'ring', rarity: 'epic' } }, { boss: 'ash_lord', legacy: 'q_lord' }),
  stone('m_awaken', 'Primo Risveglio', 'Porta uno slot dell’Enhance a +5', { awaken: true },
    { xp: 1200, fragments: 25, sigils: 5 }),
  stone('m_evolved', 'Nuova Via', 'Sblocca la prima skill Evoluta nei Talenti', { evolved: true },
    { xp: 6000, gold: 600, sigils: 5 }),
  stone('m_expedition', 'Oltre il Portale', 'Completa la prima Spedizione', { clears: true },
    { xp: 2000, gold: 900, sigils: 10, item: { slot: 'weapon', rarity: 'epic' } }),
  stone('m_heroic', 'Crepuscolo di Guerra', 'Sblocca la difficoltà Eroica', { unlock: 'heroic' },
    { gold: 1200, fragments: 25, sigils: 8 }),
  stone('m_mastery', 'Maestria Attiva', 'Esegui una Schivata Perfetta o una Parata in Spedizione', { seen: 'mastery' },
    { gold: 1500, sigils: 8 }),
  stone('m_nightmare', 'Eclissi Scarlatta', 'Sblocca la difficoltà Incubo', { unlock: 'nightmare' },
    { gold: 3000, fragments: 40, sigils: 10 }),
  stone('m_nightboss', 'Sfida all’Incubo', 'Sconfiggi un Boss di zona in Incubo', { seen: 'nightboss' },
    { sigils: 12, fragments: 50, item: { slot: 'armor', rarity: 'legendary' } }),
  stone('m_torment', 'Frattura del Vuoto', 'Sblocca la difficoltà Tormento', { unlock: 'torment' },
    { gold: 8000, fragments: 60, sigils: 12 }),
  stone('m_hunter', 'Cacciare il Cacciatore', 'Abbatti il Cacciatore del Vuoto', { seen: 'hunter' },
    { sigils: 20, fragments: 100, item: { slot: 'weapon', rarity: 'legendary' } }),
  // Draghi di Aldemara: in coda, così l'ordine delle tappe precedenti non cambia. Senza XP
  stone('m_dune', 'Scaglie nella Sabbia', 'Sconfiggi il Drago delle Dune nel Deserto Cremisi', { bestiary: 'dune_dragon' },
    { gold: 1500, fragments: 30, sigils: 10, item: { slot: 'boots', rarity: 'epic' } }, { boss: 'dune_dragon' }),
  stone('m_frost', 'Il Respiro Bianco', 'Sconfiggi il Drago del Gelo nella Tundra Glaciale', { bestiary: 'frost_dragon' },
    { gold: 2500, fragments: 45, sigils: 12, item: { slot: 'helm', rarity: 'epic' } }, { boss: 'frost_dragon' }),
  stone('m_obsidian', 'Cuore di Lava', 'Sconfiggi il Drago d’Ossidiana nelle Terre Ossidiana', { bestiary: 'obsidian_dragon' },
    { gold: 4000, fragments: 60, sigils: 15, item: { slot: 'weapon', rarity: 'legendary' } }, { boss: 'obsidian_dragon' }),
];

export const MILESTONE_BY_ID = Object.fromEntries(MILESTONES.map((m) => [m.id, m]));

// La vecchia catena di quest, nell'ordine: serve solo a leggere i salvataggi precedenti
export const LEGACY_QUEST_IDS = ['q_ratkin', 'q_tails', 'q_wolves', 'q_fangs', 'q_king', 'q_gate', 'q_threats', 'q_lord', 'q_abyss'];
