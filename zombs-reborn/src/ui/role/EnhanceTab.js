import { ITEM_SLOTS, ENHANCE, AWAKENINGS, getEnhanceCost } from '../../data/config.js';
import { canEnhance } from '../../game/EnhanceSystem.js';
import { getAwakeningCount, getEnhanceMultiplier } from '../../game/BonusSystem.js';
import { itemIcon } from '../icons.js';
import { itemColor } from './shared.js';

export function enhanceTabHtml(game) {
  const rows = ITEM_SLOTS.map((slot) => {
    const level = game.enhance[slot.id];
    const item = game.equipped[slot.id];
    const max = level >= ENHANCE.maxLevel;
    const cost = getEnhanceCost(level);
    const tiers = getAwakeningCount(level);
    const maxTiers = getAwakeningCount(ENHANCE.maxLevel);
    const pips = '●'.repeat(tiers) + '○'.repeat(maxTiers - tiers);
    const next = max ? '' : ` — prossimo a +${(tiers + 1) * ENHANCE.awakeningEvery}`;
    const bonus = Math.round((getEnhanceMultiplier(level) - 1) * 100);
    return `
      <li class="enhance-row">
        <span class="slot-ico ${item ? '' : 'empty'}" style="--rar:${item ? itemColor(item) : 'var(--line)'}">${itemIcon(item || { slot: slot.id }, game.hero.classId)}</span>
        <div>
          <strong>${slot.name} +${level} <small>${item ? item.name : 'slot vuoto'}</small></strong>
          <span>Stat base +${bonus}%</span>
          <span><b class="pips">${pips}</b> ${AWAKENINGS[slot.id].desc} per grado di Risveglio${next}</span>
        </div>
        <button class="game-btn btn-gold" data-action="enhance" data-arg="${slot.id}" ${canEnhance(game, slot.id) ? '' : 'disabled'}>
          ${max ? 'MAX' : `${cost.gold}G + ${cost.fragments}◆`}
        </button>
      </li>`;
  }).join('');
  return `
    <p class="hint">Il potenziamento resta allo slot: cambiando oggetto il +livello si conserva.</p>
    <ul class="enhance-list">${rows}</ul>`;
}
