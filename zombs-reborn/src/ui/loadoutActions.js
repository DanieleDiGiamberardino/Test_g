// Azioni del Libro Abilità (vedi ACTIONS in main.js)
import { equipSkill } from '../game/LoadoutSystem.js';
import { buildUi } from './buildState.js';
import { selectTab } from './RoleModal.js';

export const loadoutActions = (game) => ({
  tbranch: (id) => { buildUi.talentBranch = id; game.emitHud(); },
  lslot: (slot) => { buildUi.skillSlot = Number(slot); game.emitHud(); },
  lequip: (id) => equipSkill(game, buildUi.skillSlot, id),
  // Posto vuoto nella barra di gioco: apre il Libro Abilità su quel posto
  skillbook: (slot) => {
    buildUi.skillSlot = Number(slot);
    selectTab('skills');
    if (game.panel !== 'role') game.setPanel('role');
    else game.emitHud();
  },
});
