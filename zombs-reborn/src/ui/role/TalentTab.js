import { getTalentResetCost } from '../../data/config.js';
import { canLearn, canResetTalents, getPendingRows, getTalentRows } from '../../game/TalentSystem.js';

function talentHtml(game, row, t) {
  const on = game.talents[row.id] === t.id;
  const open = canLearn(game, row.id, t.id);
  return `
    <button class="choice ${on ? 'on' : ''}" data-action="learn" data-arg="${row.id}:${t.id}" ${open ? '' : 'aria-disabled="true"'}>
      <strong>${t.name}</strong><span>${t.desc}</span>
    </button>`;
}

export function talentTabHtml(game) {
  const rows = getTalentRows(game).map((row) => `
    <li class="talent-row ${game.hero.level < row.level ? 'locked' : ''}">
      <b>Lv. ${row.level}</b>
      <div class="choices">${row.options.map((t) => talentHtml(game, row, t)).join('')}</div>
    </li>`).join('');
  return `
    <div class="talent-head">
      <strong>Talenti da scegliere: ${getPendingRows(game)}</strong>
      <button class="game-btn btn-red" data-action="respec" ${canResetTalents(game) ? '' : 'disabled'}>RESET TALENTI (${getTalentResetCost(game.hero.level)}G)</button>
    </div>
    <ul class="talent-rows">${rows}</ul>`;
}
