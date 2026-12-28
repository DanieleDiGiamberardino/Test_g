// Tracker in alto a sinistra: al massimo una riga di Campagna e una di Taglia, con Riscatta inline
import { $, setHtml, setText, show } from './dom.js';
import { UI_SVGS } from './icons.js';
import { BOUNTY_BY_ID, BOUNTY_RULES } from '../data/bounties.js';
import { currentMilestone, milestoneState } from '../game/MilestoneSystem.js';
import { isComplete, chestsReady, chestProgress } from '../game/BountySystem.js';
import { pinnedBounty, bountyHint } from '../game/BountyGuide.js';
import { ZONE_EVENTS } from '../data/zoneEvents.js';
import { campaignGuide, guideLine, guideNotes } from '../game/CampaignGuide.js';
import { rewardText } from './rewardText.js';
import { createTrackerState } from './questTrackerState.js';

const state = createTrackerState();

export function toggleQuestTracker() {
  state.toggle();
}

const clock = (seconds) => `${Math.floor(Math.ceil(seconds) / 60)}:${String(Math.ceil(seconds) % 60).padStart(2, '0')}`;

const claim = (action, id) => `<button class="game-btn btn-green qt-claim" data-action="${action}" data-arg="${id}">Riscatta</button>`;

function campaignRow(game, open, guide) {
  const stone = currentMilestone(game);
  if (!stone) return '<div class="qt-row"><span><small>CAMPAGNA</small>Completata</span></div>';
  const ready = milestoneState(game, stone.id) === 'claimable';
  return `
    <div class="qt-row ${ready ? 'ready' : ''}">
      <span><small>CAMPAGNA</small>${stone.title}</span>
      ${ready ? claim('claimm', stone.id) : ''}
    </div>
    ${open ? `<p class="qt-desc">${stone.desc}<br><em>${rewardText(game, stone)}</em></p>` : ''}
    ${guide ? `<span class="qt-travel qt-goal">${guideLine(guide)}</span>${guideNotes(guide).map((n) => `<small class="qt-note">${n}</small>`).join('')}` : ''}`;
}

// Il tempo si aggiorna a parte (`#qt-event-time`), senza ridisegnare la riga ogni secondo
function eventRow(ev, open) {
  const def = ZONE_EVENTS[ev.type];
  const active = ev.state === 'active';
  return `
    <div class="qt-row qt-event ${active ? 'active' : ''}">
      <span><small>EVENTO ${active ? 'IN CORSO' : ''}</small>${def.name}</span>
      <b><i id="qt-event-time"></i>${active ? ` • ${ev.progress}/${ev.goal}${def.unit}` : ''}</b>
    </div>
    <span class="qt-travel">➜ ${ev.spot.name}${active ? '' : ' [E]'}</span>
    ${open || active ? `<p class="qt-desc">${def.goal}</p>` : ''}`;
}

function bountyRow(game, open, hint) {
  const entry = pinnedBounty(game);
  if (!entry) return '';
  const bounty = BOUNTY_BY_ID[entry.id];
  const ready = isComplete(entry);
  return `
    <div class="qt-row ${ready ? 'ready' : ''}">
      <span><small>TAGLIA</small>${bounty.title}</span>
      ${ready ? claim('claimb', entry.id) : `<b>${Math.min(entry.progress, bounty.goal)}/${bounty.goal}</b>`}
    </div>
    ${hint ? `<span class="qt-travel qt-hint">${hint.label}</span>` : ''}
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
  const hint = bountyHint(game);
  const guide = campaignGuide(game);
  const ev = game.zoneEvent;
  const sig = `${open}|${stone?.id}|${stone && milestoneState(game, stone.id)}|${entry?.id}|${entry?.progress}|${chest}|${chestProgress(game)}|${guide && [guideLine(guide), guideNotes(guide)]}|${hint?.label}|${ev && [ev.spot.id, ev.state, ev.progress]}`;
  setHtml(el, sig, () => `
    <button class="qt-head" data-action="qtoggle" aria-expanded="${open}" title="${open ? 'Comprimi' : 'Espandi'}">
      <span class="qt-title"><small>OBIETTIVI</small></span>
      <span class="qt-arrow">${UI_SVGS.chevron}</span>
    </button>
    ${ev ? eventRow(ev, open) : ''}
    ${campaignRow(game, open, guide)}
    ${bountyRow(game, open, hint)}
    ${chest ? '<button class="game-btn qt-journal" data-action="bounties">Forziere della Gilda pronto!</button>' : ''}
    ${open ? '<button class="game-btn qt-journal" data-action="quest">Apri Diario [J]</button>' : ''}`);
  if (ev) setText($('qt-event-time'), clock(ev.time));
}
