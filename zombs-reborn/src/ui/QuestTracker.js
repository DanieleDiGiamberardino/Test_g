import { $, setHtml, show, pct } from './dom.js';
import { UI_SVGS } from './icons.js';
import { getQuestGuide } from '../game/QuestGuide.js';
import { createTrackerState } from './questTrackerState.js';

const state = createTrackerState();

export function toggleQuestTracker() {
  state.toggle();
}

function detailsHtml(guide) {
  const objectives = guide.objectives.map((o) => `
    <li class="${o.done ? 'done' : ''}"><span>${o.done ? '✔' : '◆'} ${o.label}</span><b>${o.current}/${o.total}</b></li>`).join('');
  const places = guide.places.map((p) => `
    <li><strong>${p.zone}</strong> <span>Lv. ${p.levels}</span><small>${p.areas}</small></li>`).join('');
  return `
    <p class="qt-desc">${guide.desc}</p>
    <h4>OBIETTIVI</h4><ul class="qt-objectives">${objectives}</ul>
    ${places ? `<h4>DOVE ANDARE</h4><ul class="qt-places">${places}</ul>` : ''}
    <h4>RICOMPENSE</h4>
    <div class="qt-rewards">
      <span class="xp">+${guide.rewards.xp} XP</span>
      <span class="gold">+${guide.rewards.gold} Oro</span>
      <span style="color:${guide.rewards.color}">${guide.rewards.item}</span>
    </div>
    <button class="game-btn qt-journal" data-action="quest">Apri Diario [J]</button>`;
}

export function renderQuestTracker(game) {
  const el = $('quest-tracker');
  show(el, !game.dungeon);
  if (game.dungeon) return;
  const guide = getQuestGuide(game);
  const open = state.isExpanded();
  const sig = `${open}|${guide.id}|${guide.progress}|${guide.travel}|${guide.objectives.map((o) => o.current)}|${guide.places.map((p) => p.areas)}`;
  const scroll = el.querySelector('.qt-body')?.scrollTop || 0;
  setHtml(el, sig, () => `
    <button class="qt-head" data-action="qtoggle" aria-expanded="${open}" title="${open ? 'Comprimi' : 'Espandi'}">
      <span class="qt-title"><small>QUEST</small><strong>${guide.title}</strong></span>
      <span class="qt-arrow">${UI_SVGS.chevron}</span>
    </button>
    <div class="qt-progress">
      <div class="bar-track"><div class="bar-fill quest" style="width:${pct(guide.progress, guide.count)}"></div></div>
      <b>${guide.progress}/${guide.count}</b>
    </div>
    ${guide.travel ? `<span class="qt-travel">➜ ${guide.travel}</span>` : ''}
    ${open ? `<div class="qt-body">${detailsHtml(guide)}</div>` : ''}`);
  const body = el.querySelector('.qt-body');
  if (body && scroll) body.scrollTop = scroll;
}
