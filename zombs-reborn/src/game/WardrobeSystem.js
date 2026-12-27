// Guardaroba: gli aspetti ottenuti sono dell'account, la scelta di cosa mostrare è del singolo eroe
import { LOOK_SLOTS, LOOK_CATALOG, isLook } from '../data/gearLooks.js';
import { lookOf, emptyTransmog } from './Appearance.js';
import { updateAccount, readAccount } from './AccountStore.js';
import { saveGame } from './SaveSystem.js';

// Un oggetto appena ottenuto: resta in memoria finché un salvataggio non lo scrive sull'account.
// Sul server di squadra non si annota: lo fa il client quando riceve il premio
export function noteLook(game, item) {
  if (game.party) return;
  const look = lookOf(item);
  if (look) (game.pendingLooks ||= new Set()).add(`${item.slot}:${look}`);
}

const keyOf = (item) => {
  const look = lookOf(item);
  return look ? `${item.slot}:${look}` : null;
};

const missing = (wardrobe, keys) => keys.filter((key) => {
  const [slot, id] = key.split(':');
  return isLook(slot, id) && !wardrobe?.[slot]?.includes(id);
});

// Aggiunge all'account quelli che mancano, unendoli a ciò che è su disco. Ritorna l'account, o null
export function unlockLooks(items, extra = []) {
  const keys = [...new Set([...items.map(keyOf).filter(Boolean), ...extra])];
  if (!keys.length) return null;
  return updateAccount((a) => {
    const fresh = missing(a.wardrobe, keys);
    if (!fresh.length) return false;
    for (const key of fresh) {
      const [slot, id] = key.split(':');
      a.wardrobe[slot].push(id);
    }
    return true;
  });
}

// Dopo ogni salvataggio riuscito: scrive solo se c'è qualcosa di nuovo
export function recordLooks(game) {
  const items = [...Object.values(game.equipped), ...game.inventory].filter(Boolean);
  const pending = [...(game.pendingLooks || [])];
  const keys = [...items.map(keyOf).filter(Boolean), ...pending];
  if (!missing(game.camp?.wardrobe, keys).length) {
    game.pendingLooks?.clear();
    return;
  }
  const account = unlockLooks(items, pending) || readAccount();
  // Account illeggibile o non scritto: le annotazioni restano per la prossima volta
  if (!account || missing(account.wardrobe, keys).length) return;
  game.camp = account;
  game.pendingLooks?.clear();
}

export const ownedLooks = (game, slot) => LOOK_CATALOG[slot].filter((id) => game.camp?.wardrobe?.[slot]?.includes(id));

// Come talenti e barra, in Spedizione non si tocca
export const canRestyle = (game) => !game.dungeon;

function apply(game, transmog) {
  // Oggetto nuovo a ogni scelta: chi disegna se ne accorge dal riferimento
  game.transmog = transmog;
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

export function setTransmog(game, slot, id) {
  if (!canRestyle(game) || !LOOK_SLOTS.includes(slot) || !ownedLooks(game, slot).includes(id)) return false;
  return apply(game, { ...game.transmog, [slot]: id, ...(slot === 'helm' ? { hideHelm: false } : {}) });
}

// `slot` = null: tutto torna come l'equipaggiamento vero
export function resetTransmog(game, slot = null) {
  if (!canRestyle(game)) return false;
  if (!slot) return apply(game, emptyTransmog());
  if (!LOOK_SLOTS.includes(slot)) return false;
  return apply(game, { ...game.transmog, [slot]: null, ...(slot === 'helm' ? { hideHelm: false } : {}) });
}

export function toggleHelm(game) {
  if (!canRestyle(game)) return false;
  return apply(game, { ...game.transmog, hideHelm: !game.transmog.hideHelm });
}
