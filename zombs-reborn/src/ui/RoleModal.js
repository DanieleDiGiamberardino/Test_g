import { $, setHtml, show } from './dom.js';
import { getAvailablePoints } from '../game/TalentSystem.js';
import { inventoryTabHtml } from './role/InventoryTab.js';
import { enhanceTabHtml } from './role/EnhanceTab.js';
import { talentTabHtml } from './role/TalentTab.js';

const TABS = [
  { id: 'gear', label: 'Equip', render: inventoryTabHtml },
  { id: 'enhance', label: 'Enhance', render: enhanceTabHtml },
  { id: 'talents', label: 'Talenti', render: talentTabHtml },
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
  return JSON.stringify([
    activeTab, selected, game.gold, game.fragments, game.hero.level, s.attack, s.defense, s.maxHp, s.maxMana, s.cp,
    game.inventory.map((i) => i.uid),
    Object.values(game.equipped).map((i) => i?.uid),
    game.skillLevels, game.enhance, game.talents, game.autoSalvage,
  ]);
}

export function renderRoleModal(game) {
  const el = $('role-panel');
  show(el, game.panel === 'role');
  if (game.panel !== 'role') return;

  setHtml(el, signature(game), () => {
    const points = getAvailablePoints(game);
    const tabs = TABS.map((t) => `
      <button class="role-tab ${t.id === activeTab ? 'active' : ''}" data-action="tab" data-arg="${t.id}">
        ${t.label}${t.id === 'talents' && points ? ` <b>${points}</b>` : ''}
      </button>`).join('');
    const tab = TABS.find((t) => t.id === activeTab);
    return `
      <header><h2>SCHEDA PERSONAGGIO</h2><span>${game.gold} Oro • ${game.fragments} ◆</span><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>
      ${tab.render(game, selected)}`;
  });
}
