import { ITEM_SLOTS, RARITIES } from '../data/config.js';

// Ricompense di una Pietra Miliare in una riga
export function rewardText(game, milestone) {
  const { xp, gold, fragments, sigils, item } = milestone.rewards;
  const slot = item && ITEM_SLOTS.find((s) => s.id === item.slot)?.name;
  return [
    xp && !game.milestones.seen[`noxp_${milestone.id}`] && `${xp} XP`,
    gold && `${gold} Oro`,
    fragments && `${fragments}◆`,
    sigils && `${sigils} Sigilli`,
    item && `${slot} (${RARITIES[item.rarity].name})`,
    milestone.rewards.relic && 'Prima Reliquia',
  ].filter(Boolean).join(' • ');
}
