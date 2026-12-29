// Nemici comuni a pezzi. `mob/<id>` è la figura intera in posa di riposo (galleria e miniature), `mob/<id>/<pezzo>` ciò che si
// disegna in gioco; `FOES[id]` dice al renderer quali ossa montare. I pezzi si ritagliano sul proprio ingombro
import { ENEMY_TYPES } from '../../../data/enemies.js';
import { MINION_ARCHETYPES } from '../../../data/minionArchetypes.js';
import { VETERANS, TACTICAL, VOID } from '../../../data/variants.js';
import { boxOf, fineDoc, mobDoc } from './mobKit.js';
import { bonesOf, partOf, pivotOf, restSvg } from './mobRigs.js';
import { palette } from './foes/palette.js';
import { raider, guardian } from './foes/ruins.js';
import { cultist, priest } from './foes/casters.js';
import { ratkin, wolf, scorpion } from './foes/beasts.js';
import { brute, golem } from './foes/giants.js';
import { rime, fury } from './foes/spirits.js';
import { sniper, shielder, detonator, artillery } from './foes/tactical.js';
import { TRAITS, TIERS } from './foes/traits.js';
import { eliteEntries } from './foes/elite.js';

const SHAPES = {
  ratkin, wolf, ruin_raider: raider, bone_guardian: guardian, shadow_cultist: cultist, dune_scorpion: scorpion, sun_priest: priest,
  frost_brute: brute, rime_elemental: rime, basalt_golem: golem, obsidian_fury: fury, sniper, shielder, detonator, hazard_placer: artillery,
};
// Accento dei nemici base: finiture, occhi, luci
const ACCENT = {
  ratkin: '#f9a8d4', wolf: '#e2e8f0', ruin_raider: '#e8c66a', bone_guardian: '#7d756c', shadow_cultist: '#22d3ee', dune_scorpion: '#a3e635',
  sun_priest: '#f59e0b', frost_brute: '#d5efff', rime_elemental: '#d9f4ff', basalt_golem: '#fb923c', obsidian_fury: '#f97316',
};
const TRAIT_OF = {
  ratkin_berserker: 'horns', alpha_wolf: 'mane', veteran_raider: 'spikes', veteran_guardian: 'spikes', pyro_cultist: 'flame',
  royal_scorpion: 'spikes', sun_hierophant: 'flame', glacier_brute: 'horns', blizzard_elemental: 'mane', magma_golem: 'spikes', ember_fury: 'flame',
};

// Raggio per cui il disegno è in scala 1, piedi e cima del contenuto nella griglia
export const FOE = { r: 18, feet: [32, 56], top: 54 };
export const FOES = {};

// L'ingombro non dipende dai colori: si misura una volta per sagoma, tratto e segno
const boxes = new Map();
function cropOf(key, draws, width) {
  if (!boxes.has(key)) boxes.set(key, boxOf(draws, width));
  return boxes.get(key);
}

// `base`: nome della sagoma, o la sagoma stessa per i Boss, che hanno anche il tratto `fine`
export function add(out, id, base, { color, accent, radius, trait, tier, isVoid, marked, fine }) {
  const c = palette(color, accent, isVoid);
  const shape = (SHAPES[base] || base)(c);
  const look = fine ? { res: 3, doc: fineDoc } : { res: 2, doc: mobDoc };
  const name = base.name || base;
  const { points, pivots } = shape;
  // Contorno di 1,2 px a schermo, qualunque sia la taglia
  const stroke = +Math.min(1.35, 1.2 * (FOE.r / (radius * (shape.size || 1)))).toFixed(2);
  const parts = { ...shape.parts };
  if (trait) {
    const t = TRAITS[trait];
    // Lo Scorpione non ha una testa a sé: il segno va sul busto
    const on = t.on === 'head' && !parts.head ? 'torso' : t.on;
    const bare = parts[on] || (() => '');
    parts[on] = (k, o) => (t.under ? t.draw(k, points, c) + bare(k, o) : bare(k, o) + t.draw(k, points, c));
  }
  if (marked) {
    const bare = parts.pads || (() => '');
    parts.pads = (k, o) => bare(k, o) + (TIERS[tier || o.tier]?.pads(k, points) || '');
    parts.mark = (k, o) => TIERS[tier || o.tier]?.mark(k, points) || '';
  }
  pivots.pads ||= pivots.torso;

  const tints = marked && !tier ? ['tier'] : [];
  out[`mob/${id}`] = { draw: (k, o) => k.at(18, 24, () => restSvg(k, shape, parts, o)), w: 112, h: 88, ax: 50, ay: 80, r: FOE.r, stroke, tints, ...look };
  const bones = bonesOf(shape, parts).map((bone) => {
    const part = partOf(bone);
    const key = `mob/${id}/${part}`;
    if (!out[key]) {
      const looks = tints.length && ['pads', 'mark'].includes(part) ? [undefined, 'heroic', 'nightmare', 'torment'] : [undefined];
      const draw = parts[part];
      const [x, y, w, h] = cropOf([name, part, trait, tier, marked].join(), looks.map((t) => (k) => draw(k, { tier: t })), 1.35);
      const [px, py] = pivotOf(shape, bone);
      out[key] = { draw: (k, o) => k.at(-x, -y, () => draw(k, o)), w, h, ax: px - x, ay: py - y, stroke, tints: looks.length > 1 ? tints : [], ...look };
    }
    return { bone, key };
  });
  FOES[id] = { shape, bones, bare: marked && !tier, boss: Boolean(fine) };
}

export function foeEntries() {
  const out = eliteEntries();
  for (const [id, def] of Object.entries(ENEMY_TYPES)) {
    if (def.isBoss) continue;
    add(out, id, id, { color: def.color, accent: ACCENT[id], radius: def.radius });
    const v = VETERANS[id];
    const own = { radius: def.radius, trait: TRAIT_OF[v.key], marked: true };
    add(out, v.key, id, { ...own, color: v.color, accent: v.accent });
    add(out, `void_${v.key}`, id, { ...own, color: VOID.color, accent: VOID.accent, tier: 'torment', isVoid: true });
  }
  for (const [id, a] of Object.entries(MINION_ARCHETYPES)) add(out, id, id, a);
  for (const t of Object.values(TACTICAL)) {
    const a = MINION_ARCHETYPES[t.archetype];
    add(out, t.key, t.archetype, { ...a, trait: 'standard', marked: true });
    add(out, `void_${t.key}`, t.archetype, { radius: a.radius, color: VOID.color, accent: VOID.accent, tier: 'torment', marked: true, isVoid: true, trait: 'standard' });
  }
  return out;
}
