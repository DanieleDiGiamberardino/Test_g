// Geografia leggibile delle regioni, una per file in `landscape/`. Separata da `zones/`: cambiare qui
// non sposta ostacoli, spawn né seed
import { LIGHTSHIRE_LANDSCAPE } from './landscape/lightshire.js';
import { VALSCURA_LANDSCAPE } from './landscape/valscura.js';
import { DESERTO_LANDSCAPE } from './landscape/deserto.js';
import { TUNDRA_LANDSCAPE } from './landscape/tundra.js';
import { OSSIDIANA_LANDSCAPE } from './landscape/ossidiana.js';

export const LANDSCAPES = {
  lightshire: LIGHTSHIRE_LANDSCAPE, valscura: VALSCURA_LANDSCAPE, deserto: DESERTO_LANDSCAPE,
  tundra: TUNDRA_LANDSCAPE, ossidiana: OSSIDIANA_LANDSCAPE,
};

export const landscapeOf = (zoneId) => LANDSCAPES[zoneId] || LANDSCAPES.lightshire;
