// Azioni di Talenti e Ranghi Skill (vedi ACTIONS in main.js)
import { learnTalent, refundTalent, resetTalents } from '../game/TalentSystem.js';
import { upgradeSkillRank, refundSkillRank, resetSkillRanks } from '../game/SkillRankSystem.js';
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

export function buildActions(game) {
  // Clic destro su un nodo: stesso rimborso del pulsante "−"
  $('role-panel').addEventListener('contextmenu', (e) => {
    const cell = e.target.closest('[data-refund]');
    if (!cell) return;
    e.preventDefault();
    buildUi.confirm = null;
    refundTalent(game, cell.dataset.refund);
  });
  return {
    learn: (arg) => { buildUi.confirm = null; learnTalent(game, ...arg.split(':')); },
    refund: (id) => { buildUi.confirm = null; refundTalent(game, id); },
    respec: () => confirmThen(game, 'talents', resetTalents),
    skillup: (slot) => { buildUi.confirm = null; upgradeSkillRank(game, Number(slot)); },
    skilldown: (slot) => { buildUi.confirm = null; refundSkillRank(game, Number(slot)); },
    skillreset: () => confirmThen(game, 'skills', resetSkillRanks),
  };
}
