import { AFFIXES, REFORGE } from '../data/config.js';
import { rollAffix } from './LootSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

export function findOwnedItem(game, uid) {
  return Object.values(game.equipped).find((i) => i?.uid === uid) || game.inventory.find((i) => i.uid === uid) || null;
}

export function isReforgeable(item) {
  return Boolean(REFORGE.costs[item.rarity] && item.affixes.length);
}

export function getReforgeCost(item) {
  const base = REFORGE.costs[item.rarity];
  const mult = Math.pow(REFORGE.growth, item.reforge?.count || 0);
  return { gold: Math.round(base.gold * mult), fragments: Math.round(base.fragments * mult) };
}

export function canReforge(game, item, index) {
  if (!item || !isReforgeable(item) || !item.affixes[index]) return false;
  if (item.reforge && (item.reforge.pending || item.reforge.index !== index)) return false;
  const cost = getReforgeCost(item);
  return game.gold >= cost.gold && game.fragments >= cost.fragments;
}

function changed(game) {
  refreshHeroStats(game);
  saveGame(game);
  game.emitHud();
}

// Paga e propone un nuovo affisso: l'oggetto cambia solo con `resolveReforge`
export function startReforge(game, uid, index) {
  const item = findOwnedItem(game, uid);
  if (!canReforge(game, item, index)) return false;
  const cost = getReforgeCost(item);
  game.gold -= cost.gold;
  game.fragments -= cost.fragments;
  const taken = item.affixes.filter((_, i) => i !== index).map((a) => a.key);
  const pool = Object.keys(AFFIXES).filter((k) => !taken.includes(k));
  const pending = rollAffix(pool[Math.floor(Math.random() * pool.length)]);
  item.reforge = { index, count: (item.reforge?.count || 0) + 1, pending };
  game.sound.playUpgrade();
  changed(game);
  return true;
}

export function resolveReforge(game, uid, keepNew) {
  const item = findOwnedItem(game, uid);
  const pending = item?.reforge?.pending;
  if (!pending) return false;
  if (keepNew) item.affixes = item.affixes.map((a, i) => (i === item.reforge.index ? pending : a));
  item.reforge = { ...item.reforge, pending: null };
  game.sound.playPlace();
  changed(game);
  return true;
}

export function sanitizeReforge(data, item) {
  const index = Math.floor(Number(data?.index));
  if (!data || !item.affixes[index]) return null;
  const pending = AFFIXES[data.pending?.key] && Number.isFinite(data.pending.value) ? data.pending : null;
  return { index, count: Math.max(1, Math.floor(Number(data.count) || 1)), pending };
}
