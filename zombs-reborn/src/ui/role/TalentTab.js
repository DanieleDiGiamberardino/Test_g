import {
  canResetTalents, getTalentTree, getNodeState, getBuildName, getBranchPoints, getFreePoints, getSpentPoints, getTalentPoints,
} from '../../game/TalentSystem.js';
import { TALENT_POINTS } from '../../data/config.js';

// Altezza del grafo e quota di ogni gradino, in px; in orizzontale si ragiona in percentuale
const HEIGHT = 376;
const TIER_Y = [24, 104, 178, 260, 338];
const SIDE_OFFSET = 8.4;
const LABEL_Y = 64;

function position(tree, node) {
  const column = node.branch ? tree.branches.findIndex((b) => b.id === node.branch) : 1;
  const x = ((column + 0.5) / tree.branches.length) * 100 + (node.side || 0) * SIDE_OFFSET;
  return { x, y: TIER_Y[node.tier], column };
}

const colorOf = (tree, node) => tree.branches.find((b) => b.id === node.branch)?.color || 'var(--gold)';

function links(game, tree) {
  return tree.nodes.flatMap((node) => node.parents.map((id) => {
    const a = position(tree, tree.byId[id]);
    const b = position(tree, node);
    const on = game.talents[id] && game.talents[node.id];
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${on ? 'on' : ''}" style="--branch:${colorOf(tree, node)}" />`;
  })).join('');
}

const STATE_TEXT = { learned: 'Appreso', available: 'Disponibile: clicca per apprendere', locked: 'Bloccato' };

function tooltip(game, tree, node, state) {
  const needs = node.parents.length ? `Richiede: ${node.parents.map((id) => tree.byId[id].name).join(' o ')}` : 'Nodo Radice';
  const reason = state !== 'locked' ? '' : (getFreePoints(game) ? '' : ' • nessun punto libero');
  return `<span class="tip"><strong>${node.name}${node.keystone ? ' — Keystone' : ''}</strong><span>${node.desc}</span><small>${needs}</small><small class="tip-state">${STATE_TEXT[state]}${reason}</small></span>`;
}

function nodeHtml(game, tree, node) {
  const { x, y, column } = position(tree, node);
  const state = getNodeState(game, node.id);
  const classes = ['talent-node', state, node.keystone && 'keystone', !node.branch && 'root', `col-${column}`, node.tier > 2 && 'tip-up'];
  return `
    <button class="${classes.filter(Boolean).join(' ')}" style="left:${x}%;top:${y}px;--branch:${colorOf(tree, node)}"
      data-action="learn" data-arg="${node.id}" ${state === 'available' ? '' : 'aria-disabled="true"'}>
      <b>${node.name}</b>${tooltip(game, tree, node, state)}
    </button>`;
}

export function talentTabHtml(game) {
  const tree = getTalentTree(game);
  const total = getTalentPoints(game.hero.level);
  const labels = getBranchPoints(game).map((b, i) =>
    `<span class="branch-label" style="left:${((i + 0.5) / tree.branches.length) * 100}%;top:${LABEL_Y}px;--branch:${b.color}">${b.name} <i>${b.points}</i></span>`).join('');
  const nextPoint = total < TALENT_POINTS.max ? ` • prossimo punto al Lv. ${(total + 1) * TALENT_POINTS.everyLevels}` : '';
  return `
    <div class="talent-head">
      <strong class="build-badge">${getBuildName(game)}</strong>
      <span>Punti: <b>${getFreePoints(game)}</b> liberi • ${getSpentPoints(game)}/${total} spesi${nextPoint}</span>
      <button class="game-btn btn-red" data-action="respec" ${canResetTalents(game) ? '' : 'disabled'} title="Gratuito, fuori dalle Spedizioni">Azzera Talenti</button>
    </div>
    <div class="talent-graph" style="height:${HEIGHT}px">
      <svg viewBox="0 0 100 ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true">${links(game, tree)}</svg>
      ${labels}
      ${tree.nodes.map((n) => nodeHtml(game, tree, n)).join('')}
    </div>`;
}
