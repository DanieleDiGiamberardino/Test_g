// Tooltip di un oggetto: la card puntata e, accanto, il pezzo indossato nello stesso slot.
// Le azioni restano alla finestra che si apre col clic. Chiavi: `uid`, oppure `stash:id` e `team:id` dal Baule
import { findOwnedItem } from '../game/InventorySystem.js';
import { itemCardHtml } from './role/ItemCard.js';
import { stashEntry } from './StashPanel.js';

export function itemTooltip(game, arg) {
  const [from, id] = arg.includes(':') ? arg.split(/:(.*)/) : ['own', arg];
  const item = from === 'own' ? findOwnedItem(game, Number(id)) : stashEntry(from, id);
  if (!item) return null;
  const worn = game.equipped[item.slot];
  if (from === 'own' && worn?.uid === item.uid) return `<div class="tip-cards">${itemCardHtml(game, item, { equipped: true, interactive: false })}</div>`;
  const other = worn ? itemCardHtml(game, worn, { equipped: true, interactive: false }) : '';
  return `<div class="tip-cards">${itemCardHtml(game, item, { interactive: false, other: worn || { stats: {}, affixes: [] } })}${other}</div>`;
}
