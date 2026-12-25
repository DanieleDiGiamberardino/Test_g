// Stadio visivo di Baule e Portale, che non hanno un livello proprio: la media delle stazioni
import { STATIONS } from '../../data/camp.js';

export function campStage(camp) {
  const ids = Object.keys(STATIONS);
  return Math.round(ids.reduce((sum, id) => sum + (camp?.stations[id] || 1), 0) / ids.length);
}
