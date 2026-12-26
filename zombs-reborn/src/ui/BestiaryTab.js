import { BESTIARY, BESTIARY_MASTERY, ENEMY_TYPES, MYTHIC_BOSS } from '../data/config.js';
import { getStars } from '../game/BonusSystem.js';
import { BEAST_SVGS } from './icons.js';
import { pct, scopeTag } from './dom.js';

const tintOf = (id) => {
  const def = ENEMY_TYPES[id] || MYTHIC_BOSS;
  return def.mapColor || def.accent;
};

export function bestiaryHtml(game) {
  const rows = BESTIARY.map((entry) => {
    const kills = game.bestiary[entry.id] || 0;
    const stars = getStars(entry, kills);
    const next = entry.tiers[stars];
    return `
      <li class="quest-row beast-row ${next ? '' : 'active'}">
        <span class="beast-badge" style="--tint:${tintOf(entry.id)}">${BEAST_SVGS[entry.id]}</span>
        <div><strong>${entry.name}</strong><span>${entry.desc} per stella</span></div>
        <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(entry.tiers.length - stars)}</span>
        <div class="bar-track wide"><div class="bar-fill quest" style="width:${next ? pct(kills, next) : '100%'}"></div></div>
        <small>${next ? `${kills}/${next} uccisioni` : `${kills} uccisioni • Maestria completa: ${BESTIARY_MASTERY.desc}`}</small>
      </li>`;
  }).join('');
  return `${scopeTag('hero')}<ul>${rows}</ul>`;
}
