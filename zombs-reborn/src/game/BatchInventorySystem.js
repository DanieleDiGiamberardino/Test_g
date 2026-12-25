// Pulizia dello zaino a due fasi: prima si selezionano i pezzi, poi si vendono o si smontano
import { GEAR_SLOTS, AFFIXES } from '../data/config.js';
import { cpWith } from './ItemScore.js';
import { meetsLevel } from './StashSystem.js';
import { getSellValue, getSalvageValue } from './InventorySystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';

const SPECIAL_AFFIXES = ['xpPct', 'goldPct', 'fragmentPct', 'dropRate'];

const hasSpecialAffix = (item) => (item.affixes || [])
  .some((a) => SPECIAL_AFFIXES.includes(a.key) || Boolean(AFFIXES[a.key]?.skill));

const isRare = (item) => item.rarity === 'legendary' || Boolean(item.setId) || item.slot === 'relic';

// Uid dei pezzi nello zaino più deboli di quello indossato nel loro slot
export function findInferiorItems(game, { protectSpecial = true } = {}) {
  const inPreset = new Set(game.presets.flatMap((p) => (p ? Object.values(p) : [])));
  const found = [];
  // La Reliquia non è tra gli slot esaminati
  for (const { id: slot } of GEAR_SLOTS) {
    const bag = game.inventory.filter((i) => i.slot === slot);
    let reference = game.equipped;
    // Slot scoperto: il miglior pezzo indossabile fa da riferimento e resta protetto
    let keeper = null;
    if (!reference[slot]) {
      let best = -Infinity;
      for (const item of bag.filter((i) => meetsLevel(game, i))) {
        const cp = cpWith(game, { ...game.equipped, [slot]: item });
        if (cp > best) { best = cp; keeper = item; }
      }
      if (!keeper) continue;
      reference = { ...game.equipped, [slot]: keeper };
    }
    const refCp = cpWith(game, reference);
    for (const item of bag) {
      if (item === keeper || item.locked || isRare(item) || inPreset.has(item.uid)) continue;
      if (protectSpecial && hasSpecialAffix(item)) continue;
      if (cpWith(game, { ...game.equipped, [slot]: item }) < refCp) found.push(item.uid);
    }
  }
  return found;
}

// --- Selezione (solo in memoria): automatici + aggiunti a mano − tolti a mano ---

export function startSelection(game) {
  game.batch = { protectSpecial: true, auto: findInferiorItems(game), added: [], removed: [], confirm: null };
  game.overlay = null;
  game.emitHud();
}

export function cancelSelection(game) {
  game.batch = null;
  game.emitHud();
}

export function getSelection(game) {
  const { batch } = game;
  if (!batch) return [];
  const wanted = new Set([...batch.auto, ...batch.added].filter((uid) => !batch.removed.includes(uid)));
  return game.inventory.filter((i) => wanted.has(i.uid) && !i.locked).map((i) => i.uid);
}

export function togglePin(game, uid) {
  const item = game.inventory.find((i) => i.uid === uid);
  if (!game.batch || !item) return;
  if (item.locked) {
    game.pushToast('Oggetto bloccato', 'Non si può selezionare.');
    game.sound.playPlace();
  } else {
    const pinned = getSelection(game).includes(uid);
    const { batch } = game;
    batch.added = batch.added.filter((u) => u !== uid);
    batch.removed = batch.removed.filter((u) => u !== uid);
    (pinned ? batch.removed : batch.added).push(uid);
    batch.confirm = null;
  }
  game.emitHud();
}

export function toggleProtectSpecial(game) {
  const { batch } = game;
  if (!batch) return;
  batch.protectSpecial = !batch.protectSpecial;
  batch.auto = findInferiorItems(game, { protectSpecial: batch.protectSpecial });
  batch.confirm = null;
  game.emitHud();
}

export const includesRare = (game, uids) => game.inventory.some((i) => uids.includes(i.uid) && isRare(i));

// --- Vendita e smontaggio ---

const removable = (game, uids) => game.inventory.filter((i) => uids.includes(i.uid) && !i.locked);

export function previewBatch(game, uids) {
  const items = removable(game, uids);
  return {
    count: items.length,
    gold: items.reduce((sum, i) => sum + getSellValue(i), 0),
    fragments: items.reduce((sum, i) => sum + getSalvageValue(game, i), 0),
  };
}

function execute(game, uids, apply) {
  const items = removable(game, uids);
  if (!items.length) return 0;
  const message = apply(previewBatch(game, uids), items.length);
  game.inventory = game.inventory.filter((i) => !items.includes(i));
  game.batch = null;
  game.lastAutoEquipUndo = null;
  addFloatingText(game, game.hero.x, game.hero.y - 46, message, '#facc15');
  game.sound.playSell();
  saveGame(game);
  game.emitHud();
  return items.length;
}

export const executeBatchSell = (game, uids) => execute(game, uids, ({ gold }, n) => {
  game.gold += gold;
  return `Venduti ${n}: +${gold}G`;
});

export const executeBatchSalvage = (game, uids) => execute(game, uids, ({ fragments }, n) => {
  game.fragments += fragments;
  return `Smontati ${n}: +${fragments}◆`;
});

// Con pezzi rari nella selezione serve un secondo clic sullo stesso pulsante
export function requestBatch(game, kind) {
  const uids = getSelection(game);
  if (!uids.length) return 0;
  if (includesRare(game, uids) && game.batch.confirm !== kind) {
    game.batch.confirm = kind;
    game.emitHud();
    return 0;
  }
  return (kind === 'sell' ? executeBatchSell : executeBatchSalvage)(game, uids);
}
