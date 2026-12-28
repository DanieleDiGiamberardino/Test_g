import { ITEM_SLOTS, RARITIES } from '../data/config.js';
import { milestoneXp } from '../game/MilestoneSystem.js';
import { formatNumber } from '../core/format.js';

// Ricompense di una Pietra Miliare in una riga
export function rewardText(game, milestone) {
  const { gold, fragments, sigils, item } = milestone.rewards;
  const xp = milestoneXp(game, milestone);
  const slot = item && ITEM_SLOTS.find((s) => s.id === item.slot)?.name;
  return [
    xp && `${formatNumber(xp)} XP`,
    gold && `${gold} Oro`,
    fragments && `${fragments}◆`,
    sigils && `${sigils} Sigilli`,
    item && `${slot} (${RARITIES[item.rarity].name})`,
    milestone.rewards.relic && 'Prima Reliquia',
  ].filter(Boolean).join(' • ');
}
