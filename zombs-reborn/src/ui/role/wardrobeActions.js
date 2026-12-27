// Azioni `data-action` del Guardaroba
import { setTransmog, resetTransmog, toggleHelm } from '../../game/WardrobeSystem.js';
import { buildUi } from '../buildState.js';

export const wardrobeActions = (game) => {
  const show = (patch) => { Object.assign(buildUi, patch); game.emitHud(); };
  return {
    wopen: () => show({ wardrobe: true }),
    wclose: () => show({ wardrobe: false }),
    wslot: (slot) => show({ wardrobeSlot: slot }),
    wpick: (arg) => setTransmog(game, ...arg.split(':')),
    wreset: (slot) => resetTransmog(game, slot === 'all' ? null : slot),
    whelm: () => toggleHelm(game),
  };
};
