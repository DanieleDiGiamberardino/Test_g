// Nebbia in squadra: ogni client svela attorno a sé e ai compagni (le posizioni arrivano già tutte) e
// scrive sul proprio profilo. Il server non ne sa nulla: il protocollo non cambia
import { AUTOSAVE_SECONDS } from '../../data/config.js';
import { updateExplore } from '../../game/ExploreSystem.js';
import { saveGame } from '../../game/SaveSystem.js';

// Dopo un viaggio le posizioni interpolate possono essere ancora quelle della regione di prima
const SETTLE = 0.6;

export function createCoopExplore(profile) {
  const state = { key: null, settle: 0, unsaved: false, clock: 0 };
  return (view, dt) => {
    view.fogOn = true;
    // La stessa griglia del profilo: ciò che si svela qui è già suo
    view.explored = profile.explored;
    if (state.key !== view.worldKey) Object.assign(state, { key: view.worldKey, settle: SETTLE });
    state.settle -= dt;
    if (state.settle > 0) return;
    if (updateExplore(view) && !view.dungeon) state.unsaved = true;
    state.clock += dt;
    if (state.clock < AUTOSAVE_SECONDS) return;
    state.clock = 0;
    if (state.unsaved && saveGame(profile)) state.unsaved = false;
  };
}
