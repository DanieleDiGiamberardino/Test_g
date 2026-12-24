import { getTalentResetCost, getClass } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

// Stato: { idRiga: idTalento }
export const getTalentRows = (game) => getClass(game.hero.classId).talents;
const rowById = (game, id) => getTalentRows(game).find((r) => r.id === id);

export const hasTalent = (game, id) => Object.values(game.talents).includes(id);

export function getPendingRows(game) {
  return getTalentRows(game).filter((r) => game.hero.level >= r.level && !game.talents[r.id]).length;
}

export function canLearn(game, rowId, talentId) {
  const row = rowById(game, rowId);
  return Boolean(row) && game.hero.level >= row.level && !game.talents[rowId] && row.options.some((o) => o.id === talentId);
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function learnTalent(game, rowId, talentId) {
  if (!canLearn(game, rowId, talentId)) return false;
  game.talents[rowId] = talentId;
  game.sound.playUpgrade();
  changed(game);
  return true;
}

export function canResetTalents(game) {
  return Object.keys(game.talents).length > 0 && game.gold >= getTalentResetCost(game.hero.level);
}

export function resetTalents(game) {
  if (!canResetTalents(game)) return false;
  game.gold -= getTalentResetCost(game.hero.level);
  game.talents = {};
  Object.assign(game.hero, { shield: 0, lastStand: 0, empowered: false, sweep: false });
  game.sound.playSell();
  changed(game);
  return true;
}

// Salvataggi alterati o di versioni precedenti: si scarta ciò che non torna
export function sanitizeTalents(data, level, classId) {
  const talents = {};
  for (const row of getClass(classId).talents) {
    const pick = data?.[row.id];
    if (level >= row.level && row.options.some((o) => o.id === pick)) talents[row.id] = pick;
  }
  return talents;
}
