import { PARAGON_NODES, MAX_HERO_LEVEL, getParagonResetCost } from '../../data/config.js';
import { getStarPoints, canLearnStar, canResetStars } from '../../game/ParagonSystem.js';

export function starTabHtml(game) {
  const { level, ranks } = game.paragon;
  if (game.hero.level < MAX_HERO_LEVEL) {
    return `<p class="hint">Le Stelle si sbloccano al Lv.${MAX_HERO_LEVEL}: oltre, ogni livello Paragon dà 1 Punto Stella.</p>`;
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
    <div class="talent-grid">${nodes}</div>`;
}
