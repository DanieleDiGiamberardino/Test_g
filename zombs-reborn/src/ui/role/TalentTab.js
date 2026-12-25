import {
  getTalentTree, getRank, getNodeState, canLearn, canRefund, canResetTalents, getBuildName, getBranchPoints,
  getFreePoints, getSpentPoints, getTalentPoints, pointsBelow, describe,
} from '../../game/TalentSystem.js';
import { TIER_GATES, BRANCH_MAX_POINTS, MAX_HERO_LEVEL, CLASS_SKILLS, SPEC_GATES } from '../../data/config.js';
import { talentIcon } from '../icons/talents.js';
import { skillIcon, UI_SVGS } from '../icons.js';
import { isSkillUnlocked } from '../../game/LoadoutRules.js';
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

// La skill che il gradino sblocca, col requisito finché è chiusa
function skillPill(game, skill) {
  const open = isSkillUnlocked(game.talents, game.hero.classId, skill.id);
  const need = skill.tier === 5 ? 'Keystone' : `${SPEC_GATES[skill.tier - 1]} pt`;
  return `<div class="tier-skill ${open ? 'open' : 'locked'}" tabindex="0" data-tip="skill:${skill.id}">
    <span class="pill-ico">${skillIcon(skill.id)}</span><b>${skill.name}</b>
    <small>${open ? 'T' + skill.tier + ' ✓' : `${UI_SVGS.lock.replace('<svg', '<svg class="pill-lock"')} ${need}`}</small>
  </div>`;
}

// Nodi del ramo, preceduti gradino per gradino dalla loro pillola
function gridHtml(game, tree, branch) {
  const nodes = tree.nodes.filter((n) => n.branch === branch.id);
  return CLASS_SKILLS[game.hero.classId].filter((s) => s.spec === branch.id)
    .map((skill) => skillPill(game, skill) + nodes.filter((n) => n.tier === skill.tier).map((n) => nodeHtml(game, tree, branch, n)).join(''))
    .join('');
}

// La specializzazione aperta: quella scelta, altrimenti quella con più punti
function openBranch(branches) {
  return branches.find((b) => b.id === buildUi.talentBranch)
    || branches.reduce((best, b) => (b.points > best.points ? b : best));
}

function specButtons(game, branches, active) {
  const skills = CLASS_SKILLS[game.hero.classId];
  const buttons = branches.map((b) => {
    const mine = skills.filter((s) => s.spec === b.id);
    const open = mine.filter((s) => isSkillUnlocked(game.talents, game.hero.classId, s.id)).length;
    return `<button class="spec-btn ${b.id === active.id ? 'on' : ''}" style="--branch:${b.color}" data-action="tbranch" data-arg="${b.id}" aria-pressed="${b.id === active.id}">
      <b>${b.name}</b><small>${b.points}/${BRANCH_MAX_POINTS} pt • ${open}/${mine.length} skill</small>
    </button>`;
  }).join('');
  return `<div class="spec-bar">${buttons}</div>`;
}

function branchHtml(game, tree, branch) {
  const marks = [5, 10, 15, 20].map((m) => `<span class="mark ${branch.points >= m ? 'on' : ''}" style="left:${(m / BRANCH_MAX_POINTS) * 100}%">${m}</span>`).join('');
  return `
    <section class="talent-branch" style="--branch:${branch.color}">
      <div class="branch-bar"><i style="width:${(branch.points / BRANCH_MAX_POINTS) * 100}%"></i>${marks}</div>
      <div class="talent-grid with-skills">
        <svg class="talent-links" aria-hidden="true"></svg>
        ${gridHtml(game, tree, branch)}
      </div>
    </section>`;
}

export function talentTabHtml(game) {
  const tree = getTalentTree(game);
  const next = nextPointLevel(game.hero.level);
  const branches = getBranchPoints(game);
  const active = openBranch(branches);
  return `
    <div class="talent-head">
      <strong class="build-badge">${getBuildName(game)}</strong>
      <span>Punti: <b>${getFreePoints(game)}</b> liberi • ${getSpentPoints(game)}/${getTalentPoints(game.hero.level)} spesi${next ? ` • prossimo al Lv. ${next}` : ''}</span>
      <button class="game-btn btn-red" data-action="respec" ${canResetTalents(game) ? '' : 'disabled'} title="Gratuito, fuori dalle Spedizioni">${buildUi.confirm === 'talents' ? 'Confermi? Azzera tutto' : 'Azzera Talenti'}</button>
    </div>
    ${specButtons(game, branches, active)}
    <div class="talent-columns">${branchHtml(game, tree, active)}</div>`;
}
