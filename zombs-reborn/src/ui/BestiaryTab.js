import { BESTIARY, BESTIARY_MASTERY } from '../data/config.js';
import { getStars } from '../game/BonusSystem.js';
import { pct } from './dom.js';

export function bestiaryHtml(game) {
  const rows = BESTIARY.map((entry) => {
    const kills = game.bestiary[entry.id] || 0;
    const stars = getStars(entry, kills);
    const next = entry.tiers[stars];
    return `
      <li class="quest-row ${next ? '' : 'active'}">
        <div><strong>${entry.name}</strong><span>${entry.desc} per stella</span></div>
        <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(entry.tiers.length - stars)}</span>
        <div class="bar-track wide"><div class="bar-fill quest" style="width:${next ? pct(kills, next) : '100%'}"></div></div>
        <small>${next ? `${kills}/${next} uccisioni` : `${kills} uccisioni • Maestria completa: ${BESTIARY_MASTERY.desc}`}</small>
      </li>`;
  }).join('');
  return `<ul>${rows}</ul>`;
}
