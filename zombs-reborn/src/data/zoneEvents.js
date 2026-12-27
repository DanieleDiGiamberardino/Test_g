// Eventi di Zona: tarature e testi. I luoghi (landmark con `event`) stanno in `data/landscape/`
export const ZONE_EVENTS = {
  pietra: {
    id: 'pietra', name: 'Pietra Profanata', color: '#a78bfa', limit: 70, radius: 140, hold: 25,
    goal: 'Resta nel cerchio e resisti', unit: 's', waveEvery: 9,
    waves: [['light', 'light'], ['light', 'light', 'heavy'], ['light', 'light', 'heavy']],
  },
  rituale: {
    id: 'rituale', name: 'Rituale Élite', color: '#f87171', limit: 75, radius: 260,
    goal: 'Abbatti l’Officiante', unit: '', affixes: 2, leader: 'Officiante',
    waves: [['heavy', 'light', 'light']],
  },
  imboscata: {
    id: 'imboscata', name: 'Imboscata della Carovana', color: '#fbbf24', limit: 75, radius: 260,
    goal: 'Respingi le tre ondate', unit: '', waveEvery: 20,
    waves: [['light', 'light', 'light'], ['light', 'light', 'heavy'], ['light', 'light', 'heavy']],
  },
};

// Nemici per regione: `light` il comune, `heavy` quello robusto o a distanza (guida anche il Rituale).
// `power`: quota di HP e danno, più bassa dove i nemici crescono più in fretta dell’equipaggiamento
export const EVENT_FOES = {
  lightshire: { light: 'ratkin', heavy: 'wolf', power: 1 },
  valscura: { light: 'ruin_raider', heavy: 'shadow_cultist', power: 1 },
  deserto: { light: 'dune_scorpion', heavy: 'sun_priest', power: 1 },
  tundra: { light: 'rime_elemental', heavy: 'frost_brute', power: 0.7 },
  ossidiana: { light: 'obsidian_fury', heavy: 'basalt_golem', power: 0.5 },
};

export const EVENT_RULES = {
  // Secondi in regione prima di una proposta, e quanto resta aperta
  every: 90,
  offer: 120,
  // Presenza: oltre `range` px per `away` secondi l'evento fallisce
  range: 700,
  away: 10,
  // Distanza da cui arrivano i nemici, e quanto si lasciano trascinare
  spawn: 270,
  // Quota di HP e danno rispetto a un nemico della regione dello stesso livello: qui arrivano in gruppo
  foeHp: 0.65,
  foeDamage: 0.55,
  leaderHp: 1.2,
  leaderDamage: 0.4,
  leash: 1000,
  startRange: 130,
};

export const EVENT_REWARDS = {
  // Attesa reale d'account per regione, in secondi
  wait: 600,
  sigils: 2,
  // Oro in Punti Taglia: vale quanto una Taglia da 1
  goldPoints: 1,
  fragments: 6,
  item: { rituale: 'rare' },
};
