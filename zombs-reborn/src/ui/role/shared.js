import { AFFIXES, RARITIES, ITEM_SETS, SKILL_BY_ID, RELIC_GRADES, getClass } from '../../data/config.js';
import { getAffixTier } from '../../game/AffixSystem.js';
import { itemIcon, SLOT_SVGS, UI_SVGS } from '../icons.js';
import { SET_STYLES } from '../icons/setEmblems.js';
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

// Colore della cornice del Set, da accodare allo style di slot e card
export const setFrame = (item) => (SET_STYLES[item.setId] ? `;--frame:${SET_STYLES[item.setId].color}` : '');

// Un rombo per affisso, nel colore del suo tier
function pipsHtml(item) {
  const pips = item.affixes.slice(0, 4).map((a) => `<i style="--tier:${getAffixTier(a).color}"></i>`).join('');
  return pips ? `<span class="item-pips">${pips}</span>` : '';
}

// `classId` = eroe attivo: decide l'arma mostrata quando l'oggetto non dice la sua
export function slotButton(item, slot, { classId, selected = null, enhanceLevel = 0, upgrade = false, pinned = false } = {}) {
  if (!item) {
    const ghost = slot === 'weapon' ? itemIcon({ slot, rarity: 'common' }, classId) : SLOT_SVGS[slot] || '';
    return `<div class="item-slot empty">${ghost}</div>`;
  }
  const relic = item.slot === 'relic';
  const plus = enhanceLevel ? `<span class="item-plus">+${enhanceLevel}</span>` : '';
  // Per le Reliquie l'angolo mostra il Grado al posto del livello
  const corner = relic ? RELIC_GRADES.roman[item.grade - 1] : item.level;
  const lock = item.locked ? `<span class="item-lock">${UI_SVGS.lock}</span>` : '';
  const arrow = upgrade ? `<span class="item-up">${UI_SVGS.upgrade}</span>` : '';
  const title = item.setId ? `${item.name} (${ITEM_SETS[item.setId].name})` : item.name;
  const classes = ['item-slot', `rar-${item.rarity}`, item.setId && 'set', selected === item.uid && 'selected', pinned && 'pinned'];
  return `
    <button class="${classes.filter(Boolean).join(' ')}" style="--rar:${itemColor(item)}${setFrame(item)}" data-action="select" data-arg="${item.uid}" title="${title}">
      ${itemIcon(item, classId)}${plus}<span class="item-lv">${corner}</span>${lock}${arrow}${pipsHtml(item)}${pinned ? '<span class="item-pin">✓</span>' : ''}
    </button>`;
}
