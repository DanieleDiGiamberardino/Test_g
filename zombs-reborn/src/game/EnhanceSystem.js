import { ENHANCE, AWAKENINGS, ITEM_SLOTS, getEnhanceCost } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';

export const createEnhanceState = () => Object.fromEntries(ITEM_SLOTS.map((s) => [s.id, 0]));

export function sanitizeEnhance(data) {
  const state = createEnhanceState();
  for (const slot of Object.keys(state)) {
    const lv = Math.floor(Number(data?.[slot]) || 0);
    state[slot] = Math.max(0, Math.min(ENHANCE.maxLevel, lv));
  }
  return state;
}

export function canEnhance(game, slot) {
  const level = game.enhance[slot];
  if (level === undefined || level >= ENHANCE.maxLevel) return false;
  const cost = getEnhanceCost(level);
  return game.gold >= cost.gold && game.fragments >= cost.fragments;
}

export function enhanceSlot(game, slot) {
  if (!canEnhance(game, slot)) return false;
  const cost = getEnhanceCost(game.enhance[slot]);
  game.gold -= cost.gold;
  game.fragments -= cost.fragments;
  game.enhance[slot] += 1;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  if (game.enhance[slot] % ENHANCE.awakeningEvery === 0) {
    addFloatingText(game, game.hero.x, game.hero.y - 46, `RISVEGLIO: ${AWAKENINGS[slot].desc}`, '#f59e0b', 2.4);
  }
  saveGame(game);
  game.emitHud();
  return true;
}
