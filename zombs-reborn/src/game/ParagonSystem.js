import {
  MAX_HERO_LEVEL, PARAGON_UNLOCK_LEVEL, PARAGON_SHARE, PARAGON_NODES, getXpForLevel, getParagonXp, getParagonResetCost,
} from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

export function getXpNeeded(game) {
  return game.hero.level < MAX_HERO_LEVEL ? getXpForLevel(game.hero.level) : getParagonXp(game.paragon.level);
}

// Barra mostrata nell'HUD: livelli fino al massimo, poi Paragon
export function getXpProgress(game) {
  const xp = game.hero.level < MAX_HERO_LEVEL ? game.hero.xp : Math.floor(game.paragon.xp);
  return { xp, needed: getXpNeeded(game) };
}

// Quota Paragon di un guadagno, rapportata al Lv. 30: senza, al salire della curva darebbe centinaia di Stelle
export function paragonShare(level, amount) {
  if (level < PARAGON_UNLOCK_LEVEL) return 0;
  const share = level >= MAX_HERO_LEVEL ? 1 : PARAGON_SHARE;
  return amount * share * getXpForLevel(PARAGON_UNLOCK_LEVEL) / getXpForLevel(Math.min(level, MAX_HERO_LEVEL));
}

// Accredita l'XP e consuma le due barre. Nessun altro effetto collaterale.
export function applyXp(hero, paragon, gained = 0) {
  let levels = 0;
  let stars = 0;
  paragon.xp += paragonShare(hero.level, gained);
  hero.xp += gained;
  while (hero.level < MAX_HERO_LEVEL && hero.xp >= getXpForLevel(hero.level)) {
    hero.xp -= getXpForLevel(hero.level);
    hero.level += 1;
    levels += 1;
  }
  if (hero.level >= MAX_HERO_LEVEL) hero.xp = 0;
  while (paragon.xp >= getParagonXp(paragon.level)) {
    paragon.xp -= getParagonXp(paragon.level);
    paragon.level += 1;
    stars += 1;
  }
  return { levels, stars };
}

const getSpent = (ranks) => Object.values(ranks).reduce((s, r) => s + r, 0);

export function getStarPoints(game) {
  return Math.max(0, game.paragon.level - getSpent(game.paragon.ranks));
}

export function canLearnStar(game, id) {
  const def = PARAGON_NODES.find((n) => n.id === id);
  return Boolean(def) && getStarPoints(game) > 0 && (game.paragon.ranks[id] || 0) < def.maxRank;
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function learnStar(game, id) {
  if (!canLearnStar(game, id)) return false;
  game.paragon.ranks[id] = (game.paragon.ranks[id] || 0) + 1;
  game.sound.playUpgrade();
  changed(game);
  return true;
}

export function canResetStars(game) {
  return getSpent(game.paragon.ranks) > 0 && game.gold >= getParagonResetCost(game.paragon.level);
}

export function resetStars(game) {
  if (!canResetStars(game)) return false;
  game.gold -= getParagonResetCost(game.paragon.level);
  game.paragon.ranks = {};
  game.sound.playSell();
  changed(game);
  return true;
}

export function sanitizeParagon(data) {
  const level = Math.max(0, Math.floor(Number(data?.level) || 0));
  const ranks = {};
  for (const n of PARAGON_NODES) {
    const rank = Math.min(n.maxRank, Math.floor(Number(data?.ranks?.[n.id]) || 0));
    if (rank > 0) ranks[n.id] = rank;
  }
  const xp = Math.max(0, Number(data?.xp) || 0);
  return { level, ranks: getSpent(ranks) > level ? {} : ranks, xp };
}
