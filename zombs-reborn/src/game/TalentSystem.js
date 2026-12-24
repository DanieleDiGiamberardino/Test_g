import { TALENT_BRANCHES, TALENT_NODES, getTalentResetCost } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

export function getSpentPoints(talents, branchId = null) {
  return Object.entries(talents).reduce(
    (sum, [id, rank]) => (!branchId || TALENT_NODES[id]?.branch === branchId ? sum + rank : sum),
    0,
  );
}

// Derivati dal livello: valgono subito anche sui salvataggi precedenti
export function getAvailablePoints(game) {
  return Math.max(0, game.hero.level - 1 - getSpentPoints(game.talents));
}

export function isUnlocked(game, nodeId) {
  const def = TALENT_NODES[nodeId];
  return getSpentPoints(game.talents, def.branch) >= def.requires;
}

export function canLearn(game, nodeId) {
  const def = TALENT_NODES[nodeId];
  return Boolean(def) && getAvailablePoints(game) > 0 && (game.talents[nodeId] || 0) < def.ranks && isUnlocked(game, nodeId);
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function learnTalent(game, nodeId) {
  if (!canLearn(game, nodeId)) return false;
  game.talents[nodeId] = (game.talents[nodeId] || 0) + 1;
  game.sound.playUpgrade();
  changed(game);
  return true;
}

export function canResetTalents(game) {
  return getSpentPoints(game.talents) > 0 && game.gold >= getTalentResetCost(game.hero.level);
}

export function resetTalents(game) {
  if (!canResetTalents(game)) return false;
  game.gold -= getTalentResetCost(game.hero.level);
  game.talents = {};
  game.hero.shield = 0;
  game.sound.playSell();
  changed(game);
  return true;
}

// Salvataggi alterati o talenti cambiati: si scarta ciò che non torna
export function sanitizeTalents(data, level) {
  const talents = {};
  for (const branch of TALENT_BRANCHES) {
    for (const n of branch.nodes) {
      const rank = Math.min(n.ranks, Math.floor(Number(data?.[n.id]) || 0));
      if (rank > 0) talents[n.id] = rank;
    }
  }
  return getSpentPoints(talents) > level - 1 ? {} : talents;
}
