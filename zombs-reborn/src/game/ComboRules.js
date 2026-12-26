// Anteprima di una catena: costo, ricariche e sinergie Innesco → Detonazione. Solo lettura
import { SKILL_BY_ID, COMBOS, COMBO_STATES } from '../data/config.js';
import { CHAIN } from '../data/comboChains.js';
import { getSkillCost, getSkillCooldown, getVariant } from './SkillSystem.js';

export function synergies(game, ids) {
  const out = [];
  ids.forEach((id, i) => {
    const applied = [...(SKILL_BY_ID[id].applies || []), ...(getVariant(game, id).applies || [])];
    for (const next of ids.slice(i + 1)) {
      const tags = SKILL_BY_ID[next].tags || [];
      for (const combo of Object.values(COMBOS)) {
        const state = combo.states.find((s) => applied.includes(s));
        if (state && tags.includes(combo.tag)) out.push({ from: id, to: next, state: COMBO_STATES[state].name, name: combo.name });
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
