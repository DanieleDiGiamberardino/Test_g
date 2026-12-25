// Bacheca: le stesse Taglie del Diario, senza passare dal menu
import { bountiesHtml } from '../BountyList.js';

export const boardHtml = (game) => `
  <p class="hint">Punti Taglia accumulati: <b>${game.bounties.points}</b>. I Sigilli finiscono nel Campo Base, condiviso tra gli eroi.</p>
  ${bountiesHtml(game)}`;
