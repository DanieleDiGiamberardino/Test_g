// Altare delle Reliquie: Trasmutazione verso una Reliquia mancante e Benedizione passiva del Campo
import { TRANSMUTE, BLESSING_BY_ID, BLESSING_FROM } from '../data/camp.js';
import { INVENTORY_SIZE } from '../data/config.js';
import { Save } from '../core/Save.js';
import { updateAccount } from './AccountStore.js';
import { createRelic, pickNewRelic, relicRng, relicDescription } from './RelicSystem.js';
import { addItem } from './InventorySystem.js';
import { refreshHeroStats } from './HeroStats.js';
import { canUseCamp, stationLevel } from './CampSystem.js';
import { saveGame } from './SaveSystem.js';

export const ownedRelics = (game) => [game.equipped.relic, ...game.inventory.filter((i) => i.slot === 'relic')].filter(Boolean);

// Copie in più nello zaino: resta sempre la migliore di ogni Reliquia, equipaggiata compresa
export function spareRelics(game) {
  const kept = new Set(game.equipped.relic ? [game.equipped.relic.relicId] : []);
  const spares = [];
  const bag = game.inventory.filter((i) => i.slot === 'relic').sort((a, b) => b.grade - a.grade);
  for (const item of bag) {
    if (!kept.has(item.relicId)) kept.add(item.relicId);
    else if (!item.locked) spares.push(item);
  }
  // Prima si consumano quelle di Grado più basso
  return spares.reverse();
}

// 'resources' = Frammenti + Sigilli, 'duplicates' = due Reliquie doppie
export function transmuteBlock(game, mode) {
  if (!canUseCamp(game)) return 'L’Altare si usa nell’area sicura.';
  if (mode === 'duplicates') return spareRelics(game).length < TRANSMUTE.duplicates ? `Servono ${TRANSMUTE.duplicates} Reliquie doppie nello zaino.` : null;
  if (game.fragments < TRANSMUTE.fragments) return 'Frammenti insufficienti.';
  if (game.camp.sigils < TRANSMUTE.sigils) return 'Sigilli insufficienti.';
  return game.inventory.length >= INVENTORY_SIZE ? 'Zaino pieno: libera un posto.' : null;
}

const refuse = (game, message) => {
  game.pushToast('Trasmutazione', message);
  game.emitHud();
  return false;
};

export function transmute(game, mode) {
  const block = transmuteBlock(game, mode);
  if (block) return refuse(game, block);
  const id = pickNewRelic(game, relicRng(game));
  if (!id) return refuse(game, 'Possiedi già tutte le Reliquie.');
  if (mode === 'duplicates') {
    const used = new Set(spareRelics(game).slice(0, TRANSMUTE.duplicates));
    game.inventory = game.inventory.filter((i) => !used.has(i));
  } else {
    const account = updateAccount((a) => {
      if (a.sigils < TRANSMUTE.sigils) return false;
      a.sigils -= TRANSMUTE.sigils;
      return true;
    });
    if (!account) return refuse(game, 'Campo Base illeggibile: nulla è stato speso.');
    game.camp = account;
    game.fragments -= TRANSMUTE.fragments;
  }
  const item = createRelic(game, id);
  addItem(game, item);
  game.relicSeen = true;
  game.batch = null;
  game.sound.playUpgrade();
  game.pushToast('Nuova Reliquia', `${item.name}: ${relicDescription(item)}`);
  saveGame(game);
  game.emitHud();
  return item;
}

export const activeBlessing = (game) => BLESSING_BY_ID[game.camp?.blessings[Save.slot]] || null;

export function chooseBlessing(game, id) {
  if (!canUseCamp(game) || !BLESSING_BY_ID[id] || stationLevel(game, 'altar') < BLESSING_FROM) return false;
  const account = updateAccount((a) => { a.blessings[Save.slot] = id; });
  if (!account) return false;
  game.camp = account;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  game.emitHud();
  return true;
}
