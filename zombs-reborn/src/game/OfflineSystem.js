import { OFFLINE } from '../data/config.js';
import { gainXp } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

export function computeOfflineRewards(level, lastSavedAt, now = Date.now(), goldMult = 1) {
  const elapsed = Math.floor((now - Number(lastSavedAt || now)) / 1000);
  if (!(elapsed >= OFFLINE.minSeconds)) return null;
  const seconds = Math.min(elapsed, OFFLINE.capSeconds);
  const minutes = seconds / 60;
  return {
    seconds,
    capped: elapsed > OFFLINE.capSeconds,
    gold: Math.floor(minutes * OFFLINE.goldPerMin(level) * goldMult),
    xp: Math.floor(minutes * OFFLINE.xpPerMin(level)),
  };
}

// Accredita e salva subito: il riepilogo è solo informativo
export function applyOfflineRewards(game, lastSavedAt, now = Date.now()) {
  const { goldPct, afkGoldPct } = game.hero.stats;
  const rewards = computeOfflineRewards(game.hero.level, lastSavedAt, now, 1 + goldPct + afkGoldPct);
  if (!rewards) return;
  const prev = game.offlineSummary;
  game.gold += rewards.gold;
  // Il riepilogo mostra l'XP davvero accreditata, bonus compresi
  rewards.xp = gainXp(game, rewards.xp);
  // Se il riepilogo precedente è ancora aperto, somma
  game.offlineSummary = prev
    ? { ...rewards, seconds: prev.seconds + rewards.seconds, gold: prev.gold + rewards.gold, xp: prev.xp + rewards.xp }
    : rewards;
  saveGame(game);
  game.emitHud();
}
