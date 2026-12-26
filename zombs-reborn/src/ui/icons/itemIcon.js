import { CLASSES, CLASS_IDS, ITEM_NAMES } from '../../data/config.js';
import { art, glow, spark, grad } from './base.js';
import { GEAR_SHAPES } from './gear.js';
import { WEAPON_SHAPES } from './weapons.js';
import { SET_STYLES, setOverlay } from './setEmblems.js';
import { withCustom } from './customAssets.js';
import { RELIC_SVGS } from './relics.js';

// Materiale, finitura e gemma crescono con la rarità
const FINISH = {
  common: { m: 'iron', t: 'iron', gem: 'shadow', halo: null },
  uncommon: { m: 'steel', t: 'bronze', gem: 'leaf', halo: 'uncommon' },
  rare: { m: 'steel', t: 'bronze', gem: 'ice', halo: 'rare' },
  epic: { m: 'steel', t: 'gold', gem: 'arcane', halo: 'epic', sparks: 1 },
  legendary: { m: 'gold', t: 'steel', gem: 'blood', halo: 'legendary', sparks: 2 },
};

// L'arma mostra la classe per cui è nata: origine, poi nome, poi l'eroe attivo.
// Alcuni nomi sono condivisi (es. Scettro del Drago): in quel caso vale l'eroe attivo, se è tra loro
export function weaponClass(item, activeClassId = 'warrior') {
  if (CLASSES[item?.classId]) return item.classId;
  if (CLASSES[item?.originClass]) return item.originClass;
  const active = CLASSES[activeClassId] ? activeClassId : 'warrior';
  const named = CLASS_IDS.filter((id) => (CLASSES[id].weaponNames || ITEM_NAMES.weapon).includes(item?.name));
  if (!named.length) return active;
  return named.includes(active) ? active : named[0];
}

// `item` può essere un oggetto vero o solo { slot, rarity, setId }
export function itemIcon(item, activeClassId) {
  const { slot, setId, relicId } = item;
  // La Reliquia ha la sua illustrazione; senza id resta la sagoma dello slot
  if (RELIC_SVGS[relicId]) return withCustom(`relics/${relicId}`, RELIC_SVGS[relicId]);
  const finish = FINISH[item.rarity] || FINISH.common;
  const set = SET_STYLES[setId] ? setId : null;
  const cls = slot === 'weapon' ? weaponClass(item, activeClassId) : null;
  const draw = cls ? WEAPON_SHAPES[cls] : GEAR_SHAPES[slot];
  const svg = art(set ? `set-${set}` : 'neutral', [
    finish.halo ? glow(finish.halo) : '',
    draw(set ? `set-${set}` : finish.m, finish.t, grad(finish.gem)),
    finish.sparks ? spark(10, 12, 5) : '',
    finish.sparks > 1 ? spark(55, set ? 24 : 52, 4, '#ffe9a8') : '',
    set ? setOverlay(set) : '',
  ].join(''));
  let key = cls ? `weapons/${cls}` : `slots/${slot}`;
  if (set) key = `sets/${set}/${slot}`;
  return withCustom(key, svg);
}
