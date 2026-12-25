import { cpWith } from './ItemScore.js';
import { meetsLevel } from './StashSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { formatNumber } from '../core/format.js';

// La Reliquia non è mai toccata
const ARMOR_SLOTS = ['helm', 'armor', 'pants', 'boots'];
const EXTRA_SLOTS = ['weapon', 'ring'];
const TOAST_MS = 2000;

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

const poolFor = (game, equipped, slot) => [...(equipped[slot] ? [equipped[slot]] : []), ...wearable(game, slot)];

// Un bonus Set richiede pezzi su almeno due slot: solo quei Set meritano un candidato a parte
function pairableSets(pools) {
  const slotsBySet = new Map();
  pools.forEach((pool, at) => {
    for (const { setId } of pool) {
      if (setId) slotsBySet.set(setId, (slotsBySet.get(setId) || new Set()).add(at));
    }
  });
  return [...slotsBySet].filter(([, slots]) => slots.size >= 2).map(([id]) => id);
}

// Tutte le combinazioni d'armatura: attuale, migliore da solo e migliore di ogni Set, per slot.
// Così entrano anche i pezzi di Set che valgono soltanto in coppia
function bestArmor(game, equipped) {
  const pools = ARMOR_SLOTS.map((slot) => poolFor(game, equipped, slot));
  const setIds = pairableSets(pools);
  let combos = [equipped];
  ARMOR_SLOTS.forEach((slot, at) => {
    const options = new Set([equipped[slot], bestFor(game, equipped, slot, pools[at])]);
    for (const id of setIds) {
      const pieces = pools[at].filter((i) => i.setId === id);
      if (pieces.length) options.add(bestFor(game, equipped, slot, pieces));
    }
    combos = combos.flatMap((base) => [...options].map((item) => ({ ...base, [slot]: item })));
  });

  let best = equipped;
  let bestCp = cpWith(game, equipped);
  for (const combo of combos) {
    const cp = cpWith(game, combo);
    if (cp > bestCp) { best = combo; bestCp = cp; }
  }
  return best;
}

// Solo CP reale (con l'Enhance dello slot): si ripete finché nessuno scambio dallo zaino lo alza
export function planAutoEquip(game) {
  const cpBefore = cpWith(game, game.equipped);
  let equipped = game.equipped;
  let cpAfter = cpBefore;
  for (let improved = true; improved;) {
    let next = bestArmor(game, equipped);
    for (const slot of EXTRA_SLOTS) next = { ...next, [slot]: bestFor(game, next, slot, poolFor(game, next, slot)) };
    const cp = cpWith(game, next);
    improved = cp > cpAfter;
    if (improved) { equipped = next; cpAfter = cp; }
  }

  // `equipped[slot]` può essere `undefined` su uno slot mai riempito: non è un cambio
  const changes = [...ARMOR_SLOTS, ...EXTRA_SLOTS]
    .filter((slot) => (equipped[slot] ?? null) !== (game.equipped[slot] ?? null))
    .map((slot) => ({ slot, from: game.equipped[slot], to: equipped[slot] }));
  return { changes, cpBefore, cpAfter };
}

export function applyAutoEquip(game) {
  const { changes, cpBefore, cpAfter } = planAutoEquip(game);
  if (!changes.length) return false;
  for (const { slot, from, to } of changes) {
    const at = game.inventory.indexOf(to);
    if (from) game.inventory[at] = from;
    else game.inventory.splice(at, 1);
    game.equipped[slot] = to;
  }
  game.batch = null;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  game.pushToast('Auto-Equip', `${changes.length} slot · CP +${formatNumber(cpAfter - cpBefore)}`, TOAST_MS);
  saveGame(game);
  game.emitHud();
  return true;
}
