import { TALENT_POINTS, HYBRID_MIN_POINTS, getClass } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

// Stato: { idNodo: true }
export const getTalentTree = (game) => getClass(game.hero.classId).talents;

export const hasTalent = (game, id) => Boolean(game.talents[id]);
// Nodi appresi con quella meccanica
export const talentsOf = (game, kind) => getTalentTree(game).nodes.filter((n) => n.kind === kind && game.talents[n.id]);
// Nodo appreso che modifica l'abilità di quello slot
export const slotTalent = (game, kind, slot) => talentsOf(game, kind).find((n) => n.slot === slot);

export const getTalentPoints = (level) => Math.min(TALENT_POINTS.max, Math.floor(level / TALENT_POINTS.everyLevels));
export const getSpentPoints = (game) => Object.keys(game.talents).length;
export const getFreePoints = (game) => Math.max(0, getTalentPoints(game.hero.level) - getSpentPoints(game));

const linked = (talents, node) => !node.parents.length || node.parents.some((p) => talents[p]);

// 'learned' | 'available' | 'locked'
export function getNodeState(game, id) {
  const node = getTalentTree(game).byId[id];
  if (!node) return 'locked';
  if (game.talents[id]) return 'learned';
  return linked(game.talents, node) && getFreePoints(game) > 0 ? 'available' : 'locked';
}

export const canLearn = (game, id) => getNodeState(game, id) === 'available';

export function getBranchPoints(game) {
  const { branches } = getTalentTree(game);
  return branches.map((b) => ({ ...b, points: b.ids.filter((id) => game.talents[id]).length }));
}

// Nome del profilo: un ramo, due ("Ibrido") o nessuno
export function getBuildName(game) {
  const { name } = getClass(game.hero.classId);
  const ranked = getBranchPoints(game).filter((b) => b.points > 0).sort((a, b) => b.points - a.points);
  const hybrid = ranked.filter((b) => b.points >= HYBRID_MIN_POINTS);
  if (hybrid.length >= 2) return `${name} — Ibrido (${hybrid[0].name} / ${hybrid[1].name})`;
  return `${name} — ${ranked[0]?.name || 'nessuna specializzazione'}`;
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

export function learnTalent(game, id) {
  if (!canLearn(game, id)) return false;
  game.talents[id] = true;
  game.sound.playUpgrade();
  changed(game);
  return true;
}

// Gratuito, ma non durante una Spedizione
export const canResetTalents = (game) => !game.dungeon && getSpentPoints(game) > 0;

export function resetTalents(game) {
  if (!canResetTalents(game)) return false;
  game.talents = {};
  Object.assign(game.hero, { shield: 0, shieldTime: 0, lastStand: 0, empowered: 0, sweep: false, haste: 0, hasteTime: 0, guard: 0, guardTime: 0, counters: {} });
  game.sound.playSell();
  changed(game);
  return true;
}

// Salvataggi alterati o di versioni precedenti: resta solo ciò che è raggiungibile e pagato
export function sanitizeTalents(data, level, classId) {
  const talents = {};
  let points = getTalentPoints(level);
  // I genitori precedono sempre i figli nell'elenco
  for (const node of getClass(classId).talents.nodes) {
    if (points <= 0 || data?.[node.id] !== true || !linked(talents, node)) continue;
    talents[node.id] = true;
    points -= 1;
  }
  return talents;
}
