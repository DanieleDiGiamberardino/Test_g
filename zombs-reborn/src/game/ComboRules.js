// Anteprima di una catena: costo, ricariche e sinergie Innesco → Detonazione. Solo lettura
import { SKILL_BY_ID, COMBOS, COMBO_STATES } from '../data/config.js';
import { CHAIN } from '../data/comboChains.js';
import { getSkillCost, getSkillCooldown, getVariant } from './SkillSystem.js';

const activeData = (game, id) => ({ ...SKILL_BY_ID[id], ...getVariant(game, id).set });

// Stati che una skill lascia sui nemici, qualunque sia il campo che li descrive
function leaves(game, id) {
  const d = activeData(game, id);
  return new Set([
    ...(d.applies || []), ...(getVariant(game, id).applies || []), ...(d.states || []),
    ...(d.stun ? ['stun'] : []), ...(d.freeze ? ['frozen'] : []),
  ]);
}

export function synergies(game, ids) {
  const out = [];
  ids.forEach((id, i) => {
    const applied = leaves(game, id);
    for (const next of ids.slice(i + 1)) {
      const { tags = [], detonate } = activeData(game, next);
      const link = (state, name) => out.push({ from: id, to: next, state: COMBO_STATES[state].name, name });
      // Chi detona da sé consuma lo stato prima delle combo: vale il suo bonus, non l'esplosione
      const own = detonate && applied.has(detonate.state) ? detonate.state : null;
      if (own) link(own, `DANNO ×${String(Math.round((1 + detonate.bonus) * 10) / 10).replace('.', ',')}`);
      for (const combo of Object.values(COMBOS)) {
        const state = combo.states.find((s) => applied.has(s) && s !== own);
        if (state && tags.includes(combo.tag)) link(state, combo.name);
      }
    }
  });
  return out;
}

export function comboPreview(game, ids) {
  const steps = ids.map((id) => ({ skill: SKILL_BY_ID[id], cost: getSkillCost(game, id), cooldown: getSkillCooldown(game, id) }));
  const mana = steps.reduce((s, step) => s + step.cost, 0);
  return { steps, mana, refund: Math.round(mana * CHAIN.manaBack), synergies: synergies(game, ids) };
}
