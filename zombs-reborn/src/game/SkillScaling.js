import { SKILL_BY_ID, SKILL_SCALING, SKILL_MILESTONES } from '../data/config.js';

// Crescita delle abilità: livello dell'eroe più il +Skill del gear. Nessun punto da spendere

export function getAutoRank(level) {
  const { curve } = SKILL_SCALING;
  const at = curve.findIndex(([lv]) => lv >= level);
  if (at === -1) return curve[curve.length - 1][1];
  if (at === 0) return curve[0][1];
  const [[lv0, r0], [lv1, r1]] = [curve[at - 1], curve[at]];
  return r0 + ((r1 - r0) * (level - lv0)) / (lv1 - lv0);
}

export const getGearSkillBonus = (game, id) => Math.min(SKILL_SCALING.maxGear, game.hero.stats?.skillBonus[id] || 0);

export function getSkillEffectiveness(game, id) {
  const { perRank, perGear } = SKILL_SCALING;
  return 1 + (getAutoRank(game.hero.level) - 1) * perRank + getGearSkillBonus(game, id) * perGear;
}

const variantOf = (game, id) => SKILL_BY_ID[id].variants.find((v) => v.id === game.skillVariants[id]) || SKILL_BY_ID[id].variants[0];

// Maestria (sulla runa scelta) e Apice accese a questo livello
export function getActiveSkillMilestones(game, id) {
  const data = SKILL_MILESTONES[id];
  if (!data) return [];
  const list = [];
  if (game.hero.level >= SKILL_SCALING.maestry) list.push(data.runes[variantOf(game, id).id]);
  if (game.hero.level >= SKILL_SCALING.apex) list.push(data.apex);
  return list;
}

function patch(source, ops = []) {
  for (const [op, path, value] of ops) {
    const keys = path.split('.');
    const last = keys.pop();
    let target = source;
    // Gli oggetti annidati si copiano: i dati di partenza non si toccano mai
    for (const key of keys) target = target[key] = { ...target[key] };
    if (op === '=') target[last] = value;
    else if (op === '*') target[last] = (target[last] ?? 1) * value;
    else if (op === '+' || target[last] !== undefined) target[last] = (target[last] ?? 0) + value;
  }
}

// Skill e runa come si comportano adesso
export function resolveSkill(game, id) {
  const def = { ...SKILL_BY_ID[id] };
  const variant = { ...variantOf(game, id) };
  for (const m of getActiveSkillMilestones(game, id)) {
    patch(def, m.patch.def);
    patch(variant, m.patch.variant);
  }
  return { def, variant };
}
