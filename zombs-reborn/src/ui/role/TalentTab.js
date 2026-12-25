import {
  getTalentTree, getRank, getNodeState, canLearn, canRefund, canResetTalents, getBuildName, getBranchPoints,
  getFreePoints, getSpentPoints, getTalentPoints, pointsBelow, describe,
} from '../../game/TalentSystem.js';
import { TIER_GATES, BRANCH_MAX_POINTS, MAX_HERO_LEVEL } from '../../data/config.js';
import { talentIcon } from '../icons/talents.js';
import { buildUi } from '../buildState.js';

function nextPointLevel(level) {
  const total = getTalentPoints(level);
  for (let lv = level + 1; lv <= MAX_HERO_LEVEL; lv++) if (getTalentPoints(lv) > total) return lv;
  return null;
}

// Riga sotto il nome: l'effetto, oppure la soglia che manca
function subline(game, tree, node, source, rank) {
  const gate = TIER_GATES[node.tier];
  if (!rank && pointsBelow(tree, game.talents, node.branch, node.tier) < gate) return `<small class="gate">Serve ${gate} pt ramo</small>`;
  return `<small>${describe(source.short, source.effects, Math.max(1, rank))}</small>`;
}

const rankBadge = (rank, max) => `<i class="rank">${rank >= max ? 'MAX' : `${rank}/${max}`}</i>`;

function nodeHtml(game, tree, branch, node) {
  const rank = getRank(game, node.id);
  const state = getNodeState(game, node.id);
  const classes = [state, state === 'partial' && canLearn(game, node.id) && 'can', node.keystone && 'keystone'].filter(Boolean).join(' ');
  const minus = canRefund(game, node.id)
    ? `<button class="talent-minus" data-action="refund" data-arg="${node.id}" title="Rimborsa un punto" aria-label="Rimborsa un punto">−</button>` : '';
  const cell = (body) => `<div class="talent-cell tier-${node.tier} col-${node.col}" data-node="${node.id}" data-parents="${node.parents.join(' ')}" data-on="${rank ? 1 : ''}" data-refund="${node.id}">${body}${minus}</div>`;

  if (node.choices) {
    const halves = Object.entries(node.choices).map(([side, source]) => {
      const on = game.talents.choices[node.id] === side;
      return `<button class="half ${on ? 'on' : ''}" data-action="learn" data-arg="${node.id}:${side}" data-tip="talent:${node.id}:${side}" aria-pressed="${on}">
        <span class="talent-ico">${talentIcon(source.icon, branch.color)}</span><b>${source.name}</b></button>`;
    }).join('');
    return cell(`<div class="talent-node choice-node ${classes}">${halves}</div>${rankBadge(rank, node.max)}`);
  }
  return cell(`
    <button class="talent-node ${classes}" data-action="learn" data-arg="${node.id}" data-tip="talent:${node.id}" ${canLearn(game, node.id) ? '' : 'aria-disabled="true"'}>
      <span class="talent-ico">${talentIcon(node.icon, branch.color)}</span>
      <span class="talent-text"><b>${node.name}</b>${subline(game, tree, node, node, rank)}</span>
    </button>${rankBadge(rank, node.max)}`);
}

function branchHtml(game, tree, branch) {
  const marks = [5, 10, 15, 20].map((m) => `<span class="mark ${branch.points >= m ? 'on' : ''}" style="left:${(m / BRANCH_MAX_POINTS) * 100}%">${m}</span>`).join('');
  return `
    <section class="talent-branch" style="--branch:${branch.color}">
      <header><b>${branch.name}</b><span>${branch.points}/${BRANCH_MAX_POINTS}</span></header>
      <div class="branch-bar"><i style="width:${(branch.points / BRANCH_MAX_POINTS) * 100}%"></i>${marks}</div>
      <div class="talent-grid">
        <svg class="talent-links" aria-hidden="true"></svg>
        ${tree.nodes.filter((n) => n.branch === branch.id).map((n) => nodeHtml(game, tree, branch, n)).join('')}
      </div>
    </section>`;
}

export function talentTabHtml(game) {
  const tree = getTalentTree(game);
  const next = nextPointLevel(game.hero.level);
  return `
    <div class="talent-head">
      <strong class="build-badge">${getBuildName(game)}</strong>
      <span>Punti: <b>${getFreePoints(game)}</b> liberi • ${getSpentPoints(game)}/${getTalentPoints(game.hero.level)} spesi${next ? ` • prossimo al Lv. ${next}` : ''}</span>
      <button class="game-btn btn-red" data-action="respec" ${canResetTalents(game) ? '' : 'disabled'} title="Gratuito, fuori dalle Spedizioni">${buildUi.confirm === 'talents' ? 'Confermi? Azzera tutto' : 'Azzera Talenti'}</button>
    </div>
    <div class="talent-columns">${getBranchPoints(game).map((b) => branchHtml(game, tree, b)).join('')}</div>`;
}
