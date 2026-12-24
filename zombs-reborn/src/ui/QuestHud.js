import { $, setHtml, show, pct } from './dom.js';
import { QUEST_CHAIN } from '../data/config.js';
import { getActiveQuest, getQuestDetail, getQuestExit } from '../game/QuestSystem.js';
import { bestiaryHtml } from './BestiaryTab.js';

const TABS = [{ id: 'quest', label: 'Diario' }, { id: 'bestiary', label: 'Bestiario' }];
let activeTab = 'quest';

export function selectQuestTab(id) {
  if (TABS.some((t) => t.id === id)) activeTab = id;
}

const rewardText = (r) => `${r.xp} XP • ${r.gold} Oro • 1 oggetto`;

export function renderQuestHud(game) {
  const q = getActiveQuest(game);
  const { index, progress } = game.quest;

  show($('quest-tracker'), !game.dungeon);
  const detail = getQuestDetail(game);
  const exit = getQuestExit(game);
  setHtml($('quest-tracker'), `${q.id}|${progress}|${detail}|${exit?.id}`, () => `
    <span class="box-title">QUEST</span>
    <strong>${q.title}</strong>
    <span class="quest-desc">${detail}</span>
    ${exit ? `<span class="quest-desc">➜ ${exit.name}</span>` : ''}
    <div class="bar-track"><div class="bar-fill quest" style="width:${pct(progress, q.count)}"></div></div>
    <span class="quest-count">${progress}/${q.count}</span>`);

  show($('quest-panel'), game.panel === 'quest');
  if (game.panel !== 'quest') return;

  const sig = `${activeTab}|${index}|${progress}|${detail}|${JSON.stringify(game.bestiary)}`;
  setHtml($('quest-panel'), sig, () => {
    const tabs = TABS.map((t) => `<button class="role-tab ${t.id === activeTab ? 'active' : ''}" data-action="qtab" data-arg="${t.id}">${t.label}</button>`).join('');
    const head = `
      <header><h2>DIARIO DELLE QUEST</h2><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>`;
    if (activeTab === 'bestiary') return `${head}${bestiaryHtml(game)}`;
    const list = QUEST_CHAIN.map((item, i) => {
      const state = i < index ? 'done' : i === index ? 'active' : 'locked';
      const count = i < index ? item.count : i === index ? progress : 0;
      return `
        <li class="quest-row ${state}">
          <div><strong>${i + 1}. ${item.title}</strong><span>${i === index ? detail : item.desc}</span></div>
          <span class="quest-count">${state === 'done' ? '✔' : `${count}/${item.count}`}</span>
          <small>${rewardText(item.rewards)}</small>
        </li>`;
    }).join('');
    const hunt = index >= QUEST_CHAIN.length
      ? `<li class="quest-row active"><div><strong>${q.title}</strong><span>${q.desc}</span></div><span class="quest-count">${progress}/${q.count}</span><small>${rewardText(q.rewards)}</small></li>`
      : '';
    return `${head}<ul>${list}${hunt}</ul>`;
  });
}
