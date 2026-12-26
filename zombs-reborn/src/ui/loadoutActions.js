// Azioni del Libro Abilità (vedi ACTIONS in main.js)
import { equipSkill, toggleComboSkill, setCombo } from '../game/LoadoutSystem.js';
import { buildUi } from './buildState.js';
import { selectTab } from './RoleModal.js';

const openSkills = (game) => {
  selectTab('skills');
  if (game.panel !== 'role') game.setPanel('role');
  else game.emitHud();
};

export const loadoutActions = (game) => ({
  cbsel: (i) => { buildUi.combo = Number(i); game.emitHud(); },
  cbadd: (id) => toggleComboSkill(game, buildUi.combo, id),
  cbclear: (i) => setCombo(game, Number(i), []),
  combobook: (i) => { buildUi.combo = Number(i); openSkills(game); },
  tbranch: (id) => { buildUi.talentBranch = id; game.emitHud(); },
  lslot: (slot) => { buildUi.skillSlot = Number(slot); game.emitHud(); },
  lequip: (id) => equipSkill(game, buildUi.skillSlot, id),
  // Posto vuoto nella barra di gioco: apre il Libro Abilità su quel posto
  skillbook: (slot) => {
    buildUi.skillSlot = Number(slot);
    openSkills(game);
  },
});
