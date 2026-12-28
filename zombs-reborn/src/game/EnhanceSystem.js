import { ENHANCE, AWAKENINGS, GEAR_SLOTS, enhanceCap, getEnhanceCost } from '../data/config.js';
import { refreshHeroStats, computeHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';

export const createEnhanceState = () => Object.fromEntries(GEAR_SLOTS.map((s) => [s.id, 0]));

export function sanitizeEnhance(data) {
  const state = createEnhanceState();
  for (const slot of Object.keys(state)) {
    const lv = Math.floor(Number(data?.[slot]) || 0);
    state[slot] = Math.max(0, Math.min(ENHANCE.maxLevel, lv));
  }
  return state;
}

// Stat dell'eroe prima e dopo il prossimo livello, senza toccare la partita
export function previewEnhance(game, slot) {
  const level = game.enhance[slot];
  if (level === undefined || level >= ENHANCE.maxLevel) return null;
  const enhance = { ...game.enhance, [slot]: level + 1 };
  return { before: computeHeroStats(game), after: computeHeroStats({ ...game, enhance }) };
}

export function canEnhance(game, slot) {
  const level = game.enhance[slot];
  if (level === undefined || level >= enhanceCap(game.hero.level)) return false;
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
