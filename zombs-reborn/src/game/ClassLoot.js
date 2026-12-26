// Dà la classe a un oggetto appena consegnato. Generatore proprio: il resto della partita non si sposta
import { ITEM_NAMES, RARITY_ORDER, getClass } from '../data/config.js';
import { CLASS_IMPLICITS, classWeights } from '../data/classLoot.js';
import { powersFor } from '../data/legendaryPowers.js';
import { RNG } from '../core/RNG.js';
import { getSettings } from '../core/Settings.js';
import { carriesClass, carriesPower, implicitValue } from './ClassFields.js';

const partyClasses = (game) => (game.party
  ? [...game.party.members.values()].map((m) => m.hero.classId) : [game.hero.classId]);

// `own`: la propria classe senza tiro (Forgia e premi mirati)
export function rollClass(game, rng, own = false) {
  const mine = game.hero.classId;
  if (own) return mine;
  const weights = classWeights(mine, partyClasses(game), !game.party && getSettings().allClassLoot);
  return rng.weightedPick(Object.entries(weights), ([, w]) => w)[0];
}

export function stampClass(game, item, { own = false } = {}) {
  if (!carriesClass(item)) return item;
  const rng = new RNG(game.worldSeed).fork(`class_${game.party?.activeId || ''}_${item.uid}`);
  const classId = rollClass(game, rng, own);
  item.classId = classId;
  if (item.slot === 'weapon') {
    const def = rng.pick(CLASS_IMPLICITS[classId]);
    item.implicit = { key: def.key, value: implicitValue(def, item.rarity) };
    const names = getClass(classId).weaponNames || ITEM_NAMES.weapon;
    item.name = names[RARITY_ORDER.indexOf(item.rarity)];
  }
  if (carriesPower(item)) item.power = rng.pick(powersFor(classId)).id;
  return item;
}
