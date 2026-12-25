import { HYBRID_MIN_POINTS, getTalentPointsForLevel, getClass } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { syncLoadout } from './LoadoutRules.js';
import {
  createTalentState, spentIn, gateMet, hasParent, canRefundNode, refundedState, sanitizeTree, resolveEffect,
} from './TalentRules.js';

export { createTalentState, isTreeStateValid, canRefundNode, pointsBelow, describe } from './TalentRules.js';

export const getTalentTree = (game) => getClass(game.hero.classId).talents;
export const getTalentPoints = getTalentPointsForLevel;
export const getSpentPoints = (game) => spentIn(game.talents);
export const getFreePoints = (game) => Math.max(0, getTalentPoints(game.hero.level) - getSpentPoints(game));
export const getRank = (game, id) => game.talents.ranks[id] || 0;

// Effetti risolti per stato e classe: lo stato si sostituisce a ogni modifica, mai in place
const cache = new WeakMap();

function collect(tree, state) {
  const byKind = {};
  for (const node of tree.nodes) {
    const rank = state.ranks[node.id];
    if (!rank) continue;
    const source = node.choices ? node.choices[state.choices[node.id]] : node;
    source?.effects.forEach((effect, i) => {
      (byKind[effect.kind] ||= []).push({ ...resolveEffect(effect, rank), key: `${node.id}:${i}`, name: source.name });
    });
  }
  return byKind;
}

const NONE = [];
export function talentsOf(game, kind) {
  const tree = getTalentTree(game);
  let entry = cache.get(game.talents);
  if (!entry || entry.tree !== tree) cache.set(game.talents, entry = { tree, byKind: collect(tree, game.talents) });
  return entry.byKind[kind] || NONE;
}
// Effetto attivo che modifica quell'abilità
export const skillTalent = (game, kind, skillId) => talentsOf(game, kind).find((t) => t.skill === skillId);

// 'maxed' | 'partial' | 'available' | 'locked'. `partial` si può ancora alzare se `canLearn`
export function getNodeState(game, id) {
  const node = getTalentTree(game).byId[id];
  if (!node) return 'locked';
  const rank = getRank(game, id);
  if (rank >= node.max) return 'maxed';
  if (rank > 0) return 'partial';
  return canLearn(game, id) ? 'available' : 'locked';
}

export function canLearn(game, id) {
  const tree = getTalentTree(game);
  const node = tree.byId[id];
  return Boolean(node) && getRank(game, id) < node.max && getFreePoints(game) > 0 && gateMet(tree, game.talents, node) && hasParent(game.talents, node);
}

export function getBranchPoints(game) {
  const { branches } = getTalentTree(game);
  return branches.map((b) => ({ ...b, points: b.ids.reduce((s, id) => s + getRank(game, id), 0) }));
}

export function getBuildName(game) {
  const { name } = getClass(game.hero.classId);
  const [main, second] = getBranchPoints(game).filter((b) => b.points > 0).sort((a, b) => b.points - a.points);
  if (!main) return `${name} — nessuna specializzazione`;
  return second?.points >= HYBRID_MIN_POINTS ? `${name} — ${main.name} (Splash ${second.name})` : `${name} — ${main.name}`;
}

function changed(game, state) {
  game.talents = state;
  // I proc del talento tolto non devono restare accesi
  clearBuffs(game);
  game.hero.procCd = {};
  game.hero.counters = {};
  // Le Evolute non più sbloccate lasciano il posto a una Base libera
  syncLoadout(game);
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

// Un punto in un nodo; `side` ('a' | 'b') vale per la Scelta, che si può cambiare senza spendere altro
export function learnTalent(game, id, side) {
  const node = getTalentTree(game).byId[id];
  if (!node || (node.choices && !node.choices[side])) return false;
  const { ranks, choices } = game.talents;
  const swap = node.choices && ranks[id] >= 1;
  if (swap ? choices[id] === side : !canLearn(game, id)) return false;
  game.sound.playUpgrade();
  changed(game, {
    ranks: swap ? { ...ranks } : { ...ranks, [id]: (ranks[id] || 0) + 1 },
    choices: node.choices ? { ...choices, [id]: side } : { ...choices },
  });
  return true;
}

export const canRefund = (game, id) => !game.dungeon && canRefundNode(getTalentTree(game), game.talents, id);

export function refundTalent(game, id) {
  if (!canRefund(game, id)) return false;
  game.sound.playPlace();
  changed(game, refundedState(game.talents, id));
  return true;
}

// Gratuito, ma non durante una Spedizione
export const canResetTalents = (game) => !game.dungeon && getSpentPoints(game) > 0;

export function resetTalents(game) {
  if (!canResetTalents(game)) return false;
  Object.assign(game.hero, { shield: 0, shieldTime: 0, empowered: 0, sweep: false });
  game.sound.playSell();
  changed(game, createTalentState());
  return true;
}

export const sanitizeTalents = (data, level, classId) => sanitizeTree(getClass(classId).talents, data, level);
