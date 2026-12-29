// Voci sprite dell'eroe: torso, testa, arti a segmenti, spallacci, mantello e le due mani. Le opzioni in `tints` sono le sole
// che cambiano il disegno: armor/aband/aset (armatura), helm/hband/hset (copricapo), weapon/wband/accent (arma)
import * as warrior from './heroes/warrior.js';
import * as mage from './heroes/mage.js';
import * as archer from './heroes/archer.js';
import * as cleric from './heroes/cleric.js';
import { BARE_HEADS } from './heroes/heads.js';
import * as warriorArmor from './heroes/warriorArmor.js';
import * as mageArmor from './heroes/mageArmor.js';
import * as archerArmor from './heroes/archerArmor.js';
import * as clericArmor from './heroes/clericArmor.js';
import { thigh, shin, upper, fore } from './heroes/limbs.js';
import { lifted, HEADROOM } from './heroes/materials.js';
import { sword, SWORD_SIZES } from './heroes/weaponsMelee.js';
import { mace, MACE_SIZES } from './heroes/weaponsHoly.js';
import { staff, bow, STAFF_SIZES, BOW_SIZES } from './heroes/weaponsRanged.js';
import { RARITY_ORDER } from '../../../data/items.js';
import { JOINTS, reach, heroPose } from '../sprites/heroPose.js';
import { heroDoc } from './heroKit.js';

const ARMOR = ['armor', 'aband', 'aset'];
const entry = (draw, w, h, ax, ay, tints = []) => ({ draw, w, h, ax, ay, tints, doc: heroDoc });
// L'arma cambia misura con la rarità; il punto d'appoggio resta a metà altezza
const weapon = (draw, sizes, ax) => ({
  draw, ax, tints: ['weapon', 'wband', 'accent'], doc: heroDoc, size: (o = {}) => sizes[Math.max(0, RARITY_ORDER.indexOf(o.weapon))],
});
// Strati del corpo: si disegnano nello spazio 64×60 coi piedi in (32, 56), ma il raster è ritagliato sull'ingombro di
// tutte le varianti ([x, y, larghezza, altezza]), così non si dipingono riquadri vuoti
const CROP = { cape: [6, 10, 36, 49], body: [15, 7, 35, 51], pads: [8, 3, 48, 32], head: [21, 12, 21, 31], helm: [10, -2, 43, 45] };
function layer(name, raw, tints, headroom = 0) {
  const [x, y, w, h] = CROP[name];
  return { ...entry((k, o) => `<g transform="translate(${-x} ${-y})">${raw(k, o)}</g>`, w, h, 32 - x, 56 + headroom - y, tints), raw };
}
const limb = (draw) => entry(draw, 16, 20, 8, 4, ARMOR);

function classLayers(id, art, gear) {
  const bare = (k) => lifted(BARE_HEADS[id](k));
  const helm = (k, o) => lifted(gear.helm(k, o));
  // Il corpo poggia sui piedi, in (32, 56); la testa ha in più lo spazio per corna e cimieri
  return {
    [`hero/${id}/cape`]: layer('cape', gear.cape, ARMOR),
    [`hero/${id}/body`]: layer('body', art.body, ARMOR),
    [`hero/${id}/pads`]: layer('pads', gear.pads, ARMOR),
    [`hero/${id}/thigh`]: limb(thigh(id)),
    [`hero/${id}/shin`]: limb(shin(id)),
    [`hero/${id}/upper`]: limb(upper(id)),
    [`hero/${id}/fore`]: limb(fore(id)),
    [`hero/${id}/head`]: layer('head', bare, [], HEADROOM),
    [`hero/${id}/helm`]: layer('helm', helm, ['helm', 'hband', 'hset'], HEADROOM),
  };
}

export const HERO_ENTRIES = {
  ...classLayers('warrior', warrior, warriorArmor),
  ...classLayers('mage', mage, mageArmor),
  ...classLayers('archer', archer, archerArmor),
  ...classLayers('cleric', cleric, clericArmor),
  'hero/warrior/main': weapon(sword, SWORD_SIZES, 8),
  'hero/warrior/off': entry(warrior.shield, 28, 32, 14, 16, ARMOR),
  'hero/mage/main': weapon(staff, STAFF_SIZES, 14),
  'hero/mage/off': entry(mage.focus, 20, 20, 10, 10, ['weapon', 'accent']),
  'hero/archer/main': weapon(bow, BOW_SIZES, 15),
  'hero/archer/off': entry(archer.quiver, 24, 32, 12, 16, ARMOR),
  'hero/archer/arrow': entry(archer.arrow, 36, 12, 4, 6),
  'hero/cleric/main': weapon(mace, MACE_SIZES, 9),
  'hero/cleric/off': entry(cleric.tome, 28, 32, 14, 16, ARMOR),
};

// Testa da mostrare per un aspetto: scoperta se l'elmo è nascosto
export const headKey = (classId, hidden) => `hero/${classId}/${hidden ? 'head' : 'helm'}`;

// Un pezzo d'arto nello spazio del corpo, ruotato attorno al suo perno (gradi)
const placed = (part, x, y, angle) => `<g transform="translate(${(32 + x).toFixed(1)} ${(56 + y).toFixed(1)}) rotate(${(angle * 180 / Math.PI).toFixed(1)}) translate(-8 -4)">${part}</g>`;

// Armatura intera in posa di riposo: mantello, gambe, corpo, braccia e spallacci, senza testa né mani occupate
function mannequin(k, classId, opts) {
  const part = (name) => {
    const spec = HERO_ENTRIES[`hero/${classId}/${name}`];
    return (spec.raw || spec.draw)(k, opts);
  };
  const pose = heroPose({ classId, now: 0, aim: 0, swing: { k: 0, weight: 0 }, phase: 0, dir: 1, cast: 0, charge: 0, hurt: 0, still: true });
  const leg = (side) => {
    const { x, y } = JOINTS[side];
    const { thigh: a, shin: b } = pose.legs[side];
    return placed(part('shin'), x + Math.sin(a) * JOINTS.thigh, y + Math.cos(a) * JOINTS.thigh, -b) + placed(part('thigh'), x, y, -a);
  };
  const arm = (side) => {
    const at = reach(JOINTS[side], side === 'main' ? { x: 12, y: -20 } : { x: -12, y: -20 }, JOINTS.upper, JOINTS.fore, side === 'main' ? 1 : -1);
    return placed(part('fore'), at.x, at.y, at.second - Math.PI / 2) + placed(part('upper'), JOINTS[side].x, JOINTS[side].y, at.first - Math.PI / 2);
  };
  return part('cape') + leg('back') + leg('front') + part('body') + arm('off') + arm('main') + part('pads');
}

// I pezzi con un pennello qualsiasi: le icone (ui/icons/itemIcon.js) passano da qui, quindi non possono scostarsi dal gioco
export const drawHelm = (k, classId, opts) => HERO_ENTRIES[`hero/${classId}/helm`].raw(k, { ...opts, solo: true });
export const drawWeapon = (k, classId, opts) => HERO_ENTRIES[`hero/${classId}/main`].draw(k, { ...opts, solo: true });
export const weaponSize = (classId, opts) => HERO_ENTRIES[`hero/${classId}/main`].size(opts);
export function drawCuirass(k, classId, opts) {
  const part = (name) => HERO_ENTRIES[`hero/${classId}/${name}`];
  const arm = part('upper').draw(k, opts);
  return part('cape').raw(k, opts) + placed(arm, JOINTS.off.x, JOINTS.off.y, 0.25) + placed(arm, JOINTS.main.x, JOINTS.main.y, -0.25) + part('body').raw(k, opts) + part('pads').raw(k, opts);
}

// Miniatura del Guardaroba: un solo SVG. `solo` = pezzo da fermo, con corda dell'arco e bagliore già disegnati
export function lookSvg(slot, classId, opts) {
  if (slot === 'armor') return heroDoc(50, 52, (k) => `<g transform="translate(-6 -7)">${mannequin(k, classId, opts)}</g>`);
  const spec = HERO_ENTRIES[slot === 'helm' ? headKey(classId, opts.hidden) : `hero/${classId}/main`];
  const [w, h] = spec.size ? spec.size(opts) : [spec.w, spec.h];
  return heroDoc(w, h, (k) => spec.draw(k, { ...opts, solo: true }));
}
