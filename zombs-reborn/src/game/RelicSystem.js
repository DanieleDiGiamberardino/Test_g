import { RNG } from '../core/RNG.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

// Reliquie scelte dopo i boss
function rollDraft(game) {
  game.draftCount += 1;
  const rng = new RNG(game.worldSeed).fork(`relics_${game.draftCount}`);
  return game.prog.rollRelicDraft(3, rng);
}

export function openRelicDraft(game) {
  if (game.relicDraft || game.pendingDrafts <= 0) return;
  const choices = rollDraft(game);
  if (choices.length === 0) { game.pendingDrafts = 0; return; }
  game.relicDraft = choices;
  game.keys = {};
  game.emitHud();
}

export function onBossDefeated(game) {
  game.pendingDrafts += 1;
  game.bossKills += 1;
  if (game.bossKills === 1) openRelicDraft(game);
}

export function rerollRelicDraft(game) {
  if (!game.relicDraft || !game.prog.consumeReroll()) return;
  game.relicDraft = rollDraft(game);
  game.sound.playBuy();
  game.emitHud();
}

export function pickRelic(game, relicId) {
  if (!game.relicDraft?.some((r) => r.id === relicId) || !game.prog.addRelic(relicId)) return;
  game.relicDraft = null;
  game.pendingDrafts = Math.max(0, game.pendingDrafts - 1);
  refreshHeroStats(game);
  game.sound.playLevelUp();
  const tr = game.prog.lastUnlockedTransformations[0];
  if (tr) game.pushBanner('chapter', 'TRASFORMAZIONE ATTIVA', tr.name.toUpperCase(), tr.desc, '#f59e0b', 4200);
  saveGame(game);
  game.emitHud();
}

