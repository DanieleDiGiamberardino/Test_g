// Azioni dello zaino, delle schede e della barra abilità (vedi ACTIONS in main.js)
import { applyAutoEquip, undoAutoEquip, toggleKeepSets } from '../game/AutoEquipSystem.js';
import {
  startSelection, cancelSelection, togglePin, toggleProtectSpecial, requestBatch,
} from '../game/BatchInventorySystem.js';
import { castSkill } from '../game/SkillSystem.js';
import { holdManualCast, toggleSkillAutoCast } from '../game/ManualAutoCast.js';
import { selectTab } from './RoleModal.js';

export const bagActions = (game) => ({
  // In selezione un clic sullo zaino mette o toglie il pin: non apre né equipaggia
  select: (arg) => {
    const uid = Number(arg);
    if (game.batch && game.inventory.some((i) => i.uid === uid)) togglePin(game, uid);
    else game.setOverlay({ type: 'item', uid });
  },
  tab: (id) => { game.batch = null; selectTab(id); game.emitHud(); },
  autoequip: () => applyAutoEquip(game),
  aeundo: () => undoAutoEquip(game),
  aesets: () => toggleKeepSets(game),
  bstart: () => startSelection(game),
  bcancel: () => cancelSelection(game),
  bprotect: () => toggleProtectSpecial(game),
  bsell: () => requestBatch(game, 'sell'),
  bsalvage: () => requestBatch(game, 'salvage'),
  cast: (id) => { holdManualCast(game); castSkill(game, id); },
  acast: (slot) => toggleSkillAutoCast(game, Number(slot)),
});
