import { PARAGON_NODES, PARAGON_UNLOCK_LEVEL, getParagonResetCost, getParagonXp } from '../../data/config.js';
import { formatNumber } from '../../core/format.js';
import { pct } from '../dom.js';
import { getStarPoints, canLearnStar, canResetStars } from '../../game/ParagonSystem.js';

export function starTabHtml(game) {
  const { level, ranks } = game.paragon;
  if (game.hero.level < PARAGON_UNLOCK_LEVEL) {
    return `<p class="hint">Le Stelle si sbloccano al Lv.${PARAGON_UNLOCK_LEVEL}: ogni livello Paragon dà 1 Punto Stella.</p>`;
  }
  const nodes = PARAGON_NODES.map((n) => {
    const rank = ranks[n.id] || 0;
    const max = Number.isFinite(n.maxRank) ? `/${n.maxRank}` : '';
    const desc = rank > 0 ? n.desc(rank) : `${n.desc(1)} per grado`;
    return `
      <button class="talent-node star-node ${rank ? 'learned' : ''}" data-action="star" data-arg="${n.id}" ${canLearnStar(game, n.id) ? '' : 'aria-disabled="true"'}>
        <strong>${n.name} <b>${rank}${max}</b></strong>
        <span>${desc}</span>
      </button>`;
  }).join('');
  return `
    <div class="talent-head">
      <strong>Paragon ${level} • Punti Stella: ${getStarPoints(game)}</strong>
      <button class="game-btn btn-red" data-action="starreset" ${canResetStars(game) ? '' : 'disabled'}>RESET STELLE (${getParagonResetCost(level)}G)</button>
    </div>
    <div class="bar-track"><div class="bar-fill xp" style="width:${pct(game.paragon.xp, getParagonXp(level))}"></div></div>
    <p class="hint">Prossimo Punto Stella: ${formatNumber(game.paragon.xp)}/${formatNumber(getParagonXp(level))} • avanza in parallelo ai livelli.</p>
    <div class="talent-grid">${nodes}</div>`;
}
