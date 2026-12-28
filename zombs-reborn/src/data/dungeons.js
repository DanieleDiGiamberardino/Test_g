// Catalogo delle spedizioni. L'ordine è quello di sblocco: ognuna si apre completando la precedente
export const DUNGEON = {
  unlockLevel: 25,
  // Quota dell'XP dei nemici: il grosso arriva col premio finale
  killXpFactor: 0.1,
  repeatDelay: 2.5,
  summaryDelay: 10,
};

// HP e danno al livello 1 dei nemici del dungeon (tarati con le simulazioni). `speed` e `xp` sono propri delle
// spedizioni: all'aperto (enemies.js) si corre di più e si impara di più
export const DUNGEON_ENEMIES = {
  ratkin: { hp: 60, damage: 0.95, speed: 108 },
  wolf: { hp: 112, damage: 1.7, speed: 150 },
  ruin_raider: { hp: 70, damage: 1.1, xp: 10, speed: 165 },
  bone_guardian: { hp: 130, damage: 1.5, xp: 16, speed: 88 },
  shadow_cultist: { hp: 60, damage: 0.9, xp: 14, speed: 112 },
  dune_scorpion: { hp: 62, damage: 0.9, xp: 11, speed: 172 },
  sun_priest: { hp: 60, damage: 0.9, xp: 14, speed: 105 },
  frost_brute: { hp: 135, damage: 1.55, speed: 74 },
  rime_elemental: { hp: 55, damage: 0.9, xp: 15, speed: 100 },
  // Nelle spedizioni resta corazzato: nella zona ha meno Difesa
  basalt_golem: { hp: 145, damage: 1.6, defense: 32, speed: 68 },
  obsidian_fury: { hp: 68, damage: 1.05, xp: 16, speed: 158 },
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

// `mobHpMult`/`bossHpMult`: durata di ondate e Boss; `mechMult`: peso degli attacchi con preavviso
const expedition = (data) => ({
  duration: 240, hpMult: 1, dmgMult: 1, mobHpMult: 1, bossHpMult: 1, mechMult: 1, xpShare: 0.12, setChance: 0.25, ...data,
});

export const EXPEDITIONS = [
  expedition({
    id: 'crypt', layout: 'catacomb', name: 'Cripta del Sapiente', level: 30, recommendedCp: 4500, mobHpMult: 1.16, bossHpMult: 2.33, dmgMult: 0.312, mechMult: 3.571, mode: 'solo', setId: 'sage',
    modifiers: ['poison'], gold: 300, fragments: 12, theme: theme('#1f2a3a', '#38bdf8', '#1d4ed8', '#7dd3fc', '✦'),
    waves: [[['ratkin', 6]], [['wolf', 4]], [['ratkin', 4], ['wolf', 3]]],
  }),
  expedition({
    id: 'den', layout: 'treasure_cross', name: 'Covo dell’Avaro', level: 34, recommendedCp: 7100, hpMult: 1.1, mobHpMult: 1.84, bossHpMult: 2.37, dmgMult: 0.387, mechMult: 3.571, mode: 'solo', setId: 'sage',
    modifiers: ['explosive'], gold: 520, fragments: 15, theme: theme('#33291a', '#facc15', '#a16207', '#fde68a', '◉'),
    waves: [[['ratkin', 4], ['dune_scorpion', 3]], [['ruin_raider', 3], ['sun_priest', 2]], [['dune_scorpion', 4], ['sun_priest', 2], ['ruin_raider', 2]]],
  }),
  expedition({
    id: 'forge', layout: 'abyss_bridge', name: 'Fucina d’Ossidiana', level: 40, recommendedCp: 14000, hpMult: 1.15, mobHpMult: 1.53, bossHpMult: 3.09, dmgMult: 0.488, mechMult: 3.571, mode: 'solo', setId: 'seeker',
    modifiers: ['frenzy'], gold: 700, fragments: 20, theme: theme('#2a1a1a', '#fb923c', '#9a3412', '#fdba74', '⚒'),
    waves: [[['ruin_raider', 4], ['obsidian_fury', 2]], [['basalt_golem', 2], ['wolf', 2]], [['obsidian_fury', 3], ['basalt_golem', 2]]],
  }),
  expedition({
    id: 'ossuary', layout: 'catacomb', name: 'Santuario delle Ossa', level: 46, recommendedCp: 27600, hpMult: 1.2, mobHpMult: 1.49, bossHpMult: 2.42, dmgMult: 0.642, mechMult: 3.571, mode: 'solo', setId: 'seeker',
    modifiers: ['boss_regen'], gold: 950, fragments: 25, theme: theme('#2b2a26', '#d6d3c4', '#78716c', '#f5f5f4', '☠'),
    waves: [[['bone_guardian', 2], ['frost_brute', 2]], [['ruin_raider', 4], ['rime_elemental', 2]], [['frost_brute', 3], ['rime_elemental', 2], ['shadow_cultist', 2]]],
  }),
  expedition({
    id: 'citadel', layout: 'citadel', name: 'Cittadella del Titano', level: 52, recommendedCp: 54450, hpMult: 1.35, mobHpMult: 1.51, bossHpMult: 3.43, dmgMult: 0.809, mechMult: 3.571, mode: 'solo', setId: 'conqueror',
    modifiers: ['frenzy'], gold: 1300, fragments: 32, theme: theme('#1c2f2a', '#34d399', '#047857', '#a7f3d0', '♜'),
    waves: [[['bone_guardian', 4], ['wolf', 2]], [['ruin_raider', 6], ['shadow_cultist', 2]], [['bone_guardian', 4], ['wolf', 4]]],
  }),
  expedition({
    id: 'bastion', layout: 'abyss_bridge', name: 'Bastione Cremisi', level: 56, recommendedCp: 92550, hpMult: 1.3, mobHpMult: 1.70, bossHpMult: 3.71, dmgMult: 0.763, mechMult: 3.571, mode: 'team', setId: 'eclipse',
    modifiers: ['frenzy', 'poison'], gold: 1700, fragments: 40, theme: theme('#321419', '#f87171', '#991b1b', '#fecaca', '⛨'),
    waves: [[['ruin_raider', 7]], [['bone_guardian', 4], ['shadow_cultist', 3]], [['ruin_raider', 5], ['wolf', 4]]],
  }),
  expedition({
    id: 'vault', layout: 'treasure_cross', name: 'Volta dell’Eclissi', level: 62, recommendedCp: 182650, hpMult: 1.6, mobHpMult: 1.68, bossHpMult: 2.17, dmgMult: 1.056, mechMult: 3.571, mode: 'team', setId: 'eclipse',
    modifiers: ['explosive', 'boss_regen'], gold: 2300, fragments: 50, theme: theme('#191433', '#a78bfa', '#5b21b6', '#ddd6fe', '◐'),
    waves: [[['rime_elemental', 4]], [['wolf', 5], ['frost_brute', 2]], [['frost_brute', 3], ['rime_elemental', 3], ['shadow_cultist', 2]]],
  }),
  expedition({
    id: 'furnace', layout: 'abyss_bridge', name: 'Fornace Abissale', level: 68, recommendedCp: 360500, hpMult: 1.85, mobHpMult: 1.22, bossHpMult: 3.0, dmgMult: 0.832, mechMult: 3.571, mode: 'team', setId: 'eclipse',
    modifiers: ['explosive', 'frenzy'], gold: 3000, fragments: 62, theme: theme('#2e1608', '#f97316', '#c2410c', '#fed7aa', '♨'),
    waves: [[['obsidian_fury', 4], ['ruin_raider', 2]], [['basalt_golem', 4]], [['obsidian_fury', 4], ['basalt_golem', 3]]],
  }),
  expedition({
    id: 'spire', layout: 'catacomb', name: 'Guglia del Crepuscolo', level: 74, recommendedCp: 711600, hpMult: 1.9, mobHpMult: 1.27, bossHpMult: 1.92, dmgMult: 1.069, mechMult: 3.571, mode: 'team', setId: 'void',
    modifiers: ['poison', 'boss_regen'], gold: 4000, fragments: 78, theme: theme('#1f1530', '#f472b6', '#9d174d', '#fbcfe8', '♆'),
    waves: [[['shadow_cultist', 4], ['wolf', 4]], [['bone_guardian', 4], ['ruin_raider', 4]], [['shadow_cultist', 4], ['bone_guardian', 4]]],
  }),
  expedition({
    id: 'throne', layout: 'citadel', name: 'Trono del Vuoto', level: 80, recommendedCp: 1404550, hpMult: 2.1, mobHpMult: 1.26, bossHpMult: 1.97, dmgMult: 0.981, mechMult: 3.571, mode: 'team', setId: 'void',
    modifiers: ['frenzy', 'boss_regen'], gold: 5500, fragments: 100, theme: theme('#0e0b1f', '#c084fc', '#6b21a8', '#f0abfc', '✹'),
    waves: [[['obsidian_fury', 4], ['shadow_cultist', 3]], [['basalt_golem', 3], ['wolf', 4]], [['obsidian_fury', 4], ['basalt_golem', 3], ['shadow_cultist', 3]]],
  }),
];

export const EXPEDITION_BY_ID = Object.fromEntries(EXPEDITIONS.map((e) => [e.id, e]));
export const EXPEDITION_MODES = [{ id: 'solo', name: 'Singolo' }, { id: 'team', name: 'In Team' }];
