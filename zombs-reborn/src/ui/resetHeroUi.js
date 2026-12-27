// Cambio eroe: le scelte di sola interfaccia (schede, selezioni, finestre) non passano al successivo
import { buildUi } from './buildState.js';
import { selectTab } from './RoleModal.js';
import { resetStashUi } from './StashPanel.js';
import { resetDungeonUi } from './DungeonPanel.js';

export function resetHeroUi(game) {
  Object.assign(game, { campTab: null, forgeTab: null, mapTab: null, dungeonPick: null, settingsOpen: false });
  Object.assign(buildUi, { confirm: null, combo: 0, skillSlot: 0, talentBranch: null, wardrobe: false, wardrobeSlot: 'weapon' });
  selectTab('gear');
  resetStashUi();
  resetDungeonUi();
}
