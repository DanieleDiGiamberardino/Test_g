import { resetSignatures } from '../dom.js';
import { resetHeroUi } from '../resetHeroUi.js';
import { lobby } from './lobbyState.js';
import { restoreTrash } from '../../game/SlotStore.js';
import { setDifficulty } from '../../game/DifficultySystem.js';

// Voci `data-action` della Pre-Home, unite a quelle di main.js
export function lobbyActions(game) {
  document.getElementById('lobby').addEventListener('input', (e) => {
    if (e.target.id === 'hero-name-input') lobby.name = e.target.value;
  });
  const refresh = () => game.emitHud();
  // La scheda riparte dal primo tab e nessun pannello conserva l'HTML dell'eroe di prima
  const enter = (start) => {
    resetSignatures();
    resetHeroUi(game);
    if (start()) Object.assign(lobby, { view: 'list', confirm: null, name: '', difficulty: {} });
    refresh();
  };
  return {
    lsel: (slot) => { Object.assign(lobby, { selected: Number(slot), confirm: null }); refresh(); },
    ldiff: (id) => { lobby.difficulty[lobby.selected] = id; refresh(); },
    lplay: () => enter(() => {
      const wanted = lobby.difficulty[lobby.selected];
      if (!game.selectHero(lobby.selected)) return false;
      if (wanted) setDifficulty(game, wanted, { force: true });
      return true;
    }),
    lnew: (slot) => { Object.assign(lobby, { view: 'create', createSlot: Number(slot), confirm: null, name: '' }); refresh(); },
    lback: () => { lobby.view = 'list'; refresh(); },
    lclass: (id) => { lobby.classId = id; refresh(); },
    lcreate: () => enter(() => {
      lobby.selected = lobby.createSlot;
      return game.createHero(lobby.createSlot, { classId: lobby.classId, name: lobby.name });
    }),
    ldel: (slot) => { lobby.confirm = Number(slot); refresh(); },
    lundel: (slot) => { if (restoreTrash(Number(slot))) lobby.selected = Number(slot); refresh(); },
    ldelno: () => { lobby.confirm = null; refresh(); },
    ldelok: (slot) => { lobby.confirm = null; game.deleteHero(Number(slot)); refresh(); },
  };
}
