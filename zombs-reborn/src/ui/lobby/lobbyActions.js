import { resetSignatures } from '../dom.js';
import { selectTab } from '../RoleModal.js';
import { lobby } from './lobbyState.js';

// Voci `data-action` della Pre-Home, unite a quelle di main.js
export function lobbyActions(game) {
  document.getElementById('lobby').addEventListener('input', (e) => {
    if (e.target.id === 'hero-name-input') lobby.name = e.target.value;
  });
  const refresh = () => game.emitHud();
  // La scheda riparte dal primo tab e nessun pannello conserva l'HTML dell'eroe di prima
  const enter = (start) => {
    resetSignatures();
    selectTab('gear');
    if (start()) Object.assign(lobby, { view: 'list', confirm: null, name: '' });
    refresh();
  };
  return {
    lsel: (slot) => { Object.assign(lobby, { selected: Number(slot), confirm: null }); refresh(); },
    lplay: () => enter(() => game.selectHero(lobby.selected)),
    lnew: (slot) => { Object.assign(lobby, { view: 'create', createSlot: Number(slot), confirm: null, name: '' }); refresh(); },
    lback: () => { lobby.view = 'list'; refresh(); },
    lclass: (id) => { lobby.classId = id; refresh(); },
    lcreate: () => enter(() => {
      lobby.selected = lobby.createSlot;
      return game.createHero(lobby.createSlot, { classId: lobby.classId, name: lobby.name });
    }),
    ldel: (slot) => { lobby.confirm = Number(slot); refresh(); },
    ldelno: () => { lobby.confirm = null; refresh(); },
    ldelok: (slot) => { lobby.confirm = null; game.deleteHero(Number(slot)); refresh(); },
  };
}
