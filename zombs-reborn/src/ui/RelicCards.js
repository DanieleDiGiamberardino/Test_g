import { RELIC_RARITIES, RELIC_TAGS } from '../data/config.js';
import { RELIC_SVGS } from './icons.js';

function relicCard(relic, index) {
  const rarity = RELIC_RARITIES[relic.rarity];
  const tags = relic.tags.map((t) => `<span class="tag" style="--tag:${RELIC_TAGS[t].color}">${RELIC_TAGS[t].label}</span>`).join('');
  return `
    <button class="relic-card rar-${relic.rarity}" style="--rar:${rarity.color}" data-action="pick" data-arg="${relic.id}">
      <span class="keycap">${index + 1}</span>
      <span class="relic-ico">${RELIC_SVGS[relic.id]}</span>
      <strong>${relic.name}</strong>
      <small>${rarity.label.toUpperCase()}</small>
      <p>${relic.desc}</p>
      <span class="relic-tags">${tags}</span>
    </button>`;
}

export function relicDraftHtml(draft, rerolls) {
  const reroll = rerolls > 0 ? `<button class="game-btn btn-gold" data-action="reroll">RILANCIA [R] (${rerolls})</button>` : '';
  return `<h2 class="relic-title">SCEGLI UN ARTEFATTO</h2><div class="relic-cards">${draft.map(relicCard).join('')}</div>${reroll}`;
}
