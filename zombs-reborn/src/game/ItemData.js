import { ITEM_SLOTS, RARITIES, AFFIXES, ITEM_SETS, RELICS, RELIC_GRADES } from '../data/config.js';
import { sanitizeReforge } from './ReforgeSystem.js';
import { cleanClassFields } from './ClassFields.js';

// Di una Reliquia contano `relicId` e Grado: il resto si ricostruisce dai dati
function repairRelic(item) {
  if (item?.slot !== 'relic' || !RELICS[item.relicId]) return item;
  const { rarity, name } = RELICS[item.relicId];
  return { ...item, rarity, name, level: 1, stats: {}, affixes: [] };
}

// Controlli sugli oggetti letti da localStorage (salvataggi e Baule)
export function isValidItem(item) {
  const i = repairRelic(item);
  return Boolean(i && i.stats && RARITIES[i.rarity] && ITEM_SLOTS.some((s) => s.id === i.slot)
    && (i.slot !== 'relic' || RELICS[i.relicId]));
}

// I salvataggi precedenti non hanno affissi: restano senza, niente nuovo tiro
export function normalizeItem(item) {
  const { setId, reforge, ...rest } = cleanClassFields(repairRelic(item));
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
