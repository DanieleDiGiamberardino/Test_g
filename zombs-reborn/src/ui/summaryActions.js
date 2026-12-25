// Pulsanti del Riepilogo spedizione
import { toggleLock, equipItem, salvageItem } from '../game/InventorySystem.js';
import { applyAutoEquip } from '../game/AutoEquipSystem.js';
import { repeatFromSummary, closeSummary } from '../game/DungeonSystem.js';
import { inferiorDrops, selectDrop } from './DungeonSummaryModal.js';
import { executeBatchSalvage } from '../game/BatchInventorySystem.js';

export const summaryActions = (game) => ({
  sumsel: (uid) => { selectDrop(Number(uid)); game.emitHud(); },
  sumequip: (uid) => equipItem(game, Number(uid)),
  sumlock: (uid) => toggleLock(game, Number(uid)),
  sumsalvage: (uid) => salvageItem(game, Number(uid)),
  // Solo i pezzi di questa spedizione, con le stesse protezioni dello zaino
  sumclean: () => executeBatchSalvage(game, inferiorDrops(game)),
  sumauto: () => applyAutoEquip(game),
  sumrepeat: () => repeatFromSummary(game),
  sumstop: () => { game.rerun = null; game.emitHud(); },
  sumclose: () => closeSummary(game),
});
