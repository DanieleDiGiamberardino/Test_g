import { $, setHtml, show, pct } from './dom.js';
import { QUEST_CHAIN } from '../data/config.js';
import { getActiveQuest } from '../game/QuestSystem.js';

const rewardText = (r) => `${r.xp} XP • ${r.gold} Oro • 1 oggetto`;

export function renderQuestHud(game) {
  const q = getActiveQuest(game);
  const { index, progress } = game.quest;

  setHtml($('quest-tracker'), `${q.id}|${progress}`, () => `
    <span class="box-title">QUEST</span>
    <strong>${q.title}</strong>
    <span class="quest-desc">${q.desc}</span>
    <div class="bar-track"><div class="bar-fill quest" style="width:${pct(progress, q.count)}"></div></div>
    <span class="quest-count">${progress}/${q.count}</span>`);

  show($('quest-panel'), game.panel === 'quest');
  if (game.panel !== 'quest') return;

  setHtml($('quest-panel'), `${index}|${progress}`, () => {
    const list = QUEST_CHAIN.map((item, i) => {
      const state = i < index ? 'done' : i === index ? 'active' : 'locked';
      const count = i < index ? item.count : i === index ? progress : 0;
      return `
        <li class="quest-row ${state}">
          <div><strong>${i + 1}. ${item.title}</strong><span>${item.desc}</span></div>
          <span class="quest-count">${state === 'done' ? '✔' : `${count}/${item.count}`}</span>
          <small>${rewardText(item.rewards)}</small>
        </li>`;
    }).join('');
    const hunt = index >= QUEST_CHAIN.length
      ? `<li class="quest-row active"><div><strong>${q.title}</strong><span>${q.desc}</span></div><span class="quest-count">${progress}/${q.count}</span><small>${rewardText(q.rewards)}</small></li>`
      : '';
    return `
      <header><h2>DIARIO DELLE QUEST</h2><button class="close-btn" data-action="battle">✕</button></header>
      <ul>${list}${hunt}</ul>`;
  });
}
