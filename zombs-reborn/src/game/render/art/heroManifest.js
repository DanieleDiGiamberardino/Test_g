// Voci sprite dell'eroe: cinque strati per classe. Le opzioni in `tints` sono le sole che cambiano il disegno:
// armor/aband/aset (armatura), helm/hband/hset (copricapo), weapon/wband/accent (arma)
import * as warrior from './heroes/warrior.js';
import * as mage from './heroes/mage.js';
import * as archer from './heroes/archer.js';
import * as cleric from './heroes/cleric.js';
import { BARE_HEADS } from './heroes/heads.js';
import { HELMS } from './heroes/helms.js';
import { setHelm } from './heroes/setGear.js';
import { lifted, HEADROOM } from './heroes/palette.js';
import { sword, mace, SWORD_SIZES, MACE_SIZES } from './heroes/weaponsMelee.js';
import { staff, bow, STAFF_SIZES, BOW_SIZES } from './heroes/weaponsRanged.js';
import { RARITY_ORDER } from '../../../data/items.js';
import { doc } from './bible.js';

const ARMOR = ['armor', 'aband', 'aset'];
const entry = (draw, w, h, ax, ay, tints = []) => ({ draw, w, h, ax, ay, tints });
// L'arma cambia misura con la rarità; il punto d'appoggio resta a metà altezza
const weapon = (draw, sizes, ax) => ({
  draw, ax, tints: ['weapon', 'wband', 'accent'], size: (o = {}) => sizes[Math.max(0, RARITY_ORDER.indexOf(o.weapon))],
});

function classLayers(id, art) {
  const bare = (k) => lifted(BARE_HEADS[id](k));
  const helm = (k, o) => lifted(o.hset ? setHelm(k, o.hset, BARE_HEADS[id](k)) : HELMS[id](k, o));
  // Il corpo poggia sui piedi, in (32, 56); la testa ha in più lo spazio per corna e cimieri
  return {
    [`hero/${id}/cape`]: entry(art.cape, 64, 60, 32, 56, ARMOR),
    [`hero/${id}/body`]: entry(art.body, 64, 60, 32, 56, ARMOR),
    [`hero/${id}/head`]: entry(bare, 64, 60 + HEADROOM, 32, 56 + HEADROOM),
    [`hero/${id}/helm`]: entry(helm, 64, 60 + HEADROOM, 32, 56 + HEADROOM, ['helm', 'hband', 'hset']),
  };
}

export const HERO_ENTRIES = {
  ...classLayers('warrior', warrior),
  ...classLayers('mage', mage),
  ...classLayers('archer', archer),
  ...classLayers('cleric', cleric),
  'hero/warrior/main': weapon(sword, SWORD_SIZES, 8),
  'hero/warrior/off': entry(warrior.shield, 24, 28, 12, 14, ARMOR),
  'hero/mage/main': weapon(staff, STAFF_SIZES, 14),
  'hero/mage/off': entry(mage.focus, 20, 20, 10, 10, ['weapon', 'accent']),
  'hero/archer/main': weapon(bow, BOW_SIZES, 15),
  'hero/archer/off': entry(archer.quiver, 24, 32, 12, 16, ARMOR),
  'hero/archer/arrow': entry(archer.arrow, 36, 12, 4, 6),
  'hero/cleric/main': weapon(mace, MACE_SIZES, 9),
  'hero/cleric/off': entry(cleric.tome, 20, 22, 10, 11, ARMOR),
};

// Testa da mostrare per un aspetto: scoperta se l'elmo è nascosto
export const headKey = (classId, hidden) => `hero/${classId}/${hidden ? 'head' : 'helm'}`;

// Miniatura del Guardaroba: un solo SVG con gli strati dello slot (l'armatura sono mantello e corpo)
export function lookSvg(slot, classId, opts) {
  if (slot === 'armor') return doc(64, 60, (k) => HERO_ENTRIES[`hero/${classId}/cape`].draw(k, opts) + HERO_ENTRIES[`hero/${classId}/body`].draw(k, opts));
  const spec = HERO_ENTRIES[slot === 'helm' ? headKey(classId, opts.hidden) : `hero/${classId}/main`];
  const [w, h] = spec.size ? spec.size(opts) : [spec.w, spec.h];
  return doc(w, h, (k) => spec.draw(k, opts));
}
