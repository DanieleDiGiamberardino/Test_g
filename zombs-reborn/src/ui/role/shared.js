import { AFFIXES, RARITIES, ITEM_SETS, SKILL_BY_ID, getClass } from '../../data/config.js';
import { getAffixTier } from '../../game/AffixSystem.js';
import { SLOT_SVGS, UI_SVGS } from '../icons.js';
import { formatNumber } from '../../core/format.js';

export const STAT_LABELS = { attack: 'Attacco', defense: 'Difesa', hp: 'HP', mana: 'Mana', crit: 'Critico', speed: 'Velocità' };

export const percent = (v) => `${(v * 100).toFixed(1)}%`;
export const formatStat = (key, value) => (key === 'crit' ? percent(value) : formatNumber(value));
export const formatAffix = (key, value) => (AFFIXES[key].flat ? Math.round(value) : percent(value));
// Gli affissi skill prendono il nome dell'abilità che quello slot ha per la classe
export function affixName(key, classId) {
  const { skill, name } = AFFIXES[key];
  return skill ? getClass(classId).skills[SKILL_BY_ID[skill].slot].name : name;
}
export const affixText = (a, classId) => (AFFIXES[a.key].skill
  ? `+${a.value} ${affixName(a.key, classId)}`
  : AFFIXES[a.key].dungeonOnly
    ? `+${formatAffix(a.key, a.value)} ${AFFIXES[a.key].name}`
    : `${AFFIXES[a.key].name} ${formatAffix(a.key, a.value)}`);

export function itemColor(item) {
  return RARITIES[item.rarity].color;
}

// Un rombo per affisso, nel colore del suo tier
function pipsHtml(item) {
  const pips = item.affixes.slice(0, 4).map((a) => `<i style="--tier:${getAffixTier(a).color}"></i>`).join('');
  return pips ? `<span class="item-pips">${pips}</span>` : '';
}

export function slotButton(item, slot, { selected = null, enhanceLevel = 0, upgrade = false } = {}) {
  if (!item) return `<div class="item-slot empty">${slot ? SLOT_SVGS[slot] : ''}</div>`;
  const plus = enhanceLevel ? `<span class="item-plus">+${enhanceLevel}</span>` : '';
  const lock = item.locked ? `<span class="item-lock">${UI_SVGS.lock}</span>` : '';
  const arrow = upgrade ? `<span class="item-up">${UI_SVGS.upgrade}</span>` : '';
  const title = item.setId ? `${item.name} (${ITEM_SETS[item.setId].name})` : item.name;
  const classes = ['item-slot', `rar-${item.rarity}`, item.setId && 'set', selected === item.uid && 'selected'];
  return `
    <button class="${classes.filter(Boolean).join(' ')}" style="--rar:${itemColor(item)}" data-action="select" data-arg="${item.uid}" title="${title}">
      ${SLOT_SVGS[item.slot]}${plus}<span class="item-lv">${item.level}</span>${lock}${arrow}${pipsHtml(item)}
    </button>`;
}
