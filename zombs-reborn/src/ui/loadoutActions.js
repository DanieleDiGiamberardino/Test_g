// Azioni del Libro Abilità (vedi ACTIONS in main.js)
import { equipSkill, toggleComboSkill, setCombo, placeComboSkill } from '../game/LoadoutSystem.js';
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
  // Arrivano dal trascinamento (vedi dropRules.js)
  dslot: (arg) => {
    const [slot, id] = arg.split(':');
    equipSkill(game, Number(slot), id);
  },
  lclear: (slot) => equipSkill(game, Number(slot), null),
  cbput: (arg) => {
    const [combo, at, id, from] = arg.split(':');
    placeComboSkill(game, Number(combo), id, at === '' ? null : Number(at), from === '' ? null : Number(from));
  },
  cbdrop: (arg) => {
    const [combo, at] = arg.split(':').map(Number);
    setCombo(game, combo, (game.skillCombos[combo] || []).filter((_, i) => i !== at));
  },
  // Posto vuoto nella barra di gioco: apre il Libro Abilità su quel posto
  skillbook: (slot) => {
    buildUi.skillSlot = Number(slot);
    openSkills(game);
  },
});
