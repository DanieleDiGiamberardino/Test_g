import { $, setHtml, setText, show } from './dom.js';
import { PARAGON_UNLOCK_LEVEL } from '../data/config.js';
import { UI_SVGS } from './icons.js';
import { getFreePoints } from '../game/TalentSystem.js';
import { getAvailableSkillPoints } from '../game/SkillRankSystem.js';
import { mountTalentGraph } from './TalentGraphLayout.js';
import { buildUi } from './buildState.js';
import { inventoryTabHtml } from './role/InventoryTab.js';
import { enhanceTabHtml } from './role/EnhanceTab.js';
import { talentTabHtml } from './role/TalentTab.js';
import { skillTabHtml } from './role/SkillTab.js';
import { starTabHtml } from './role/StarTab.js';
import { getStarPoints } from '../game/ParagonSystem.js';
import { drawHeroPreview } from './HeroPreview.js';
import { canOpenStash } from '../game/StashSystem.js';
import { canUndoAutoEquip } from '../game/AutoEquipSystem.js';
import { getSelection } from '../game/BatchInventorySystem.js';
import { formatNumber } from '../core/format.js';

const TABS = [
  { id: 'gear', label: 'Equip', render: inventoryTabHtml },
  { id: 'skills', label: 'Skill', render: skillTabHtml },
  { id: 'enhance', label: 'Enhance', render: enhanceTabHtml },
  { id: 'talents', label: 'Talenti', render: talentTabHtml },
  { id: 'stars', label: 'Stelle', render: starTabHtml, unlockLevel: PARAGON_UNLOCK_LEVEL },
];

let activeTab = 'gear';
let renderedTab = null;

export function selectTab(id) {
  buildUi.confirm = null;
  if (TABS.some((t) => t.id === id)) activeTab = id;
}

// Le schede di build non mostrano stat che i buff muovono in combattimento: non si ridisegnano sotto il puntatore
function buildSignature(game) {
  return JSON.stringify([
    activeTab, buildUi.confirm, game.overlay?.uid, canOpenStash(game), Boolean(game.dungeon), game.hero.level,
    game.hero.stats.skillBonus, game.hero.stats.whirlwindCostMult, game.hero.stats.cooldownMult,
    game.skillVariants, game.skillRanks, game.talents, game.paragon.ranks, getStarPoints(game),
  ]);
}

function signature(game) {
  if (activeTab === 'talents' || activeTab === 'skills') return buildSignature(game);
  const s = game.hero.stats;
  return JSON.stringify([
    activeTab, game.overlay?.uid, canOpenStash(game), Boolean(game.dungeon), game.gold, game.fragments, game.hero.level, s.attack, s.defense, s.maxHp, s.maxMana, s.cp,
    game.inventory, game.equipped, game.presets, s.skillBonus,
    game.skillVariants, game.skillRanks, game.enhance, game.talents, game.autoSalvage, game.paragon.level, game.paragon.ranks,
    game.autoEquipKeepSets, canUndoAutoEquip(game) && game.lastAutoEquipUndo,
    game.batch && [getSelection(game), game.batch.protectSpecial, game.batch.confirm],
    // La barra Paragon cambia a ogni uccisione: ridisegna solo dove si vede
    activeTab === 'stars' && Math.floor(game.paragon.xp),
  ]);
}

export function renderRoleModal(game) {
  const el = $('role-panel');
  show(el, game.panel === 'role');
  if (game.panel !== 'role') return;
  const isLocked = (t) => game.hero.level < (t.unlockLevel || 0);
  // Una nuova partita può trovare selezionato un tab ora bloccato
  if (isLocked(TABS.find((t) => t.id === activeTab))) activeTab = 'gear';

  // Scorre solo il corpo: il ridisegno conserva la posizione, il cambio tab riparte dall'alto
  const scroll = renderedTab === activeTab ? el.querySelector('.role-body')?.scrollTop || 0 : 0;
  el.classList.toggle('wide', activeTab === 'talents');
  const redrawn = setHtml(el, signature(game), () => {
    const badges = { talents: getFreePoints(game), skills: getAvailableSkillPoints(game), stars: getStarPoints(game) };
    const tabs = TABS.map((t) => (isLocked(t)
      ? `<button class="role-tab" disabled title="Si sblocca al Lv. ${t.unlockLevel}"><i class="tab-lock">${UI_SVGS.lock}</i>${t.label} Lv. ${t.unlockLevel}</button>`
      : `<button class="role-tab ${t.id === activeTab ? 'active' : ''}" data-action="tab" data-arg="${t.id}">
        ${t.label}${badges[t.id] ? ` <b>${badges[t.id]}</b>` : ''}
      </button>`)).join('');
    const tab = TABS.find((t) => t.id === activeTab);
    return `
      <header><h2>SCHEDA PERSONAGGIO</h2><span class="role-wallet"></span><button class="game-btn stash-open" data-action="stash" ${canOpenStash(game) ? '' : 'disabled title="Si apre nell’area sicura"'}>BAULE</button><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>
      <div class="role-body">${tab.render(game)}</div>`;
  });
  renderedTab = activeTab;
  setText(el.querySelector('.role-wallet'), `${formatNumber(game.gold)} Oro • ${formatNumber(game.fragments)} ◆`);
  if (redrawn) mountTalentGraph(el);
  const body = el.querySelector('.role-body');
  if (body && body.scrollTop !== scroll) body.scrollTop = scroll;
  if (activeTab === 'gear') drawHeroPreview(el.querySelector('.hero-preview'), game);
}
