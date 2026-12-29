// Icona di un oggetto: lo stesso disegno del pezzo indossato, per classe, fascia (dal livello), rarità e Set
import { CLASSES, CLASS_IDS, ITEM_NAMES } from '../../data/config.js';
import { bandOf } from '../../data/gearLooks.js';
import { RARITY_ORDER } from '../../data/items.js';
import { armorOf } from '../../game/render/art/heroes/materials.js';
import { drawCuirass, drawHelm, weaponSize } from '../../game/render/art/heroManifest.js';
import { art, glow } from './base.js';
import { GEAR_SHAPES, weaponShape } from './gear.js';
import { gearKit } from './gearKit.js';
import { powerBadge } from './powers.js';
import { SET_STYLES, setOverlay } from './setEmblems.js';
import { withCustom } from './customAssets.js';
import { RELIC_SVGS } from './relics.js';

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

const place = (transform, body) => `<g transform="${transform}">${body}</g>`;

// Un elmo basso si ingrandisce, uno con corna, cresta o nimbo si allontana: nessuno deve uscire dal riquadro
function helmFrame(cls, rarity, band, set) {
  const r = RARITY_ORDER.indexOf(rarity);
  if (cls === 'mage') return set || band >= 3 ? [1.52, 32.5, 14.5] : r < 2 && band === 0 ? [2.1, 31, 14.5] : [1.65, 32, 13.5];
  if (set || band === 4 || r >= 3) return [1.52, 32.5, 16];
  return r < 2 && band < 2 ? [2, 33, 20.5] : [1.65, 32.5, 17];
}

const DRAW = {
  weapon: (cls, rarity, band, set) => {
    const opts = { weapon: rarity, wband: band, accent: set };
    return weaponShape(cls, opts, weaponSize(cls, opts));
  },
  helm: (cls, rarity, band, set) => {
    const [scale, x, y] = helmFrame(cls, rarity, band, set);
    return place(`translate(32 32) scale(${scale}) translate(${-x} ${-y})`, drawHelm(gearKit, cls, { helm: rarity, hband: band, hset: set }));
  },
  armor: (cls, rarity, band, set) => place('translate(32 32) scale(1.36) translate(-31.5 -33)', drawCuirass(gearKit, cls, { armor: rarity, aband: band, aset: set })),
};
const gear = (slot) => (cls, rarity, band, set) => GEAR_SHAPES[slot](armorOf({ armor: rarity, aband: band, aset: set }, cls), cls);

// Le combinazioni sono poche centinaia e lo zaino le ripete: si disegnano una volta
const drawn = new Map();

function render(slot, cls, rarity, band, set, power) {
  return art(set ? `set-${set}` : 'neutral', [
    rarity === 'common' ? '' : glow(rarity),
    (DRAW[slot] || gear(slot))(cls, rarity, band, set),
    set ? setOverlay(set) : powerBadge(power),
  ].join(''));
}

// Slot vuoti: la sagoma più semplice. Arma, elmo e corazza qui sono del Guerriero; per l'eroe attivo si usa itemIcon({ slot }, classe)
export const SLOT_SVGS = Object.fromEntries([...Object.keys(DRAW), ...Object.keys(GEAR_SHAPES)].map((slot) => [slot, render(slot, 'warrior', 'common', 0, null)]));

// `item` può essere un oggetto vero o solo { slot, rarity, setId }
export function itemIcon(item, activeClassId) {
  const { slot, setId, relicId, rarity = 'common', power } = item;
  // La Reliquia ha la sua illustrazione; senza id resta la sagoma dello slot
  if (RELIC_SVGS[relicId]) return withCustom(`relics/${relicId}`, RELIC_SVGS[relicId]);
  const set = SET_STYLES[setId] ? setId : null;
  const cls = slot === 'weapon' ? weaponClass(item, activeClassId) : [item.classId, activeClassId].find((id) => CLASSES[id]) || 'warrior';
  const band = bandOf(item.level);
  const id = [slot, cls, rarity, band, set, power].join('|');
  if (!drawn.has(id)) drawn.set(id, render(slot, cls, rarity, band, set, power));
  let key = slot === 'weapon' ? `weapons/${cls}` : `slots/${slot}`;
  if (set) key = `sets/${set}/${slot}`;
  return withCustom(key, drawn.get(id));
}
