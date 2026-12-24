import { TALENT_BRANCHES, getTalentResetCost } from '../../data/config.js';
import {
  getAvailablePoints, getSpentPoints, isUnlocked, canLearn, canResetTalents,
} from '../../game/TalentSystem.js';

function nodeHtml(game, n) {
  const rank = game.talents[n.id] || 0;
  const locked = !isUnlocked(game, n.id);
  const desc = rank > 0 ? n.desc(rank) : `${n.desc(1)} per grado`;
  const requirement = locked ? `<small>Richiede ${n.requires} punti nel ramo</small>` : '';
  return `
    <button class="talent-node ${rank ? 'learned' : ''} ${locked ? 'locked' : ''}" data-action="learn" data-arg="${n.id}" ${canLearn(game, n.id) ? '' : 'aria-disabled="true"'}>
      <strong>${n.name} <b>${rank}/${n.ranks}</b></strong>
      <span>${desc}</span>${requirement}
    </button>`;
}

export function talentTabHtml(game) {
  const branches = TALENT_BRANCHES.map((b) => `
    <section style="--branch:${b.color}">
      <h3>${b.name.toUpperCase()} (${getSpentPoints(game.talents, b.id)})</h3>
      <p class="hint">${b.desc}</p>
      ${b.nodes.map((n) => nodeHtml(game, n)).join('')}
    </section>`).join('');
  return `
    <div class="talent-head">
      <strong>Punti disponibili: ${getAvailablePoints(game)}</strong>
      <button class="game-btn btn-red" data-action="respec" ${canResetTalents(game) ? '' : 'disabled'}>RESET TALENTI (${getTalentResetCost(game.hero.level)}G)</button>
    </div>
    <div class="talent-grid">${branches}</div>`;
}
