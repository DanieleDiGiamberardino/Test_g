import { ITEM_SLOTS, RARITIES, AFFIXES, ITEM_SETS, RELICS, RELIC_GRADES } from '../data/config.js';
import { sanitizeReforge } from './ReforgeSystem.js';

// Controlli sugli oggetti letti da localStorage (salvataggi e Baule)
export const isValidItem = (i) => Boolean(i && i.stats && RARITIES[i.rarity] && ITEM_SLOTS.some((s) => s.id === i.slot)
  && (i.slot !== 'relic' || RELICS[i.relicId]));

// I salvataggi precedenti non hanno affissi: restano senza, niente nuovo tiro
export function normalizeItem(item) {
  const { setId, reforge, ...rest } = item;
  const clean = {
    ...rest,
    locked: Boolean(item.locked),
    affixes: (Array.isArray(item.affixes) ? item.affixes : []).filter((a) => AFFIXES[a?.key] && Number.isFinite(a.value)),
    ...(ITEM_SETS[setId] ? { setId } : {}),
  };
  if (clean.slot === 'relic') clean.grade = Math.max(1, Math.min(RELIC_GRADES.max, Math.floor(Number(item.grade) || 1)));
  const state = sanitizeReforge(reforge, clean);
  return state ? { ...clean, reforge: state } : clean;
}
