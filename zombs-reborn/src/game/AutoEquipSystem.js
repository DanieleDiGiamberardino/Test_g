import { INVENTORY_SIZE } from '../data/config.js';
import { cpWith } from './ItemScore.js';
import { getSetCounts } from './BonusSystem.js';
import { meetsLevel } from './StashSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';

// La Reliquia non è mai toccata
const ARMOR_SLOTS = ['helm', 'armor', 'pants', 'boots'];
const EXTRA_SLOTS = ['weapon', 'ring'];

// Soglie Set accese adesso: { setId: 2 | 4 }
function activeThresholds(equipped) {
  return Object.fromEntries(Object.entries(getSetCounts(equipped))
    .filter(([, count]) => count >= 2)
    .map(([id, count]) => [id, count >= 4 ? 4 : 2]));
}

const keepsSets = (equipped, thresholds) => {
  const counts = getSetCounts(equipped);
  return Object.entries(thresholds).every(([id, n]) => (counts[id] || 0) >= n);
};

const wearable = (game, slot) => game.inventory.filter((i) => i.slot === slot && meetsLevel(game, i));

// Il migliore della lista nello slot; a parità vince il primo (l'attuale)
function bestFor(game, equipped, slot, items) {
  let best = items[0] ?? null;
  let bestCp = -Infinity;
  for (const item of items) {
    const cp = cpWith(game, { ...equipped, [slot]: item });
    if (cp > bestCp) { best = item; bestCp = cp; }
  }
  return best;
}

// Al massimo: attuale, migliore in assoluto, migliore per ogni Set acceso
function armorOptions(game, slot, setIds) {
  const current = game.equipped[slot];
  const pool = [...(current ? [current] : []), ...wearable(game, slot)];
  const options = new Set([current, bestFor(game, game.equipped, slot, pool)]);
  for (const id of setIds) {
    const pieces = pool.filter((i) => i.setId === id);
    if (pieces.length) options.add(bestFor(game, game.equipped, slot, pieces));
  }
  return [...options];
}

export function planAutoEquip(game, { preserveSets = true } = {}) {
  const thresholds = activeThresholds(game.equipped);
  const setIds = Object.keys(thresholds);
  const cpBefore = cpWith(game, game.equipped);
  let equipped = game.equipped;
  let cpAfter = cpBefore;

  // Tutte le combinazioni d'armatura insieme: si possono scambiare due pezzi senza rompere un Set
  const combos = ARMOR_SLOTS.reduce(
    (list, slot) => list.flatMap((base) => armorOptions(game, slot, setIds).map((item) => ({ ...base, [slot]: item }))),
    [game.equipped],
  );
  for (const combo of combos) {
    if (preserveSets && !keepsSets(combo, thresholds)) continue;
    const cp = cpWith(game, combo);
    if (cp > cpAfter) { equipped = combo; cpAfter = cp; }
  }

  for (const slot of EXTRA_SLOTS) {
    for (const item of wearable(game, slot)) {
      const next = { ...equipped, [slot]: item };
      if (preserveSets && !keepsSets(next, thresholds)) continue;
      const cp = cpWith(game, next);
      if (cp > cpAfter) { equipped = next; cpAfter = cp; }
    }
  }

  const changes = [...ARMOR_SLOTS, ...EXTRA_SLOTS]
    .filter((slot) => equipped[slot] !== game.equipped[slot])
    .map((slot) => ({ slot, from: game.equipped[slot], to: equipped[slot] }));
  return { changes, cpBefore, cpAfter };
}

function commit(game) {
  game.batch = null;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  saveGame(game);
  game.emitHud();
}

export function applyAutoEquip(game) {
  const { changes, cpBefore, cpAfter } = planAutoEquip(game, { preserveSets: game.autoEquipKeepSets });
  if (!changes.length) return false;
  for (const { slot, from, to } of changes) {
    const at = game.inventory.indexOf(to);
    if (from) game.inventory[at] = from;
    else game.inventory.splice(at, 1);
    game.equipped[slot] = to;
  }
  game.lastAutoEquipUndo = {
    cpBefore, cpAfter,
    changes: changes.map(({ slot, from, to }) => ({ slot, fromUid: from?.uid ?? null, toUid: to.uid })),
  };
  commit(game);
  return true;
}

// Il loot a zaino pieno può vendere un pezzo da solo: si controlla che ci sia ancora tutto
export function canUndoAutoEquip(game) {
  const undo = game.lastAutoEquipUndo;
  if (!undo) return false;
  const freed = undo.changes.filter((c) => c.fromUid === null).length;
  if (game.inventory.length + freed > INVENTORY_SIZE) return false;
  return undo.changes.every(({ slot, fromUid, toUid }) => game.equipped[slot]?.uid === toUid
    && (fromUid === null || game.inventory.some((i) => i.uid === fromUid && i.slot === slot)));
}

export function undoAutoEquip(game) {
  if (!canUndoAutoEquip(game)) return false;
  for (const { slot, fromUid } of game.lastAutoEquipUndo.changes) {
    const current = game.equipped[slot];
    if (fromUid === null) {
      game.equipped[slot] = null;
      game.inventory.push(current);
      continue;
    }
    const at = game.inventory.findIndex((i) => i.uid === fromUid);
    game.equipped[slot] = game.inventory[at];
    game.inventory[at] = current;
  }
  game.lastAutoEquipUndo = null;
  commit(game);
  return true;
}

export function toggleKeepSets(game) {
  game.autoEquipKeepSets = !game.autoEquipKeepSets;
  saveGame(game);
  game.emitHud();
}
