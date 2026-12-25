import { PARAGON_NODES, PARAGON_UNLOCK_LEVEL, getParagonResetCost, getParagonXp } from '../../data/config.js';
import { formatNumber } from '../../core/format.js';
import { pct } from '../dom.js';
import { STAR_SVGS } from '../icons/stars.js';
import { getStarPoints, canLearnStar, canResetStars } from '../../game/ParagonSystem.js';

function starCard(game, node) {
  const rank = game.paragon.ranks[node.id] || 0;
  const capped = Number.isFinite(node.maxRank);
  const max = capped ? `/${node.maxRank}` : '';
  const next = capped && rank >= node.maxRank ? 'Grado massimo' : `Prossimo: ${node.desc(rank + 1)}`;
  return `
    <button class="star-card ${rank ? 'learned' : ''}" data-action="star" data-arg="${node.id}" ${canLearnStar(game, node.id) ? '' : 'aria-disabled="true"'}>
      <i class="star-icon">${STAR_SVGS[node.id]}</i>
      <strong>${node.name}</strong>
      <b>Grado ${rank}${max}</b>
      <span>${rank ? `Ora: ${node.desc(rank)}` : 'Ora: nessun bonus'}</span>
      <small>${next}</small>
    </button>`;
}

export function starTabHtml(game) {
  const { level, xp } = game.paragon;
  if (game.hero.level < PARAGON_UNLOCK_LEVEL) {
    return `<p class="hint">Le Stelle si sbloccano al Lv.${PARAGON_UNLOCK_LEVEL}: ogni livello Paragon dà 1 Punto Stella.</p>`;
  }
  return `
    <div class="star-head">
      <strong>Paragon ${level} • Punti Stella: ${getStarPoints(game)}</strong>
      <button class="game-btn btn-red" data-action="starreset" ${canResetStars(game) ? '' : 'disabled'}>RESET STELLE (${getParagonResetCost(level)}G)</button>
    </div>
    <div class="star-xp">
      <div class="bar-track"><div class="bar-fill xp" style="width:${pct(xp, getParagonXp(level))}"></div></div>
      <p class="hint">Prossimo Punto Stella: ${formatNumber(xp)}/${formatNumber(getParagonXp(level))} • avanza in parallelo ai livelli.</p>
    </div>
    <div class="star-grid">${PARAGON_NODES.map((n) => starCard(game, n)).join('')}</div>`;
}
