// Tracker in alto a sinistra: al massimo una riga di Campagna e una di Taglia, con Riscatta inline
import { $, setHtml, show } from './dom.js';
import { UI_SVGS } from './icons.js';
import { BOUNTY_BY_ID, BOUNTY_RULES } from '../data/bounties.js';
import { currentMilestone, milestoneState } from '../game/MilestoneSystem.js';
import { isComplete, chestsReady, chestProgress } from '../game/BountySystem.js';
import { getObjectiveExit } from '../game/ObjectiveGuide.js';
import { rewardText } from './rewardText.js';
import { createTrackerState } from './questTrackerState.js';

const state = createTrackerState();

export function toggleQuestTracker() {
  state.toggle();
}

// La Taglia da mostrare: quella da riscattare, altrimenti la più avanzata
function pinnedBounty(game) {
  const ratio = (b) => b.progress / BOUNTY_BY_ID[b.id].goal;
  return [...game.bounties.active].sort((a, b) => ratio(b) - ratio(a))[0] || null;
}

const claim = (action, id) => `<button class="game-btn btn-green qt-claim" data-action="${action}" data-arg="${id}">Riscatta</button>`;

function campaignRow(game, open) {
  const stone = currentMilestone(game);
  if (!stone) return '<div class="qt-row"><span><small>CAMPAGNA</small>Completata</span></div>';
  const ready = milestoneState(game, stone.id) === 'claimable';
  const travel = !ready && getObjectiveExit(game)?.name;
  return `
    <div class="qt-row ${ready ? 'ready' : ''}">
      <span><small>CAMPAGNA</small>${stone.title}</span>
      ${ready ? claim('claimm', stone.id) : ''}
    </div>
    ${open ? `<p class="qt-desc">${stone.desc}<br><em>${rewardText(game, stone)}</em></p>` : ''}
    ${travel ? `<span class="qt-travel">➜ ${travel}</span>` : ''}`;
}

function bountyRow(game, open) {
  const entry = pinnedBounty(game);
  if (!entry) return '';
  const bounty = BOUNTY_BY_ID[entry.id];
  const ready = isComplete(entry);
  return `
    <div class="qt-row ${ready ? 'ready' : ''}">
      <span><small>TAGLIA</small>${bounty.title}</span>
      ${ready ? claim('claimb', entry.id) : `<b>${entry.progress}/${bounty.goal}</b>`}
    </div>
    ${open ? `<p class="qt-desc">${bounty.desc} • Forziere ${chestProgress(game)}/${BOUNTY_RULES.chestEvery}</p>` : ''}`;
}

export function renderQuestTracker(game) {
  const el = $('quest-tracker');
  show(el, !game.dungeon);
  if (game.dungeon) return;
  const open = state.isExpanded();
  const stone = currentMilestone(game);
  const entry = pinnedBounty(game);
  const chest = chestsReady(game);
  const sig = `${open}|${stone?.id}|${stone && milestoneState(game, stone.id)}|${entry?.id}|${entry?.progress}|${chest}|${chestProgress(game)}|${getObjectiveExit(game)?.id}`;
  setHtml(el, sig, () => `
    <button class="qt-head" data-action="qtoggle" aria-expanded="${open}" title="${open ? 'Comprimi' : 'Espandi'}">
      <span class="qt-title"><small>OBIETTIVI</small></span>
      <span class="qt-arrow">${UI_SVGS.chevron}</span>
    </button>
    ${campaignRow(game, open)}
    ${bountyRow(game, open)}
    ${chest ? '<button class="game-btn qt-journal" data-action="bounties">Forziere della Gilda pronto!</button>' : ''}
    ${open ? '<button class="game-btn qt-journal" data-action="quest">Apri Diario [J]</button>' : ''}`);
}
