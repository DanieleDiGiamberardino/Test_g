import { $, setHtml, show } from './dom.js';
import { getAvailablePoints } from '../game/TalentSystem.js';
import { inventoryTabHtml } from './role/InventoryTab.js';
import { enhanceTabHtml } from './role/EnhanceTab.js';
import { talentTabHtml } from './role/TalentTab.js';
import { skillTabHtml } from './role/SkillTab.js';
import { starTabHtml } from './role/StarTab.js';
import { getStarPoints } from '../game/ParagonSystem.js';
import { findOwnedItem } from '../game/ReforgeSystem.js';

const TABS = [
  { id: 'gear', label: 'Equip', render: inventoryTabHtml },
  { id: 'skills', label: 'Skill', render: skillTabHtml },
  { id: 'enhance', label: 'Enhance', render: enhanceTabHtml },
  { id: 'talents', label: 'Talenti', render: talentTabHtml },
  { id: 'stars', label: 'Stelle', render: starTabHtml },
];

let selected = null; // uid dell'oggetto selezionato
let activeTab = 'gear';

export function selectItem(uid) {
  selected = uid;
}

export function selectTab(id) {
  if (TABS.some((t) => t.id === id)) activeTab = id;
}

function signature(game) {
  const s = game.hero.stats;
  const item = findOwnedItem(game, selected);
  return JSON.stringify([
    activeTab, selected, game.gold, game.fragments, game.hero.level, s.attack, s.defense, s.maxHp, s.maxMana, s.cp,
    game.inventory.map((i) => i.uid),
    Object.values(game.equipped).map((i) => i?.uid),
    game.skillLevels, game.enhance, game.talents, game.autoSalvage, game.paragon, item?.affixes, item?.reforge,
  ]);
}

export function renderRoleModal(game) {
  const el = $('role-panel');
  show(el, game.panel === 'role');
  if (game.panel !== 'role') return;

  setHtml(el, signature(game), () => {
    const badges = { talents: getAvailablePoints(game), stars: getStarPoints(game) };
    const tabs = TABS.map((t) => `
      <button class="role-tab ${t.id === activeTab ? 'active' : ''}" data-action="tab" data-arg="${t.id}">
        ${t.label}${badges[t.id] ? ` <b>${badges[t.id]}</b>` : ''}
      </button>`).join('');
    const tab = TABS.find((t) => t.id === activeTab);
    return `
      <header><h2>SCHEDA PERSONAGGIO</h2><span>${game.gold} Oro • ${game.fragments} ◆</span><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>
      ${tab.render(game, selected)}`;
  });
}
