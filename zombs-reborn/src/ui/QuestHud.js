import { $, setHtml, show } from './dom.js';
import { MILESTONES } from '../data/milestones.js';
import { milestoneState } from '../game/MilestoneSystem.js';
import { bestiaryHtml } from './BestiaryTab.js';
import { bountiesHtml, bountySig } from './BountyList.js';
import { rewardText } from './rewardText.js';
import { renderQuestTracker } from './QuestTracker.js';

const TABS = [{ id: 'campaign', label: 'Campagna' }, { id: 'bounties', label: 'Taglie' }, { id: 'bestiary', label: 'Bestiario' }];
let activeTab = 'campaign';

export function selectQuestTab(id) {
  if (TABS.some((t) => t.id === id)) activeTab = id;
}

function campaignHtml(game) {
  const rows = MILESTONES.map((m, i) => {
    const state = milestoneState(game, m.id);
    const look = { claimed: 'done', claimable: 'active', open: '' }[state];
    const side = state === 'claimable'
      ? `<button class="game-btn btn-green" data-action="claimm" data-arg="${m.id}">RISCATTA</button>`
      : `<span class="quest-count">${state === 'claimed' ? '✔' : '◇'}</span>`;
    return `
      <li class="quest-row ${look}">
        <div><strong>${i + 1}. ${m.title}</strong><span>${m.desc}</span></div>
        ${side}
        <small>${rewardText(game, m)}</small>
      </li>`;
  }).join('');
  return `<ul>${rows}</ul>`;
}

export function renderQuestHud(game) {
  renderQuestTracker(game);

  show($('quest-panel'), game.panel === 'quest');
  if (game.panel !== 'quest') return;

  const sig = `${activeTab}|${JSON.stringify([game.milestones, game.bestiary])}|${bountySig(game)}`;
  // Scorre l'elenco: un ridisegno (un'uccisione, un premio) non lo riporta in cima
  const el = $('quest-panel');
  const scroll = el.dataset.tab === activeTab ? el.querySelector('ul')?.scrollTop || 0 : 0;
  const redrawn = setHtml(el, sig, () => {
    const tabs = TABS.map((t) => `<button class="role-tab ${t.id === activeTab ? 'active' : ''}" data-action="qtab" data-arg="${t.id}">${t.label}</button>`).join('');
    const body = { campaign: campaignHtml, bounties: bountiesHtml, bestiary: bestiaryHtml }[activeTab](game);
    return `
      <header><h2>DIARIO</h2><span>Sigilli della Gilda: ${game.camp.sigils}</span><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>${body}`;
  });
  el.dataset.tab = activeTab;
  if (redrawn && scroll) el.querySelector('ul').scrollTop = scroll;
}
