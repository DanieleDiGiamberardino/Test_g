// Pulizia dello zaino a due fasi: prima si selezionano i pezzi, poi si riciclano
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
  const inPreset = presetUids(game);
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

// "Tutto": ogni pezzo dello zaino non bloccato, da cui si toglie quello che si vuole tenere
const findAll = (game, { protectSpecial }) => game.inventory
  .filter((i) => !i.locked && !(protectSpecial && hasSpecialAffix(i))).map((i) => i.uid);

const autoSelection = (game, { all, protectSpecial }) => (all ? findAll : findInferiorItems)(game, { protectSpecial });

export function startSelection(game, { all = false } = {}) {
  const options = { all, protectSpecial: !all };
  game.batch = { ...options, auto: autoSelection(game, options), added: [], removed: [], confirm: false };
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
    batch.confirm = false;
  }
  game.emitHud();
}

export function toggleProtectSpecial(game) {
  const { batch } = game;
  if (!batch) return;
  batch.protectSpecial = !batch.protectSpecial;
  batch.auto = autoSelection(game, batch);
  batch.confirm = false;
  game.emitHud();
}

const presetUids = (game) => new Set(game.presets.flatMap((p) => (p ? Object.values(p) : [])));

export function includesRare(game, uids) {
  const saved = presetUids(game);
  return game.inventory.some((i) => uids.includes(i.uid) && (isRare(i) || saved.has(i.uid)));
}

// --- Riciclo ---

const removable = (game, uids) => game.inventory.filter((i) => uids.includes(i.uid) && !i.locked);

export function previewBatch(game, uids) {
  const items = removable(game, uids);
  return {
    count: items.length,
    gold: items.reduce((sum, i) => sum + getSellValue(i), 0),
    fragments: items.reduce((sum, i) => sum + getSalvageValue(game, i), 0),
  };
}

export function executeBatchRecycle(game, uids) {
  const items = removable(game, uids);
  if (!items.length) return 0;
  const { gold, fragments } = previewBatch(game, uids);
  game.gold += gold;
  game.fragments += fragments;
  game.inventory = game.inventory.filter((i) => !items.includes(i));
  game.batch = null;
  addFloatingText(game, game.hero.x, game.hero.y - 46, `Riciclati ${items.length}: +${gold}G +${fragments}◆`, '#facc15');
  game.sound.playSell();
  saveGame(game);
  game.emitHud();
  return items.length;
}

// Con pezzi rari o di un preset nella selezione serve un secondo clic
export function requestBatch(game) {
  const uids = getSelection(game);
  if (!uids.length) return 0;
  if (includesRare(game, uids) && !game.batch.confirm) {
    game.batch.confirm = true;
    game.emitHud();
    return 0;
  }
  return executeBatchRecycle(game, uids);
}
