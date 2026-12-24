import { AFFIXES, RARITIES, ITEM_SETS } from '../../data/config.js';
import { SLOT_SVGS } from '../icons.js';

export const STAT_LABELS = { attack: 'Attacco', defense: 'Difesa', hp: 'HP', mana: 'Mana', crit: 'Critico', speed: 'Velocità' };

export const percent = (v) => `${(v * 100).toFixed(1)}%`;
export const formatStat = (key, value) => (key === 'crit' ? percent(value) : Math.round(value));
export const formatAffix = (key, value) => (AFFIXES[key].flat ? Math.round(value) : percent(value));

export function itemColor(item) {
  return RARITIES[item.rarity].color;
}

export function slotButton(item, slot, selected, enhanceLevel = 0) {
  if (!item) return `<div class="item-slot empty">${slot ? SLOT_SVGS[slot] : ''}</div>`;
  const plus = enhanceLevel ? `<span class="item-plus">+${enhanceLevel}</span>` : '';
  const title = item.setId ? `${item.name} (${ITEM_SETS[item.setId].name})` : item.name;
  return `
    <button class="item-slot ${item.setId ? 'set' : ''} ${selected === item.uid ? 'selected' : ''}" style="--rar:${itemColor(item)}" data-action="select" data-arg="${item.uid}" title="${title}">
      ${SLOT_SVGS[item.slot]}${plus}<span class="item-lv">${item.level}</span>
    </button>`;
}
