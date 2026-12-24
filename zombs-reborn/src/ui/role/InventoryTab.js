import {
  ITEM_SLOTS, SKILLS, SKILL_MAX_LEVEL, INVENTORY_SIZE, RARITIES, AUTO_SALVAGE_RARITIES, AFFIXES, getSkillUpgradeCost,
} from '../../data/config.js';
import { canUpgradeSkill, getSkillPower } from '../../game/SkillSystem.js';
import { SKILL_SVGS } from '../icons.js';
import { slotButton, percent, formatAffix } from './shared.js';
import { detailHtml } from './ItemDetail.js';

function skillsHtml(game) {
  return SKILLS.map((s) => {
    const level = game.skillLevels[s.id];
    const max = level >= SKILL_MAX_LEVEL;
    const cost = getSkillUpgradeCost(level);
    const label = max ? 'MAX' : `${cost.gold}G${cost.fragments ? ` + ${cost.fragments}◆` : ''}`;
    return `
      <li>
        <span class="skill-ico">${SKILL_SVGS[s.id]}</span>
        <div><strong>${s.name} <small>Lv.${level}</small></strong><span>Efficacia ${Math.round(getSkillPower(game, s.id) * 100)}%</span></div>
        <button class="game-btn btn-gold" data-action="upgrade" data-arg="${s.id}" ${canUpgradeSkill(game, s.id) ? '' : 'disabled'}>${label}</button>
      </li>`;
  }).join('');
}

function statsHtml(s) {
  const rows = [
    ['Potenza (CP)', s.cp], ['HP', s.maxHp], ['Mana', s.maxMana],
    ['Attacco', s.attack], ['Difesa', s.defense], ['Critico', percent(s.crit)],
    ...Object.keys(AFFIXES).filter((k) => s[k] > 0).map((k) => [AFFIXES[k].name, formatAffix(k, s[k])]),
  ];
  return rows.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
}

function salvageFilters(game) {
  return AUTO_SALVAGE_RARITIES.map((id) => `
    <button class="filter-btn ${game.autoSalvage[id] ? 'on' : ''}" style="--rar:${RARITIES[id].color}" data-action="autosalvage" data-arg="${id}">
      ${game.autoSalvage[id] ? '☑' : '☐'} ${RARITIES[id].name}
    </button>`).join('');
}

export function inventoryTabHtml(game, selected) {
  const equipment = ITEM_SLOTS.map((slot) => `
    <div class="equip-cell">${slotButton(game.equipped[slot.id], slot.id, selected, game.enhance[slot.id])}<span>${slot.name}</span></div>`).join('');
  const grid = Array.from({ length: INVENTORY_SIZE }, (_, i) => slotButton(game.inventory[i], null, selected)).join('');

  return `
    <div class="role-body">
      <section>
        <div class="equip-grid">${equipment}</div>
        <ul class="stat-list">${statsHtml(game.hero.stats)}</ul>
        <ul class="skill-list">${skillsHtml(game)}</ul>
      </section>
      <section>
        <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
        <div class="inv-grid">${grid}</div>
        <div class="salvage-bar"><span title="Set, Epici e Leggendari sono sempre protetti">Auto-Smonta:</span>${salvageFilters(game)}</div>
        <div class="item-detail">${detailHtml(game, selected)}</div>
      </section>
    </div>`;
}
