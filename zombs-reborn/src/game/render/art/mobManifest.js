// Sprite di nemici e Boss. Le chiavi sono quelle di gioco: `def.sprite`, `def.archetype`, `def.id`
// e `boss_<spedizione>`. `r`: raggio per cui il disegno è in scala 1; `top`: cima del contenuto
import { ENEMY_TYPES } from '../../../data/enemies.js';
import { MINION_ARCHETYPES } from '../../../data/minionArchetypes.js';
import { VETERANS, TACTICAL, VOID, HUNTER, OBELISK } from '../../../data/variants.js';
import { DUNGEON_BOSSES } from '../../../data/dungeonBosses.js';
import { shade, STROKE } from './bible.js';
import { ratkin, wolf, RATKIN_POINTS, WOLF_POINTS } from './mobs/beasts.js';
import { raider, guardian, cultist, RAIDER_POINTS, GUARDIAN_POINTS, CULTIST_POINTS } from './mobs/ruins.js';
import { sniper, shielder, detonator, artillery, TACTICAL_POINTS } from './mobs/tactical.js';
import { scorpion, priest, SCORPION_POINTS, PRIEST_POINTS } from './mobs/desert.js';
import { brute, rime, BRUTE_POINTS, RIME_POINTS } from './mobs/frost.js';
import { golem, fury, GOLEM_POINTS, FURY_POINTS } from './mobs/obsidian.js';
import { TRAITS, TIERS } from './mobs/overlays.js';
import { king, ashLord, hunter, obelisk, KING_POINTS, LORD_POINTS, HUNTER_POINTS } from './bosses/zone.js';
import { EXTRAS } from './bosses/dungeon.js';
import { duneDragon, frostDragon, obsidianDragon, DRAGON_POINTS } from './bosses/dragons.js';

const SHAPES = {
  ratkin: [ratkin, RATKIN_POINTS], wolf: [wolf, WOLF_POINTS], ruin_raider: [raider, RAIDER_POINTS],
  bone_guardian: [guardian, GUARDIAN_POINTS], shadow_cultist: [cultist, CULTIST_POINTS],
  dune_dragon: [duneDragon, DRAGON_POINTS], frost_dragon: [frostDragon, DRAGON_POINTS], obsidian_dragon: [obsidianDragon, DRAGON_POINTS],
  ratkin_king: [king, KING_POINTS], ash_lord: [ashLord, LORD_POINTS], void_hunter: [hunter, HUNTER_POINTS],
  dune_scorpion: [scorpion, SCORPION_POINTS], sun_priest: [priest, PRIEST_POINTS],
  frost_brute: [brute, BRUTE_POINTS], rime_elemental: [rime, RIME_POINTS],
  basalt_golem: [golem, GOLEM_POINTS], obsidian_fury: [fury, FURY_POINTS],
  sniper: [sniper, TACTICAL_POINTS], shielder: [shielder, TACTICAL_POINTS],
  detonator: [detonator, TACTICAL_POINTS], hazard_placer: [artillery, TACTICAL_POINTS],
};

// Accento dei nemici base: pancia del ratto, petto del lupo, finiture
const ACCENT = {
  ratkin: '#f9a8d4', wolf: '#e2e8f0', ruin_raider: '#fde68a', bone_guardian: '#7d756c', shadow_cultist: '#22d3ee',
  dune_scorpion: '#a3e635', sun_priest: '#f59e0b', frost_brute: '#e0f2fe', rime_elemental: '#f0f9ff', basalt_golem: '#fb923c', obsidian_fury: '#f97316',
};

const TRAIT_OF = {
  ratkin_berserker: 'horns', alpha_wolf: 'mane', veteran_raider: 'spikes', veteran_guardian: 'spikes', pyro_cultist: 'flame',
  royal_scorpion: 'spikes', sun_hierophant: 'flame', glacier_brute: 'horns', blizzard_elemental: 'mane', magma_golem: 'spikes', ember_fury: 'flame',
};

const pair = (color) => [color, shade(color, -0.45)];

const spec = (draw, extra = {}) => ({
  draw, w: 80, h: 76, ax: 40, ay: 66, ox: 8, oy: 10, r: 18, top: 2, res: 2, stroke: STROKE.mob, tints: ['tier'], ...extra,
});

// La griglia 64×64 sta in un riquadro con margine, per corna, ali e armi
const framed = (body) => `<g transform="translate(8 10)">${body}</g>`;

// Una sagoma con i suoi colori, il tratto da veterano e il segno della difficoltà
function creature(shape, color, accent, { trait, tier, extra } = {}, look) {
  const [draw, points] = SHAPES[shape];
  return spec((k, o) => framed([
    look?.back?.(k, points) || '',
    draw(k, pair(color), accent),
    trait ? TRAITS[trait](k, points, accent) : '',
    look?.front?.(k, points) || '',
    TIERS[tier || o.tier]?.(k, points) || '',
  ].join('')), extra);
}

const boss = { res: 3, r: 23, stroke: 1.8, tints: [] };

export function mobEntries() {
  const out = {};
  for (const [id, def] of Object.entries(ENEMY_TYPES)) {
    out[id] = creature(id, def.color, def.isBoss ? def.accent : ACCENT[id], def.isBoss ? { extra: boss } : {});
  }
  for (const [base, v] of Object.entries(VETERANS)) {
    out[v.key] = creature(base, v.color, v.accent, { trait: TRAIT_OF[v.key] });
    out[`void_${v.key}`] = creature(base, VOID.color, VOID.accent, { trait: TRAIT_OF[v.key], tier: 'torment' });
  }
  for (const [id, a] of Object.entries(MINION_ARCHETYPES)) out[id] = creature(id, a.color, a.accent);
  for (const t of Object.values(TACTICAL)) {
    const a = MINION_ARCHETYPES[t.archetype];
    out[t.key] = creature(t.archetype, a.color, a.accent);
    out[`void_${t.key}`] = creature(t.archetype, VOID.color, VOID.accent, { tier: 'torment' });
  }
  for (const id of ['ratkin_king', 'ash_lord', 'dune_dragon', 'frost_dragon', 'obsidian_dragon']) out[`void_${id}`] = creature(id, VOID.color, VOID.accent, { tier: 'torment', extra: boss });
  out[HUNTER.id] = creature('void_hunter', '#3b3486', HUNTER.accent, { extra: boss });
  for (const [id, b] of Object.entries(DUNGEON_BOSSES)) {
    out[`boss_${id}`] = creature(b.shape, b.color, b.accent, { extra: { ...boss, res: 4, w: 88, h: 84, ax: 44, ay: 74, stroke: 1.7 } }, EXTRAS[id]);
    // I Boss di spedizione hanno un margine più largo
    const draw = out[`boss_${id}`].draw;
    out[`boss_${id}`].draw = (k, o) => `<g transform="translate(4 8)">${draw(k, o)}</g>`;
  }
  out[OBELISK.def.id] = spec((k) => framed(obelisk(k, pair('#4a2a6e'), OBELISK.def.accent)), boss);
  return Object.fromEntries(Object.entries(out).map(([id, s]) => [`mob/${id}`, s]));
}
