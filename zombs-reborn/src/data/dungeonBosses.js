// Boss delle spedizioni: stesso id per tutti (il Bestiario conta "Boss Mitico"), attacchi di MobAttacks.js
export const MYTHIC_BOSS = {
  id: 'mythic_boss', shape: 'ratkin_king', name: 'Boss Mitico', level: 30, isBoss: true, radius: 44, speed: 105,
  attackRate: 1.3, aggro: 2000, xp: 300, gold: [0, 0], dropChance: 0,
  color: '#4c1d95', accent: '#f0abfc',
};

const slam = (radius, cooldown, mult = 1.6) => ({ radius, cooldown, windup: 0.9, mult });
const cone = (radius, cooldown, mult = 1.8) => ({ radius, arc: 1.2, cooldown, windup: 1.2, mult });
const cast = (radius, cooldown, mult = 1.5) => ({ range: 360, radius, cooldown, windup: 1.1, mult });

const boss = (name, shape, color, accent, attacks) => ({ ...MYTHIC_BOSS, name, shape, color, accent, ...attacks });

export const DUNGEON_BOSSES = {
  crypt: boss('Archivista Sepolto', 'shadow_cultist', '#1e3a8a', '#7dd3fc', { slam: slam(140, 6) }),
  den: boss('Barone Scrocco', 'ratkin_king', '#713f12', '#facc15', { slam: slam(135, 6.5) }),
  forge: boss('Mastro Ossidiana', 'ash_lord', '#1c1917', '#fb923c', { slam: slam(145, 6.5), cone: cone(250, 10) }),
  ossuary: boss('Ossarca Morvane', 'bone_guardian', '#a8a29e', '#44403c', { slam: slam(150, 7), cast: cast(90, 8) }),
  citadel: boss('Titano di Guardia', 'bone_guardian', '#065f46', '#a7f3d0', { slam: slam(170, 7, 1.8), cone: cone(260, 11) }),
  bastion: boss('Castellana Cremisi', 'ruin_raider', '#7f1d1d', '#fecaca', { slam: slam(150, 6), cone: cone(260, 9) }),
  vault: boss('Oracolo dell’Eclissi', 'shadow_cultist', '#3b0764', '#ddd6fe', { cast: cast(100, 5), slam: slam(150, 8) }),
  furnace: boss('Divoratore Abissale', 'ash_lord', '#7c2d12', '#fdba74', { cone: cone(280, 7), cast: cast(95, 9) }),
  spire: boss('Matriarca del Crepuscolo', 'ratkin_king', '#831843', '#fbcfe8', { cast: cast(105, 6), cone: cone(270, 10) }),
  throne: boss('Sovrano del Vuoto', 'ash_lord', '#2e1065', '#f0abfc', { slam: slam(180, 7, 1.8), cast: cast(110, 6, 1.7) }),
};
