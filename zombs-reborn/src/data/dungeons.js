// Catalogo delle spedizioni. L'ordine è quello di sblocco: ognuna si apre completando la precedente
export const DUNGEON = {
  // Arena lontana dal villaggio (coordinate mondo)
  arena: { x: 1440, y: 900, radius: 620 },
  entry: { x: 1440, y: 1360 },
  waveSpawns: [{ x: 1440, y: 900 }, { x: 1100, y: 800 }, { x: 1780, y: 760 }],
  bossSpawn: { x: 1440, y: 560 },
  unlockLevel: 25,
  // Quota dell'XP dei nemici: il grosso arriva col premio finale
  killXpFactor: 0.1,
  repeatDelay: 2.5,
};

// HP e danno al livello 1 dei nemici del dungeon (tarati con le simulazioni)
export const DUNGEON_ENEMIES = {
  ratkin: { hp: 60, damage: 0.95 },
  wolf: { hp: 112, damage: 1.7 },
  ruin_raider: { hp: 70, damage: 1.1 },
  bone_guardian: { hp: 130, damage: 1.5 },
  shadow_cultist: { hp: 60, damage: 0.9 },
  mythic_boss: { hp: 1050, damage: 3.6 },
};
// La Difesa nei dungeon cresce in modo lineare: con la curva esponenziale diventerebbe quasi totale
export const DUNGEON_DEFENSE_PER_LEVEL = 0.2;

export const PARTY = { maxSize: 4, hpPerMember: 0.7, dmgPerMember: 0.15 };

export const DUNGEON_REWARDS = {
  items: 2,
  // Pesi delle rarità: Epici e Leggendari salgono con il livello della spedizione
  weights: (level) => ({ rare: 60, epic: 34 + (level - 30) / 2, legendary: 10 + (level - 30) / 4 }),
};

export const DUNGEON_MODIFIERS = {
  explosive: { id: 'explosive', name: 'Esplosivi', desc: 'I nemici esplodono poco dopo la morte.', radius: 85, delay: 0.8, mult: 1.3 },
  frenzy: { id: 'frenzy', name: 'Frenesia', desc: 'Sotto il 30% HP i nemici si scatenano.', threshold: 0.3, speedMult: 1.35, damageMult: 1.3, attackRateMult: 0.7 },
  boss_regen: { id: 'boss_regen', name: 'Rigenerazione Boss', desc: 'Il Boss recupera HP nel tempo.', pctPerSec: 0.012 },
  poison: { id: 'poison', name: 'Colpi Velenosi', desc: 'I colpi nemici avvelenano per 4s.', duration: 4, tick: 1, damagePct: 0.25 },
};

const theme = (floor, ring, border, accent, icon) => ({ floor, ring, border, accent, icon });

const expedition = (data) => ({ duration: 100, hpMult: 1, dmgMult: 1, xpShare: 0.12, setChance: 0.25, ...data });

export const EXPEDITIONS = [
  expedition({
    id: 'crypt', name: 'Cripta del Sapiente', level: 30, mode: 'solo', setId: 'sage', duration: 90,
    modifiers: ['poison'], gold: 300, fragments: 12, theme: theme('#1f2a3a', '#38bdf8', '#1d4ed8', '#7dd3fc', '✦'),
    waves: [[['ratkin', 6]], [['wolf', 4]], [['ratkin', 4], ['wolf', 3]]],
  }),
  expedition({
    id: 'den', name: 'Covo dell’Avaro', level: 34, mode: 'solo', setId: 'sage', duration: 90, hpMult: 1.1, dmgMult: 1.05,
    modifiers: ['explosive'], gold: 520, fragments: 15, theme: theme('#33291a', '#facc15', '#a16207', '#fde68a', '◉'),
    waves: [[['ratkin', 7]], [['ruin_raider', 5]], [['ratkin', 4], ['ruin_raider', 4]]],
  }),
  expedition({
    id: 'forge', name: 'Fucina d’Ossidiana', level: 40, mode: 'solo', setId: 'seeker', hpMult: 1.15, dmgMult: 1.1,
    modifiers: ['frenzy'], gold: 700, fragments: 20, theme: theme('#2a1a1a', '#fb923c', '#9a3412', '#fdba74', '⚒'),
    waves: [[['ruin_raider', 6]], [['wolf', 5]], [['ruin_raider', 4], ['bone_guardian', 2]]],
  }),
  expedition({
    id: 'ossuary', name: 'Santuario delle Ossa', level: 46, mode: 'solo', setId: 'seeker', hpMult: 1.2, dmgMult: 1.25,
    modifiers: ['boss_regen'], gold: 950, fragments: 25, theme: theme('#2b2a26', '#d6d3c4', '#78716c', '#f5f5f4', '☠'),
    waves: [[['bone_guardian', 4]], [['ruin_raider', 5], ['shadow_cultist', 2]], [['bone_guardian', 4], ['shadow_cultist', 3]]],
  }),
  expedition({
    id: 'citadel', name: 'Cittadella del Titano', level: 52, mode: 'solo', setId: 'conqueror', duration: 110, hpMult: 1.35, dmgMult: 1.4,
    modifiers: ['frenzy'], gold: 1300, fragments: 32, theme: theme('#1c2f2a', '#34d399', '#047857', '#a7f3d0', '♜'),
    waves: [[['bone_guardian', 4], ['wolf', 2]], [['ruin_raider', 6], ['shadow_cultist', 2]], [['bone_guardian', 4], ['wolf', 4]]],
  }),
  expedition({
    id: 'bastion', name: 'Bastione Cremisi', level: 56, mode: 'team', setId: 'eclipse', duration: 120, hpMult: 1.3, dmgMult: 1.45,
    modifiers: ['frenzy', 'poison'], gold: 1700, fragments: 40, theme: theme('#321419', '#f87171', '#991b1b', '#fecaca', '⛨'),
    waves: [[['ruin_raider', 7]], [['bone_guardian', 4], ['shadow_cultist', 3]], [['ruin_raider', 5], ['wolf', 4]]],
  }),
  expedition({
    id: 'vault', name: 'Volta dell’Eclissi', level: 62, mode: 'team', setId: 'eclipse', duration: 120, hpMult: 1.6, dmgMult: 1.75,
    modifiers: ['explosive', 'boss_regen'], gold: 2300, fragments: 50, theme: theme('#191433', '#a78bfa', '#5b21b6', '#ddd6fe', '◐'),
    waves: [[['shadow_cultist', 5]], [['wolf', 6], ['shadow_cultist', 2]], [['bone_guardian', 4], ['shadow_cultist', 4]]],
  }),
  expedition({
    id: 'furnace', name: 'Fornace Abissale', level: 68, mode: 'team', setId: 'eclipse', duration: 120, hpMult: 1.85, dmgMult: 1.9,
    modifiers: ['explosive', 'frenzy'], gold: 3000, fragments: 62, theme: theme('#2e1608', '#f97316', '#c2410c', '#fed7aa', '♨'),
    waves: [[['ruin_raider', 6], ['wolf', 2]], [['bone_guardian', 5]], [['ruin_raider', 6], ['bone_guardian', 3]]],
  }),
  expedition({
    id: 'spire', name: 'Guglia del Crepuscolo', level: 74, mode: 'team', setId: 'void', duration: 135, hpMult: 1.9, dmgMult: 1.95,
    modifiers: ['poison', 'boss_regen'], gold: 4000, fragments: 78, theme: theme('#1f1530', '#f472b6', '#9d174d', '#fbcfe8', '♆'),
    waves: [[['shadow_cultist', 4], ['wolf', 4]], [['bone_guardian', 4], ['ruin_raider', 4]], [['shadow_cultist', 4], ['bone_guardian', 4]]],
  }),
  expedition({
    id: 'throne', name: 'Trono del Vuoto', level: 80, mode: 'team', setId: 'void', duration: 150, hpMult: 2.1, dmgMult: 2.15,
    modifiers: ['frenzy', 'boss_regen'], gold: 5500, fragments: 100, theme: theme('#0e0b1f', '#c084fc', '#6b21a8', '#f0abfc', '✹'),
    waves: [[['ruin_raider', 6], ['shadow_cultist', 3]], [['bone_guardian', 5], ['wolf', 4]], [['ruin_raider', 6], ['bone_guardian', 4], ['shadow_cultist', 3]]],
  }),
];

export const EXPEDITION_BY_ID = Object.fromEntries(EXPEDITIONS.map((e) => [e.id, e]));
export const EXPEDITION_MODES = [{ id: 'solo', name: 'Singolo' }, { id: 'team', name: 'In Team' }];
