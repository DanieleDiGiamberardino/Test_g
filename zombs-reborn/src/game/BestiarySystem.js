import { BESTIARY, BESTIARY_MASTERY } from '../data/config.js';
import { getStars } from './BonusSystem.js';
import { refreshHeroStats } from './HeroSystem.js';

export function registerKill(game, type) {
  const entry = BESTIARY.find((e) => e.id === type);
  if (!entry) return;
  const before = getStars(entry, game.bestiary[type] || 0);
  game.bestiary[type] = (game.bestiary[type] || 0) + 1;
  const stars = getStars(entry, game.bestiary[type]);
  if (stars === before) return;
  refreshHeroStats(game);
  const mastery = stars === entry.tiers.length ? ` e ${BESTIARY_MASTERY.desc}` : '';
  game.pushToast(`MAESTRIA ${entry.name} ${'★'.repeat(stars)}`, `${entry.desc}${mastery}`);
  game.sound.playUpgrade();
}

// I salvataggi precedenti contano solo i boss: valgono per il Re
export function sanitizeBestiary(data, bossKills = 0) {
  const counts = {};
  for (const { id } of BESTIARY) {
    const saved = data ? data[id] : id === 'ratkin_king' ? bossKills : 0;
    const value = Math.floor(Number(saved) || 0);
    if (value > 0) counts[id] = value;
  }
  return counts;
}
