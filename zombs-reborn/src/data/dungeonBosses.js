// Boss delle spedizioni: stesso id per tutti (il Bestiario conta "Boss Mitico"), attacchi di MobAttacks.js
export const MYTHIC_BOSS = {
  id: 'mythic_boss', shape: 'ratkin_king', name: 'Boss Mitico', level: 30, isBoss: true, radius: 44, speed: 105,
  attackRate: 1.3, aggro: 2000, xp: 300, gold: [0, 0], dropChance: 0,
  color: '#4c1d95', accent: '#f0abfc',
};

// `moves`: chiavi di TELEGRAPHS eseguite in ordine, una ogni `moveInterval` secondi dopo la precedente
const boss = (name, shape, color, accent, moves, moveInterval = 2.2) => ({ ...MYTHIC_BOSS, name, shape, color, accent, moves, moveInterval });

export const DUNGEON_BOSSES = {
  crypt: boss('Archivista Sepolto', 'shadow_cultist', '#1e3a8a', '#7dd3fc', ['slam', 'ray', 'cataclysm']),
  den: boss('Barone Scrocco', 'ratkin_king', '#713f12', '#facc15', ['slam', 'breath', 'cataclysm']),
  forge: boss('Mastro Ossidiana', 'ash_lord', '#1c1917', '#fb923c', ['breath', 'slam', 'cataclysm', 'ray']),
  ossuary: boss('Ossarca Morvane', 'bone_guardian', '#a8a29e', '#44403c', ['voidring', 'slam', 'cataclysm', 'ray']),
  citadel: boss('Titano di Guardia', 'bone_guardian', '#065f46', '#a7f3d0', ['slam', 'breath', 'cataclysm', 'voidring']),
  bastion: boss('Castellana Cremisi', 'ruin_raider', '#7f1d1d', '#fecaca', ['breath', 'soak', 'cataclysm', 'corrosive', 'slam']),
  vault: boss('Oracolo dell’Eclissi', 'shadow_cultist', '#3b0764', '#ddd6fe', ['ray', 'voidring', 'cataclysm', 'stack', 'slam']),
  furnace: boss('Divoratore Abissale', 'ash_lord', '#7c2d12', '#fdba74', ['breath', 'corrosive', 'cataclysm', 'soak', 'slam']),
  spire: boss('Matriarca del Crepuscolo', 'ratkin_king', '#831843', '#fbcfe8', ['ray', 'stack', 'cataclysm', 'corrosive', 'voidring']),
  throne: boss('Sovrano del Vuoto', 'ash_lord', '#2e1065', '#f0abfc', ['voidring', 'soak', 'cataclysm', 'ray', 'corrosive', 'slam'], 2),
};
