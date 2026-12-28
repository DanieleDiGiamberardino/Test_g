// Destrieri di Aldemara: requisiti, prezzi, resa e colori. Il requisito serve solo a chi compra: la proprietà
// vale per tutto l'account, dal Lv. 1. `offRoad` e `road` moltiplicano la velocità finale, stivali e buff compresi
export const MOUNT = {
  // Metà larghezza di strade e sentieri
  roadHalf: 48,
  // Secondi senza poter risalire dopo un colpo diretto, preso o dato
  lock: 2.5,
  // Raggio di aggro dei nemici comuni mentre si cavalca
  aggro: 0.5,
  // Di quanto l'eroe siede più in alto dei suoi piedi
  ride: 24,
};

export const MOUNTS = [
  {
    id: 'lightshire', name: 'Destriero di Lightshire', gold: 4000, sigils: 0, offRoad: 1.55, road: 1.65,
    // Qui basta uno dei due; per gli altri servono entrambi
    need: { level: 8, bestiary: 'ratkin_king', any: true }, hint: 'Sconfiggi il Re dei Ratkin o raggiungi il Lv. 8',
    coat: ['#b4713a', '#7a4520'], mane: '#3b2413', cloth: '#1d4ed8',
  },
  {
    id: 'dune', name: 'Corsiero delle Dune', gold: 40000, sigils: 20, offRoad: 1.62, road: 1.72,
    need: { level: 18, bestiary: 'dune_dragon' }, hint: 'Lv. 18 e Drago delle Dune sconfitto',
    coat: ['#e2b866', '#a8782f'], mane: '#7c2d12', cloth: '#b91c1c',
  },
  {
    id: 'frost', name: 'Destriero Glaciale', gold: 150000, sigils: 45, offRoad: 1.7, road: 1.8,
    need: { level: 30, bestiary: 'frost_dragon' }, hint: 'Lv. 30 e Drago del Gelo sconfitto',
    coat: ['#e8f4fc', '#8fb4d1'], mane: '#38bdf8', cloth: '#334155',
  },
  {
    id: 'obsidian', name: 'Destriero d’Ossidiana', gold: 1500000, sigils: 80, offRoad: 1.78, road: 1.9,
    need: { level: 50, bestiary: 'obsidian_dragon' }, hint: 'Lv. 50 e Drago d’Ossidiana sconfitto',
    coat: ['#4a3560', '#221733'], mane: '#fb923c', cloth: '#7f1d1d',
  },
];

// Regole di prima della Stalla: servono una volta sola, a registrare ciò che gli eroi già creati avevano
export const LEGACY_UNLOCKS = {
  lightshire: { level: 4 },
  dune: { bestiary: 'dune_dragon', difficulty: 'heroic' },
  frost: { bestiary: 'frost_dragon', difficulty: 'nightmare' },
  obsidian: { bestiary: 'obsidian_dragon', difficulty: 'torment' },
};
// Allora Eroica si apriva così
export const LEGACY_HEROIC = { level: 25, bestiary: 'ash_lord' };

export const MOUNT_BY_ID = Object.fromEntries(MOUNTS.map((m) => [m.id, m]));
