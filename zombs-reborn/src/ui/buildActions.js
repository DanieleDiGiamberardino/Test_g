// Azioni dei Talenti (vedi ACTIONS in main.js)
import { learnTalent, refundTalent, resetTalents } from '../game/TalentSystem.js';
import { buildUi } from './buildState.js';
import { $ } from './dom.js';

// Primo clic: chiede conferma sul pulsante stesso; secondo clic: azzera
function confirmThen(game, id, reset) {
  if (buildUi.confirm === id) {
    buildUi.confirm = null;
    reset(game);
  } else buildUi.confirm = id;
  game.emitHud();
}

// `dispatch(azione, arg)`: in co-op il rimborso passa dalle azioni della stanza
export function buildActions(game, dispatch) {
  // Clic destro su un nodo: stesso rimborso del pulsante "−"
  $('role-panel').addEventListener('contextmenu', (e) => {
    const cell = e.target.closest('[data-refund]');
    if (!cell) return;
    e.preventDefault();
    dispatch('refund', cell.dataset.refund);
  });
  return {
    learn: (arg) => { buildUi.confirm = null; learnTalent(game, ...arg.split(':')); },
    refund: (id) => { buildUi.confirm = null; refundTalent(game, id); },
    respec: () => confirmThen(game, 'talents', resetTalents),
  };
}
