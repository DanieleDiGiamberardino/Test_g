// `classId`, implicita e Potere di un oggetto: quali oggetti li portano e con che limiti
import { CLASS_IDS } from '../data/classes.js';
import { CLASS_IMPLICITS, IMPLICIT_SCALE } from '../data/classLoot.js';
import { POWER_BY_ID } from '../data/legendaryPowers.js';

const isLegendary = (item) => item.rarity === 'legendary' && !item.setId;

export const carriesClass = (item) => item.slot === 'weapon' || (item.slot === 'ring' && isLegendary(item));
export const carriesPower = (item) => carriesClass(item) && isLegendary(item);

// Il valore pieno di quella implicita su un oggetto di quella rarità
export const implicitValue = (def, rarity) => Math.round(def.value * IMPLICIT_SCALE[rarity] * 1000) / 1000;

// Per salvataggi, Baule e import: ciò che non è coerente sparisce, i valori restano nei tetti
export function cleanClassFields(item) {
  const { classId, implicit, power, ...rest } = item;
  if (!CLASS_IDS.includes(classId) || !carriesClass(rest)) return rest;
  const out = { ...rest, classId };
  const def = rest.slot === 'weapon' && CLASS_IMPLICITS[classId].find((i) => i.key === implicit?.key);
  if (def && Number.isFinite(implicit.value)) {
    out.implicit = { key: def.key, value: Math.max(0, Math.min(implicit.value, implicitValue(def, rest.rarity))) };
  }
  if (carriesPower(rest) && POWER_BY_ID[power]?.classId === classId) out.power = power;
  return out;
}
